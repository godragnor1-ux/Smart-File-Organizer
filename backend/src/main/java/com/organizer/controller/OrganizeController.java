package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.dto.BatchRenameRequest;
import com.organizer.dto.OrganizeRequest;
import com.organizer.dto.RenamePreviewResult;
import com.organizer.service.BatchRenamerService;
import com.organizer.service.DirectoryOrganizerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/organize")
public class OrganizeController {

    private final BatchRenamerService batchRenamerService;
    private final DirectoryOrganizerService directoryOrganizerService;

    public OrganizeController(BatchRenamerService batchRenamerService, DirectoryOrganizerService directoryOrganizerService) {
        this.batchRenamerService = batchRenamerService;
        this.directoryOrganizerService = directoryOrganizerService;
    }

    @PostMapping("/rename/preview")
    public ResponseEntity<ApiResponse<List<RenamePreviewResult>>> previewRename(@RequestBody BatchRenameRequest request) {
        List<RenamePreviewResult> preview = batchRenamerService.previewRename(request);
        return ResponseEntity.ok(ApiResponse.ok(preview, "Batch rename preview generated"));
    }

    @PostMapping("/rename/apply")
    public ResponseEntity<ApiResponse<Map<String, Object>>> applyRename(@RequestBody BatchRenameRequest request) {
        Map<String, Object> results = batchRenamerService.applyRename(request);
        return ResponseEntity.ok(ApiResponse.ok(results, "Batch rename operation executed"));
    }

    @PostMapping("/auto-sort")
    public ResponseEntity<ApiResponse<List<RenamePreviewResult>>> autoSortDirectory(@RequestBody OrganizeRequest request) {
        List<RenamePreviewResult> results = directoryOrganizerService.organizeDirectory(request);
        return ResponseEntity.ok(ApiResponse.ok(results, request.isDryRun() ? "Auto-sort preview generated" : "Auto-sort executed"));
    }
}
