package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.dto.SearchQueryDTO;
import com.organizer.model.FileItemDocument;
import com.organizer.service.FileScannerService;
import com.organizer.service.PatternSearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileScannerService scannerService;
    private final PatternSearchService searchService;

    public FileController(FileScannerService scannerService, PatternSearchService searchService) {
        this.scannerService = scannerService;
        this.searchService = searchService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FileItemDocument>>> getAllFiles() {
        List<FileItemDocument> files = scannerService.getAllFiles();
        return ResponseEntity.ok(ApiResponse.ok(files, "Fetched all scanned file records"));
    }

    @PostMapping("/search")
    public ResponseEntity<ApiResponse<List<FileItemDocument>>> searchFiles(@RequestBody SearchQueryDTO query) {
        List<FileItemDocument> results = searchService.search(query);
        return ResponseEntity.ok(ApiResponse.ok(results, "Search completed with " + results.size() + " matching files"));
    }
}
