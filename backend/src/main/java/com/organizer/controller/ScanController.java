package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.dto.ScanRequest;
import com.organizer.model.ScanJobDocument;
import com.organizer.service.FileScannerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scan")
public class ScanController {

    private final FileScannerService scannerService;

    public ScanController(FileScannerService scannerService) {
        this.scannerService = scannerService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ScanJobDocument>> triggerScan(@RequestBody ScanRequest request) {
        ScanJobDocument job = scannerService.scanDirectory(request);
        return ResponseEntity.ok(ApiResponse.ok(job, "Directory scan executed successfully"));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ScanJobDocument>>> getScanHistory() {
        List<ScanJobDocument> history = scannerService.getScanHistory();
        return ResponseEntity.ok(ApiResponse.ok(history, "Fetched scan history"));
    }
}
