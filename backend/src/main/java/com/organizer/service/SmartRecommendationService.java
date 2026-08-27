package com.organizer.service;

import com.organizer.model.FileItemDocument;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class SmartRecommendationService {

    private final AnalyticsService analyticsService;
    private final JunkCleanerService junkCleanerService;
    private final AISuggestionService aiSuggestionService;

    public SmartRecommendationService(AnalyticsService analyticsService, JunkCleanerService junkCleanerService, AISuggestionService aiSuggestionService) {
        this.analyticsService = analyticsService;
        this.junkCleanerService = junkCleanerService;
        this.aiSuggestionService = aiSuggestionService;
    }

    public List<Map<String, Object>> getSmartRecommendations() {
        List<Map<String, Object>> recommendations = new ArrayList<>();
        Map<String, Object> analytics = analyticsService.getAnalyticsSummary();

        // Recommendation 1: High Duplicate Ratio
        Long wasteBytes = (Long) analytics.get("duplicateSpaceWasted");
        Integer dupFiles = (Integer) analytics.get("duplicateFilesCount");
        if (wasteBytes != null && wasteBytes > 50 * 1024 * 1024 && dupFiles != null && dupFiles > 0) {
            Map<String, Object> rec1 = new HashMap<>();
            rec1.put("id", "rec_clean_duplicates");
            rec1.put("type", "DUPLICATE_CLEANUP");
            rec1.put("priority", "HIGH");
            rec1.put("title", "Clean " + dupFiles + " Duplicate File Copies");
            rec1.put("message", "Eliminate duplicate file copies to instantly recover " + FileItemDocument.calculateFormattedSize(wasteBytes) + " of storage.");
            rec1.put("actionLabel", "Clean Duplicates Now");
            recommendations.add(rec1);
        }

        // Recommendation 2: Junk Files Accumulation
        List<FileItemDocument> junkFiles = junkCleanerService.scanJunkFiles();
        if (!junkFiles.isEmpty()) {
            long junkBytes = junkFiles.stream().mapToLong(FileItemDocument::getSize).sum();
            Map<String, Object> rec2 = new HashMap<>();
            rec2.put("id", "rec_clean_junk");
            rec2.put("type", "JUNK_CLEANUP");
            rec2.put("priority", "HIGH");
            rec2.put("title", "Purge " + junkFiles.size() + " System Temp & Junk Files");
            rec2.put("message", "Remove temporary .log, .tmp, .bak, and zero-byte files freeing " + FileItemDocument.calculateFormattedSize(junkBytes) + ".");
            rec2.put("actionLabel", "Auto-Clean Junk Files");
            recommendations.add(rec2);
        }

        // Include AI Suggestions
        List<Map<String, Object>> aiSuggs = aiSuggestionService.generateAISuggestions();
        for (Map<String, Object> sug : aiSuggs) {
            Map<String, Object> recAI = new HashMap<>(sug);
            recAI.put("type", "AI_SUGGESTION");
            recAI.put("priority", sug.get("impact"));
            recAI.put("actionLabel", sug.get("recommendedAction"));
            recommendations.add(recAI);
        }

        return recommendations;
    }
}
