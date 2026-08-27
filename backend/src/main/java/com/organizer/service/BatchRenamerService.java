package com.organizer.service;

import com.organizer.dto.BatchRenameRequest;
import com.organizer.dto.RenamePreviewResult;
import com.organizer.model.AuditLogDocument;
import com.organizer.model.FileItemDocument;
import com.organizer.model.UndoSession;
import com.organizer.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BatchRenamerService {

    private static final Logger log = LoggerFactory.getLogger(BatchRenamerService.class);

    private final FileScannerService scannerService;
    private final Optional<AuditLogRepository> auditLogRepository;

    // Stack/Map of Undo Sessions (Key: batchId, Value: UndoSession)
    private final Map<String, UndoSession> undoSessions = new ConcurrentHashMap<>();
    private final Deque<String> undoHistory = new ArrayDeque<>();

    public BatchRenamerService(FileScannerService scannerService, Optional<AuditLogRepository> auditLogRepository) {
        this.scannerService = scannerService;
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * Preview renaming transformations without altering the filesystem (Dry-Run Safety Check)
     */
    public List<RenamePreviewResult> previewRename(BatchRenameRequest request) {
        List<RenamePreviewResult> results = new ArrayList<>();
        Set<String> plannedTargetPaths = new HashSet<>();

        List<String> paths = request.getFilePaths();
        if (paths == null || paths.isEmpty()) {
            return results;
        }

        int seq = request.getStartSequence();

        for (String pathStr : paths) {
            Path originalPath = Paths.get(pathStr);
            String originalName = originalPath.getFileName().toString();

            String extension = getFileExtension(originalName);
            String baseName = getBaseName(originalName, extension);

            String newBaseName = baseName;

            // 1. Find & Replace / Regex Replace
            if (request.getFindText() != null && !request.getFindText().isEmpty()) {
                String replacement = request.getReplaceText() != null ? request.getReplaceText() : "";
                if (request.isEnableRegex()) {
                    try {
                        newBaseName = newBaseName.replaceAll(request.getFindText(), replacement);
                    } catch (Exception e) {
                        log.warn("Invalid regex pattern: {}", request.getFindText());
                    }
                } else {
                    newBaseName = newBaseName.replace(request.getFindText(), replacement);
                }
            }

            // 2. Prefix & Suffix
            if (request.getPrefix() != null && !request.getPrefix().isEmpty()) {
                newBaseName = request.getPrefix() + newBaseName;
            }
            if (request.getSuffix() != null && !request.getSuffix().isEmpty()) {
                newBaseName = newBaseName + request.getSuffix();
            }

            // 3. Sequential Numbering Pattern ({n})
            if (request.isEnableSequential()) {
                String pattern = request.getSequencePattern() != null ? request.getSequencePattern() : "_{n}";
                String seqStr = String.format("%02d", seq);
                newBaseName += pattern.replace("{n}", seqStr);
                seq++;
            }

            String newName = extension.isEmpty() ? newBaseName : newBaseName + "." + extension;
            Path newPath = originalPath.getParent() != null ? originalPath.getParent().resolve(newName) : Paths.get(newName);

            boolean conflict = Files.exists(newPath) && !newPath.toString().equalsIgnoreCase(originalPath.toString());
            if (plannedTargetPaths.contains(newPath.toString())) {
                conflict = true;
            }
            plannedTargetPaths.add(newPath.toString());

            String statusMsg = conflict ? "Conflict: Target file exists" : "OK";

            results.add(RenamePreviewResult.builder()
                    .originalPath(pathStr)
                    .originalName(originalName)
                    .newName(newName)
                    .newPath(newPath.toString())
                    .hasConflict(conflict)
                    .statusMessage(statusMsg)
                    .build());
        }

        return results;
    }

    /**
     * Execute Batch Renaming & Record Undo Payload
     */
    public Map<String, Object> applyRename(BatchRenameRequest request) {
        request.setDryRun(false);
        List<RenamePreviewResult> previews = previewRename(request);
        List<RenamePreviewResult> executedResults = new ArrayList<>();

        String batchId = "batch_" + System.currentTimeMillis();
        Map<String, String> renamedMap = new HashMap<>(); // Key: newPath, Value: originalPath

        for (RenamePreviewResult preview : previews) {
            if (preview.isHasConflict()) {
                executedResults.add(preview);
                continue;
            }

            Path sourcePath = Paths.get(preview.getOriginalPath());
            Path targetPath = Paths.get(preview.getNewPath());

            if (sourcePath.toString().equals(targetPath.toString())) {
                preview.setStatusMessage("Unchanged");
                executedResults.add(preview);
                continue;
            }

            try {
                if (Files.exists(sourcePath)) {
                    Files.move(sourcePath, targetPath);
                    preview.setStatusMessage("SUCCESS");

                    // Record undo mapping (newPath -> originalPath)
                    renamedMap.put(targetPath.toString(), sourcePath.toString());

                    // Update DB/Store records
                    scannerService.removeFileRecord(preview.getOriginalPath());
                    FileItemDocument newDoc = FileItemDocument.builder()
                            .id(UUID.randomUUID().toString())
                            .name(preview.getNewName())
                            .path(targetPath.toString())
                            .extension(getFileExtension(preview.getNewName()))
                            .size(Files.size(targetPath))
                            .formattedSize(FileItemDocument.calculateFormattedSize(Files.size(targetPath)))
                            .scannedAt(LocalDateTime.now())
                            .lastModified(LocalDateTime.now())
                            .build();
                    scannerService.addOrUpdateRecord(newDoc);

                    AuditLogDocument audit = AuditLogDocument.builder()
                            .actionType("RENAME")
                            .originalPath(preview.getOriginalPath())
                            .targetPath(preview.getNewPath())
                            .status("SUCCESS")
                            .details("Renamed " + preview.getOriginalName() + " -> " + preview.getNewName() + " [Batch: " + batchId + "]")
                            .timestamp(LocalDateTime.now())
                            .build();

                    auditLogRepository.ifPresent(repo -> {
                        try { repo.save(audit); } catch (Exception ignored) {}
                    });

                } else {
                    preview.setStatusMessage("Source file not found");
                }
            } catch (Exception e) {
                log.error("Error renaming {} to {}: {}", sourcePath, targetPath, e.getMessage());
                preview.setStatusMessage("FAILED: " + e.getMessage());
            }

            executedResults.add(preview);
        }

        // Register Undo Session if at least 1 file was renamed
        if (!renamedMap.isEmpty()) {
            UndoSession undoSession = new UndoSession(batchId, LocalDateTime.now(), renamedMap);
            undoSessions.put(batchId, undoSession);
            undoHistory.push(batchId);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("batchId", batchId);
        response.put("renamedCount", renamedMap.size());
        response.put("results", executedResults);
        response.put("canUndo", !renamedMap.isEmpty());

        return response;
    }

    /**
     * Undo / Rollback a specific batch rename operation (or latest batch if batchId is null)
     */
    public Map<String, Object> undoRename(String batchId) {
        String targetBatchId = batchId;
        if (targetBatchId == null || targetBatchId.trim().isEmpty()) {
            targetBatchId = undoHistory.peek();
        }

        if (targetBatchId == null || !undoSessions.containsKey(targetBatchId)) {
            throw new IllegalArgumentException("No undo history available for batch ID: " + targetBatchId);
        }

        UndoSession session = undoSessions.remove(targetBatchId);
        undoHistory.remove(targetBatchId);

        int restoredCount = 0;
        List<String> failedRestores = new ArrayList<>();

        for (Map.Entry<String, String> entry : session.getRenamedMap().entrySet()) {
            Path currentRenamedPath = Paths.get(entry.getKey());
            Path originalPath = Paths.get(entry.getValue());

            try {
                if (Files.exists(currentRenamedPath)) {
                    Files.move(currentRenamedPath, originalPath);
                    restoredCount++;

                    scannerService.removeFileRecord(currentRenamedPath.toString());
                    FileItemDocument restoredDoc = FileItemDocument.builder()
                            .id(UUID.randomUUID().toString())
                            .name(originalPath.getFileName().toString())
                            .path(originalPath.toString())
                            .extension(getFileExtension(originalPath.getFileName().toString()))
                            .size(Files.size(originalPath))
                            .formattedSize(FileItemDocument.calculateFormattedSize(Files.size(originalPath)))
                            .scannedAt(LocalDateTime.now())
                            .lastModified(LocalDateTime.now())
                            .build();
                    scannerService.addOrUpdateRecord(restoredDoc);

                    AuditLogDocument audit = AuditLogDocument.builder()
                            .actionType("UNDO_RENAME")
                            .originalPath(currentRenamedPath.toString())
                            .targetPath(originalPath.toString())
                            .status("SUCCESS")
                            .details("Restored original filename for " + originalPath.getFileName())
                            .timestamp(LocalDateTime.now())
                            .build();

                    auditLogRepository.ifPresent(repo -> {
                        try { repo.save(audit); } catch (Exception ignored) {}
                    });
                } else {
                    failedRestores.add(currentRenamedPath.toString());
                }
            } catch (Exception e) {
                log.error("Failed to undo rename for {}: {}", currentRenamedPath, e.getMessage());
                failedRestores.add(currentRenamedPath.toString());
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("batchId", targetBatchId);
        result.put("restoredCount", restoredCount);
        result.put("failedRestores", failedRestores);
        return result;
    }

    private String getFileExtension(String fileName) {
        int dotIndex = fileName.lastIndexOf('.');
        return (dotIndex == -1 || dotIndex == fileName.length() - 1) ? "" : fileName.substring(dotIndex + 1);
    }

    private String getBaseName(String fileName, String ext) {
        if (ext.isEmpty()) return fileName;
        return fileName.substring(0, fileName.length() - ext.length() - 1);
    }
}
