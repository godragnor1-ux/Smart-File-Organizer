package com.organizer.service;

import com.organizer.dto.SearchQueryDTO;
import com.organizer.model.FileItemDocument;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class PatternSearchService {

    private static final Logger log = LoggerFactory.getLogger(PatternSearchService.class);

    private final FileScannerService scannerService;
    private final SearchIndexEngine indexEngine;

    public PatternSearchService(FileScannerService scannerService, SearchIndexEngine indexEngine) {
        this.scannerService = scannerService;
        this.indexEngine = indexEngine;
    }

    /**
     * Fast Index-Accelerated File Search Engine supporting:
     * - Regex pattern matching on filename & path
     * - File Category & Extension filters
     * - Size range filter (minSize & maxSize)
     * - Date range filter (fromDate & toDate)
     */
    public List<FileItemDocument> search(SearchQueryDTO query) {
        List<FileItemDocument> allFiles = scannerService.getAllFiles();

        // Rebuild/refresh fast index for candidates
        indexEngine.rebuildIndex(allFiles);
        List<FileItemDocument> candidates = indexEngine.getCandidates(query.getCategory(), query.getExtension(), allFiles);

        // Compile regex pattern if provided
        Pattern regexPattern = null;
        if (query.getPattern() != null && !query.getPattern().trim().isEmpty()) {
            try {
                if (query.isRegex()) {
                    regexPattern = Pattern.compile(query.getPattern(), Pattern.CASE_INSENSITIVE);
                } else {
                    String globAsRegex = query.getPattern()
                            .replace(".", "\\.")
                            .replace("*", ".*")
                            .replace("?", ".");
                    regexPattern = Pattern.compile(".*" + globAsRegex + ".*", Pattern.CASE_INSENSITIVE);
                }
            } catch (Exception e) {
                log.warn("Invalid regex query '{}': {}", query.getPattern(), e.getMessage());
            }
        }

        final Pattern finalPattern = regexPattern;
        final String rawPatternLower = query.getPattern() != null ? query.getPattern().toLowerCase() : null;

        return candidates.stream().filter(file -> {
            // Category filter
            if (query.getCategory() != null && file.getCategory() != query.getCategory()) {
                return false;
            }

            // Extension filter
            if (query.getExtension() != null && !query.getExtension().trim().isEmpty()) {
                if (!file.getExtension().equalsIgnoreCase(query.getExtension().trim())) {
                    return false;
                }
            }

            // Size range filter
            if (query.getMinSize() != null && file.getSize() < query.getMinSize()) {
                return false;
            }
            if (query.getMaxSize() != null && file.getSize() > query.getMaxSize()) {
                return false;
            }

            // Date range filter (fromDate & toDate)
            if (query.getFromDate() != null && file.getLastModified() != null) {
                if (file.getLastModified().isBefore(query.getFromDate())) {
                    return false;
                }
            }
            if (query.getToDate() != null && file.getLastModified() != null) {
                if (file.getLastModified().isAfter(query.getToDate())) {
                    return false;
                }
            }

            // Pattern / Regex match on file name or path
            if (rawPatternLower != null && !rawPatternLower.trim().isEmpty()) {
                if (finalPattern != null) {
                    boolean nameMatch = finalPattern.matcher(file.getName()).find();
                    boolean pathMatch = finalPattern.matcher(file.getPath()).find();
                    return nameMatch || pathMatch;
                } else {
                    return file.getName().toLowerCase().contains(rawPatternLower) ||
                           file.getPath().toLowerCase().contains(rawPatternLower);
                }
            }

            return true;
        }).collect(Collectors.toList());
    }
}
