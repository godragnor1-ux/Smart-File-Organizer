package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping({"/api/analytics", "/analytics"})
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    /**
     * File Analytics API Endpoint (/analytics and /api/analytics)
     * Returns:
     * - totalFiles
     * - storageUsage
     * - fileTypeDistribution
     * - duplicateSpaceWasted
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        Map<String, Object> summary = analyticsService.getAnalyticsSummary();
        return ResponseEntity.ok(ApiResponse.ok(summary, "Analytics summary retrieved successfully"));
    }
}
