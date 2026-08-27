package com.organizer.service;

import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AISuggestionService {

    private final FileScannerService scannerService;

    public AISuggestionService(FileScannerService scannerService) {
        this.scannerService = scannerService;
    }

    /**
     * AI-Powered File Suggestions Engine:
     * Analyzes scanned files using heuristic classification rules & file token clustering.
     */
    public List<Map<String, Object>> generateAISuggestions() {
        List<FileItemDocument> files = scannerService.getAllFiles();
        List<Map<String, Object>> suggestions = new ArrayList<>();

        if (files.isEmpty()) {
            return suggestions;
        }

        // Rule 1: Loose Root Files Suggestion
        List<FileItemDocument> looseFiles = files.stream()
                .filter(f -> f.getPath().contains("/Downloads/") || f.getPath().contains("/Desktop/"))
                .collect(Collectors.toList());

        if (looseFiles.size() > 5) {
            Map<String, Object> sug1 = new HashMap<>();
            sug1.put("id", "ai_sug_loose_files");
            sug1.put("title", "Organize Loose Downloads & Desktop Files");
            sug1.put("description", "Detected " + looseFiles.size() + " loose files in Downloads/Desktop. Auto-sort into Category Subfolders.");
            sug1.put("confidenceScore", 0.95);
            sug1.put("impact", "HIGH");
            sug1.put("recommendedAction", "AUTO_SORT");
            sug1.put("targetFileCount", looseFiles.size());
            suggestions.add(sug1);
        }

        // Rule 2: Large Inactive Media Archival (> 100 MB, not modified in > 30 days)
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        List<FileItemDocument> oldLargeMedia = files.stream()
                .filter(f -> (f.getCategory() == FileCategory.VIDEOS || f.getCategory() == FileCategory.IMAGES))
                .filter(f -> f.getSize() > 100 * 1024 * 1024)
                .filter(f -> f.getLastModified() != null && f.getLastModified().isBefore(thirtyDaysAgo))
                .collect(Collectors.toList());

        if (!oldLargeMedia.isEmpty()) {
            long totalBytes = oldLargeMedia.stream().mapToLong(FileItemDocument::getSize).sum();
            Map<String, Object> sug2 = new HashMap<>();
            sug2.put("id", "ai_sug_archive_media");
            sug2.put("title", "Archive Large Inactive Media Files");
            sug2.put("description", "Found " + oldLargeMedia.size() + " large media files (>100MB) inactive for >30 days consuming " + FileItemDocument.calculateFormattedSize(totalBytes) + ".");
            sug2.put("confidenceScore", 0.88);
            sug2.put("impact", "MEDIUM");
            sug2.put("recommendedAction", "MOVE_TO_ARCHIVE");
            sug2.put("targetFileCount", oldLargeMedia.size());
            suggestions.add(sug2);
        }

        // Rule 3: Scattered Source Code Clustering
        List<FileItemDocument> codeFiles = files.stream()
                .filter(f -> f.getCategory() == FileCategory.CODE)
                .collect(Collectors.toList());

        if (codeFiles.size() > 10) {
            Map<String, Object> sug3 = new HashMap<>();
            sug3.put("id", "ai_sug_code_clustering");
            sug3.put("title", "Cluster Scattered Developer Source Code");
            sug3.put("description", "Identified " + codeFiles.size() + " source code files (.java, .js, .py, .html). Move to Projects directory.");
            sug3.put("confidenceScore", 0.92);
            sug3.put("impact", "HIGH");
            sug3.put("recommendedAction", "CLUSTER_CODE");
            sug3.put("targetFileCount", codeFiles.size());
            suggestions.add(sug3);
        }

        return suggestions;
    }
}
