package com.organizer.controller;

import com.organizer.dto.ApiResponse;
import com.organizer.model.FileItemDocument;
import com.organizer.service.AISuggestionService;
import com.organizer.service.JunkCleanerService;
import com.organizer.service.SmartRecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping({"/api", ""})
public class AdvancedFeaturesController {

    private final AISuggestionService aiSuggestionService;
    private final JunkCleanerService junkCleanerService;
    private final SmartRecommendationService recommendationService;

    public AdvancedFeaturesController(AISuggestionService aiSuggestionService, JunkCleanerService junkCleanerService, SmartRecommendationService recommendationService) {
        this.aiSuggestionService = aiSuggestionService;
        this.junkCleanerService = junkCleanerService;
        this.recommendationService = recommendationService;
    }

    @GetMapping({"/ai/suggestions", "/api/ai/suggestions"})
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAISuggestions() {
        List<Map<String, Object>> suggestions = aiSuggestionService.generateAISuggestions();
        return ResponseEntity.ok(ApiResponse.ok(suggestions, "Generated AI file suggestions"));
    }

    @GetMapping({"/recommendations", "/api/recommendations"})
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSmartRecommendations() {
        List<Map<String, Object>> recommendations = recommendationService.getSmartRecommendations();
        return ResponseEntity.ok(ApiResponse.ok(recommendations, "Fetched smart recommendations"));
    }

    @GetMapping({"/junk/scan", "/api/junk/scan"})
    public ResponseEntity<ApiResponse<List<FileItemDocument>>> scanJunkFiles() {
        List<FileItemDocument> junkFiles = junkCleanerService.scanJunkFiles();
        return ResponseEntity.ok(ApiResponse.ok(junkFiles, "Found " + junkFiles.size() + " junk & temp files"));
    }

    @DeleteMapping({"/junk/clean", "/api/junk/clean"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> cleanJunkFiles() {
        Map<String, Object> result = junkCleanerService.cleanJunkFiles();
        return ResponseEntity.ok(ApiResponse.ok(result, "Auto-cleaned junk files successfully"));
    }
}
