package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.dto.BatchRenameRequest;
import com.organizer.dto.RenamePreviewResult;
import com.organizer.service.BatchRenamerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api/rename", "/rename"})
public class RenameController {

    private final BatchRenamerService batchRenamerService;

    public RenameController(BatchRenamerService batchRenamerService) {
        this.batchRenamerService = batchRenamerService;
    }

    /**
     * Dry-Run Preview Endpoint (Does not mutate files)
     */
    @PostMapping("/preview")
    public ResponseEntity<ApiResponse<List<RenamePreviewResult>>> previewRename(@RequestBody BatchRenameRequest request) {
        List<RenamePreviewResult> preview = batchRenamerService.previewRename(request);
        return ResponseEntity.ok(ApiResponse.ok(preview, "Batch rename preview generated successfully"));
    }

    /**
     * Execute Batch Rename Endpoint
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> applyRename(@RequestBody BatchRenameRequest request) {
        Map<String, Object> result = batchRenamerService.applyRename(request);
        return ResponseEntity.ok(ApiResponse.ok(result, "Batch rename operation executed"));
    }

    /**
     * Rollback / Undo Batch Rename Endpoint
     */
    @PostMapping("/undo")
    public ResponseEntity<ApiResponse<Map<String, Object>>> undoRename(@RequestParam(required = false) String batchId) {
        Map<String, Object> result = batchRenamerService.undoRename(batchId);
        return ResponseEntity.ok(ApiResponse.ok(result, "Undo batch rename executed successfully"));
    }
}
