package com.organizer.service;

import com.organizer.dto.ScanRequest;
import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import com.organizer.model.ScanJobDocument;
import com.organizer.repository.FileItemRepository;
import com.organizer.repository.ScanJobRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Stream;

@Service
public class FileScannerService {

    private static final Logger log = LoggerFactory.getLogger(FileScannerService.class);

    private final CategoryClassifier categoryClassifier;
    private final Optional<FileItemRepository> fileItemRepository;
    private final Optional<ScanJobRepository> scanJobRepository;

    private final Map<String, FileItemDocument> inMemoryStore = new ConcurrentHashMap<>();
    private final Map<String, ScanJobDocument> inMemoryScanJobs = new ConcurrentHashMap<>();

    public FileScannerService(CategoryClassifier categoryClassifier, Optional<FileItemRepository> fileItemRepository, Optional<ScanJobRepository> scanJobRepository) {
        this.categoryClassifier = categoryClassifier;
        this.fileItemRepository = fileItemRepository;
        this.scanJobRepository = scanJobRepository;
    }

    public ScanJobDocument scanDirectory(ScanRequest request) {
        String pathStr = request.getTargetPath();
        if (pathStr == null || pathStr.trim().isEmpty()) {
            throw new IllegalArgumentException("Directory path cannot be empty");
        }

        Path targetPath = Paths.get(pathStr).toAbsolutePath().normalize();
        if (!Files.exists(targetPath) || !Files.isDirectory(targetPath)) {
            throw new IllegalArgumentException("Target directory does not exist or is not a directory: " + pathStr);
        }

        String scanId = "scan_" + System.currentTimeMillis();
        ScanJobDocument scanJob = ScanJobDocument.builder()
                .id(scanId)
                .targetPath(targetPath.toString())
                .status("RUNNING")
                .startedAt(LocalDateTime.now())
                .build();

        log.info("Starting scan on path: {} [Job ID: {}]", targetPath, scanId);
        long startTime = System.currentTimeMillis();

        List<FileItemDocument> scannedFiles = new ArrayList<>();
        long totalBytes = 0;

        try (Stream<Path> pathStream = Files.walk(targetPath, request.getMaxDepth(), FileVisitOption.FOLLOW_LINKS)) {
            Iterator<Path> iterator = pathStream.filter(Files::isRegularFile).iterator();
            while (iterator.hasNext()) {
                Path file = iterator.next();
                try {
                    BasicFileAttributes attrs = Files.readAttributes(file, BasicFileAttributes.class);
                    String fileName = file.getFileName().toString();
                    String ext = getFileExtension(fileName);
                    FileCategory category = categoryClassifier.classify(ext);
                    long size = attrs.size();
                    totalBytes += size;

                    String mimeType = Files.probeContentType(file);
                    if (mimeType == null) mimeType = "application/octet-stream";

                    LocalDateTime lastModified = LocalDateTime.ofInstant(attrs.lastModifiedTime().toInstant(), ZoneId.systemDefault());

                    String hash = null;
                    if (request.isComputeHashes()) {
                        hash = computeSHA256(file);
                    }

                    FileItemDocument doc = FileItemDocument.builder()
                            .id(UUID.randomUUID().toString())
                            .name(fileName)
                            .path(file.toString())
                            .extension(ext)
                            .size(size)
                            .formattedSize(FileItemDocument.calculateFormattedSize(size))
                            .category(category)
                            .mimeType(mimeType)
                            .sha256Hash(hash)
                            .lastModified(lastModified)
                            .scannedAt(LocalDateTime.now())
                            .scanJobId(scanId)
                            .build();

                    scannedFiles.add(doc);
                } catch (Exception e) {
                    log.warn("Failed to read file attributes for {}: {}", file, e.getMessage());
                }
            }

            // Persist
            if (fileItemRepository.isPresent()) {
                try {
                    fileItemRepository.get().saveAll(scannedFiles);
                } catch (Exception e) {
                    log.warn("MongoDB repository unavailable, falling back to in-memory store: {}", e.getMessage());
                    scannedFiles.forEach(f -> inMemoryStore.put(f.getPath(), f));
                }
            } else {
                scannedFiles.forEach(f -> inMemoryStore.put(f.getPath(), f));
            }

            long duration = System.currentTimeMillis() - startTime;
            scanJob.setStatus("COMPLETED");
            scanJob.setTotalFilesScanned(scannedFiles.size());
            scanJob.setTotalBytesScanned(totalBytes);
            scanJob.setDurationMs(duration);
            scanJob.setCompletedAt(LocalDateTime.now());

            if (scanJobRepository.isPresent()) {
                try {
                    scanJobRepository.get().save(scanJob);
                } catch (Exception e) {
                    inMemoryScanJobs.put(scanJob.getId(), scanJob);
                }
            } else {
                inMemoryScanJobs.put(scanJob.getId(), scanJob);
            }

            log.info("Scan completed successfully. Scanned {} files ({}) in {} ms",
                    scannedFiles.size(), FileItemDocument.calculateFormattedSize(totalBytes), duration);

            return scanJob;

        } catch (Exception e) {
            log.error("Scan failed for path {}: {}", targetPath, e.getMessage(), e);
            scanJob.setStatus("FAILED");
            scanJob.setErrorMessage(e.getMessage());
            scanJob.setCompletedAt(LocalDateTime.now());
            return scanJob;
        }
    }

    public List<FileItemDocument> getAllFiles() {
        if (fileItemRepository.isPresent()) {
            try {
                return fileItemRepository.get().findAll();
            } catch (Exception e) {
                return new ArrayList<>(inMemoryStore.values());
            }
        }
        return new ArrayList<>(inMemoryStore.values());
    }

    public List<ScanJobDocument> getScanHistory() {
        if (scanJobRepository.isPresent()) {
            try {
                return scanJobRepository.get().findTop10ByOrderByStartedAtDesc();
            } catch (Exception e) {
                return new ArrayList<>(inMemoryScanJobs.values());
            }
        }
        return new ArrayList<>(inMemoryScanJobs.values());
    }

    public String computeSHA256(Path path) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            try (InputStream is = Files.newInputStream(path);
                 DigestInputStream dis = new DigestInputStream(is, digest)) {
                byte[] buffer = new byte[8192];
                while (dis.read(buffer) != -1) {
                    // reading stream
                }
            }
            byte[] hashBytes = digest.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : hashBytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            log.error("Hash calculation failed for {}: {}", path, e.getMessage());
            return null;
        }
    }

    private String getFileExtension(String fileName) {
        int dotIndex = fileName.lastIndexOf('.');
        return (dotIndex == -1 || dotIndex == fileName.length() - 1) ? "" : fileName.substring(dotIndex + 1);
    }

    public void removeFileRecord(String path) {
        inMemoryStore.remove(path);
        fileItemRepository.ifPresent(repo -> {
            try { repo.deleteByPath(path); } catch (Exception ignored) {}
        });
    }

    public void addOrUpdateRecord(FileItemDocument doc) {
        inMemoryStore.put(doc.getPath(), doc);
        fileItemRepository.ifPresent(repo -> {
            try { repo.save(doc); } catch (Exception ignored) {}
        });
    }
}
