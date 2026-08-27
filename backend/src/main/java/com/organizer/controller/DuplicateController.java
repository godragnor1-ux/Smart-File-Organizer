package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.model.DuplicateGroup;
import com.organizer.service.DuplicateDetectorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/duplicates", "/duplicates"})
public class DuplicateController {

    private final DuplicateDetectorService duplicateDetectorService;

    public DuplicateController(DuplicateDetectorService duplicateDetectorService) {
        this.duplicateDetectorService = duplicateDetectorService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<DuplicateGroup>>> getDuplicates() {
        List<DuplicateGroup> duplicates = duplicateDetectorService.detectDuplicates();
        return ResponseEntity.ok(ApiResponse.ok(duplicates, "Found " + duplicates.size() + " duplicate groups"));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> deleteDuplicates(@RequestBody List<String> filePaths) {
        Map<String, Object> result = duplicateDetectorService.deleteDuplicateFiles(filePaths);
        return ResponseEntity.ok(ApiResponse.ok(result, "Duplicate file deletion completed"));
    }
}
