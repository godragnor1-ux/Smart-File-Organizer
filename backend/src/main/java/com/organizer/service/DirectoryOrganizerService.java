package com.organizer.service;

import com.organizer.dto.OrganizeRequest;
import com.organizer.dto.RenamePreviewResult;
import com.organizer.model.AuditLogDocument;
import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import com.organizer.repository.AuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DirectoryOrganizerService {

    private static final Logger log = LoggerFactory.getLogger(DirectoryOrganizerService.class);

    private final CategoryClassifier classifier;
    private final FileScannerService scannerService;
    private final Optional<AuditLogRepository> auditLogRepository;

    public DirectoryOrganizerService(CategoryClassifier classifier, FileScannerService scannerService, Optional<AuditLogRepository> auditLogRepository) {
        this.classifier = classifier;
        this.scannerService = scannerService;
        this.auditLogRepository = auditLogRepository;
    }

    public List<RenamePreviewResult> organizeDirectory(OrganizeRequest request) {
        List<RenamePreviewResult> results = new ArrayList<>();

        List<FileItemDocument> targetFiles;
        if (request.getFilePaths() != null && !request.getFilePaths().isEmpty()) {
            targetFiles = new ArrayList<>();
            for (String p : request.getFilePaths()) {
                Path file = Paths.get(p);
                if (Files.exists(file) && Files.isRegularFile(file)) {
                    String ext = getFileExtension(file.getFileName().toString());
                    targetFiles.add(FileItemDocument.builder()
                            .name(file.getFileName().toString())
                            .path(file.toString())
                            .extension(ext)
                            .category(classifier.classify(ext))
                            .build());
                }
            }
        } else {
            targetFiles = scannerService.getAllFiles();
        }

        String baseDirStr = request.getTargetDirectory();
        Path baseDir = (baseDirStr != null && !baseDirStr.trim().isEmpty()) ? Paths.get(baseDirStr) : null;

        for (FileItemDocument fileDoc : targetFiles) {
            Path currentPath = Paths.get(fileDoc.getPath());
            if (!Files.exists(currentPath)) continue;

            Path parentDir = (baseDir != null) ? baseDir : currentPath.getParent();
            FileCategory cat = fileDoc.getCategory() != null ? fileDoc.getCategory() : classifier.classify(fileDoc.getExtension());
            Path targetFolder = parentDir.resolve(cat.getDisplayName());
            Path targetPath = targetFolder.resolve(fileDoc.getName());

            boolean isAlreadyInPlace = currentPath.equals(targetPath);
            boolean conflict = Files.exists(targetPath) && !isAlreadyInPlace;

            RenamePreviewResult preview = RenamePreviewResult.builder()
                    .originalPath(currentPath.toString())
                    .originalName(fileDoc.getName())
                    .newName(fileDoc.getName())
                    .newPath(targetPath.toString())
                    .hasConflict(conflict)
                    .statusMessage(isAlreadyInPlace ? "Already Organized" : (conflict ? "Conflict: Target exists" : "OK"))
                    .build();

            if (!request.isDryRun() && !isAlreadyInPlace && !conflict) {
                try {
                    Files.createDirectories(targetFolder);
                    Files.move(currentPath, targetPath);
                    preview.setStatusMessage("MOVED");

                    scannerService.removeFileRecord(currentPath.toString());
                    fileDoc.setPath(targetPath.toString());
                    scannerService.addOrUpdateRecord(fileDoc);

                    AuditLogDocument audit = AuditLogDocument.builder()
                            .actionType("ORGANIZE_MOVE")
                            .originalPath(currentPath.toString())
                            .targetPath(targetPath.toString())
                            .status("SUCCESS")
                            .details("Moved to " + cat.getDisplayName() + " folder")
                            .timestamp(LocalDateTime.now())
                            .build();

                    auditLogRepository.ifPresent(repo -> {
                        try { repo.save(audit); } catch (Exception ignored) {}
                    });

                } catch (Exception e) {
                    log.error("Failed to move {} to {}: {}", currentPath, targetPath, e.getMessage());
                    preview.setStatusMessage("FAILED: " + e.getMessage());
                }
            }

            results.add(preview);
        }

        return results;
    }

    private String getFileExtension(String fileName) {
        int dotIndex = fileName.lastIndexOf('.');
        return (dotIndex == -1 || dotIndex == fileName.length() - 1) ? "" : fileName.substring(dotIndex + 1);
    }
}
