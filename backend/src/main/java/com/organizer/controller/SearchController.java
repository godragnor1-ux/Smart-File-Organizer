package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.dto.SearchQueryDTO;
import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import com.organizer.service.PatternSearchService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping({"/api/search", "/search"})
public class SearchController {

    private final PatternSearchService searchService;

    public SearchController(PatternSearchService searchService) {
        this.searchService = searchService;
    }

    /**
     * Search Files API Endpoint (POST /search & /api/search)
     */
    @PostMapping
    public ResponseEntity<ApiResponse<List<FileItemDocument>>> searchFilesPost(@RequestBody SearchQueryDTO query) {
        List<FileItemDocument> results = searchService.search(query);
        return ResponseEntity.ok(ApiResponse.ok(results, "Search executed successfully. Found " + results.size() + " matches."));
    }

    /**
     * Search Files API Endpoint (GET /search & /api/search)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<FileItemDocument>>> searchFilesGet(
            @RequestParam(required = false) String pattern,
            @RequestParam(required = false, defaultValue = "false") boolean isRegex,
            @RequestParam(required = false) FileCategory category,
            @RequestParam(required = false) String extension,
            @RequestParam(required = false) Long minSize,
            @RequestParam(required = false) Long maxSize,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate) {

        SearchQueryDTO query = new SearchQueryDTO();
        query.setPattern(pattern);
        query.setRegex(isRegex);
        query.setCategory(category);
        query.setExtension(extension);
        query.setMinSize(minSize);
        query.setMaxSize(maxSize);
        query.setFromDate(fromDate);
        query.setToDate(toDate);

        List<FileItemDocument> results = searchService.search(query);
        return ResponseEntity.ok(ApiResponse.ok(results, "Search executed successfully. Found " + results.size() + " matches."));
    }
}
