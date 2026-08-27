package com.organizer.service;

import com.organizer.model.AuditLogDocument;
import com.organizer.model.DuplicateGroup;
import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import com.organizer.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final FileScannerService scannerService;
    private final DuplicateDetectorService duplicateDetectorService;
    private final Optional<AuditLogRepository> auditLogRepository;

    public AnalyticsService(FileScannerService scannerService, DuplicateDetectorService duplicateDetectorService, Optional<AuditLogRepository> auditLogRepository) {
        this.scannerService = scannerService;
        this.duplicateDetectorService = duplicateDetectorService;
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * Complete File Analytics Aggregation Engine returning:
     * - totalFiles: count of cataloged files
     * - storageUsage: total storage consumed in bytes
     * - formattedStorageUsage: human readable total storage (e.g. "15.82 GB")
     * - fileTypeDistribution: file counts and bytes broken down per FileCategory
     * - duplicateSpaceWasted: total bytes consumed by duplicate copies
     * - formattedDuplicateSpaceWasted: human readable duplicate waste (e.g. "1.24 GB")
     * - topLargestFiles: top 10 largest scanned files
     * - recentLogs: recent activity log history
     */
    public Map<String, Object> getAnalyticsSummary() {
        List<FileItemDocument> files = scannerService.getAllFiles();

        long totalFiles = files.size();
        long totalStorageBytes = files.stream().mapToLong(FileItemDocument::getSize).sum();

        // 1. File Type / Category Distribution
        Map<String, Map<String, Object>> typeDistribution = new LinkedHashMap<>();
        for (FileCategory cat : FileCategory.values()) {
            List<FileItemDocument> catFiles = files.stream()
                    .filter(f -> f.getCategory() == cat)
                    .collect(Collectors.toList());

            long catBytes = catFiles.stream().mapToLong(FileItemDocument::getSize).sum();

            Map<String, Object> stat = new HashMap<>();
            stat.put("fileCount", catFiles.size());
            stat.put("totalBytes", catBytes);
            stat.put("formattedSize", FileItemDocument.calculateFormattedSize(catBytes));
            stat.put("percentage", totalStorageBytes > 0 ? Double.parseDouble(String.format("%.2f", (catBytes * 100.0 / totalStorageBytes))) : 0.0);

            typeDistribution.put(cat.getDisplayName(), stat);
        }

        // 2. Cryptographic Duplicate Space Wasted Calculation
        List<DuplicateGroup> dupGroups = duplicateDetectorService.detectDuplicates();
        long duplicateWasteBytes = dupGroups.stream().mapToLong(DuplicateGroup::getRecoverableBytes).sum();
        int duplicateFilesCount = dupGroups.stream().mapToInt(g -> g.getFileCount() - 1).sum();

        // 3. Top 10 Largest Files
        List<FileItemDocument> topLargest = files.stream()
                .sorted((f1, f2) -> Long.compare(f2.getSize(), f1.getSize()))
                .limit(10)
                .collect(Collectors.toList());

        // 4. Audit Log Records
        List<AuditLogDocument> recentLogs = auditLogRepository.isPresent() ?
                auditLogRepository.get().findTop20ByOrderByTimestampDesc() : Collections.emptyList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalFiles", totalFiles);
        response.put("storageUsage", totalStorageBytes);
        response.put("formattedStorageUsage", FileItemDocument.calculateFormattedSize(totalStorageBytes));
        response.put("duplicateSpaceWasted", duplicateWasteBytes);
        response.put("formattedDuplicateSpaceWasted", FileItemDocument.calculateFormattedSize(duplicateWasteBytes));
        response.put("duplicateFilesCount", duplicateFilesCount);
        response.put("duplicateGroupsCount", dupGroups.size());
        response.put("fileTypeDistribution", typeDistribution);
        response.put("categoryBreakdown", typeDistribution); // backward compatibility key
        response.put("topLargestFiles", topLargest);
        response.put("recentLogs", recentLogs);

        return response;
    }
}
