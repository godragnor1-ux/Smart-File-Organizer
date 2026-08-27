package com.organizer.service;

import com.organizer.model.AuditLogDocument;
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
import java.util.stream.Collectors;

@Service
public class JunkCleanerService {

    private static final Logger log = LoggerFactory.getLogger(JunkCleanerService.class);

    private static final Set<String> JUNK_EXTENSIONS = new HashSet<>(Arrays.asList(
            "tmp", "log", "bak", "old", "swp", "crdownload", "part", "dmp", "cache", "ds_store"
    ));

    private static final Set<String> JUNK_FILENAMES = new HashSet<>(Arrays.asList(
            ".ds_store", "thumbs.db", "desktop.ini", "npm-debug.log", "yarn-error.log"
    ));

    private final FileScannerService scannerService;
    private final Optional<AuditLogRepository> auditLogRepository;

    public JunkCleanerService(FileScannerService scannerService, Optional<AuditLogRepository> auditLogRepository) {
        this.scannerService = scannerService;
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * Scan for system junk, temp files, and zero-byte leftover files
     */
    public List<FileItemDocument> scanJunkFiles() {
        List<FileItemDocument> files = scannerService.getAllFiles();

        return files.stream().filter(file -> {
            String nameLower = file.getName().toLowerCase();
            String extLower = file.getExtension().toLowerCase();

            // Match junk filenames (.DS_Store, Thumbs.db)
            if (JUNK_FILENAMES.contains(nameLower)) return true;

            // Match junk extensions (.tmp, .log, .bak, .swp)
            if (JUNK_EXTENSIONS.contains(extLower)) return true;

            // Zero-byte empty files
            if (file.getSize() == 0 && !nameLower.endsWith(".gitkeep")) return true;

            return false;
        }).collect(Collectors.toList());
    }

    /**
     * Auto-Clean all detected system junk files
     */
    public Map<String, Object> cleanJunkFiles() {
        List<FileItemDocument> junkFiles = scanJunkFiles();
        int cleanedCount = 0;
        long freedBytes = 0;
        List<String> failedPaths = new ArrayList<>();

        for (FileItemDocument fileDoc : junkFiles) {
            try {
                Path path = Paths.get(fileDoc.getPath());
                if (Files.exists(path)) {
                    long size = Files.size(path);
                    Files.delete(path);
                    freedBytes += size;
                    cleanedCount++;

                    scannerService.removeFileRecord(fileDoc.getPath());

                    AuditLogDocument audit = AuditLogDocument.builder()
                            .actionType("CLEAN_JUNK")
                            .originalPath(fileDoc.getPath())
                            .targetPath(null)
                            .status("SUCCESS")
                            .details("Removed junk file: " + fileDoc.getName() + " (" + FileItemDocument.calculateFormattedSize(size) + ")")
                            .timestamp(LocalDateTime.now())
                            .build();

                    auditLogRepository.ifPresent(repo -> {
                        try { repo.save(audit); } catch (Exception ignored) {}
                    });
                } else {
                    scannerService.removeFileRecord(fileDoc.getPath());
                }
            } catch (Exception e) {
                log.error("Failed to clean junk file {}: {}", fileDoc.getPath(), e.getMessage());
                failedPaths.add(fileDoc.getPath());
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("cleanedCount", cleanedCount);
        response.put("freedBytes", freedBytes);
        response.put("formattedFreedSpace", FileItemDocument.calculateFormattedSize(freedBytes));
        response.put("failedPaths", failedPaths);

        return response;
    }
}
