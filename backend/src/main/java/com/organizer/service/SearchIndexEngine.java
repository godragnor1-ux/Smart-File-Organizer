package com.organizer.service;

import com.organizer.model.FileCategory;
import com.organizer.model.FileItemDocument;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class SearchIndexEngine {

    private final Map<FileCategory, List<FileItemDocument>> categoryIndex = new ConcurrentHashMap<>();
    private final Map<String, List<FileItemDocument>> extensionIndex = new ConcurrentHashMap<>();

    public void rebuildIndex(List<FileItemDocument> files) {
        categoryIndex.clear();
        extensionIndex.clear();

        for (FileItemDocument doc : files) {
            indexDocument(doc);
        }
    }

    public void indexDocument(FileItemDocument doc) {
        if (doc.getCategory() != null) {
            categoryIndex.computeIfAbsent(doc.getCategory(), k -> Collections.synchronizedList(new ArrayList<>())).add(doc);
        }
        if (doc.getExtension() != null && !doc.getExtension().trim().isEmpty()) {
            String ext = doc.getExtension().trim().toLowerCase();
            extensionIndex.computeIfAbsent(ext, k -> Collections.synchronizedList(new ArrayList<>())).add(doc);
        }
    }

    public List<FileItemDocument> getCandidates(FileCategory category, String extension, List<FileItemDocument> fallbackAll) {
        if (category != null && categoryIndex.containsKey(category)) {
            return categoryIndex.get(category);
        }
        if (extension != null && !extension.trim().isEmpty()) {
            String ext = extension.trim().toLowerCase();
            if (extensionIndex.containsKey(ext)) {
                return extensionIndex.get(ext);
            }
        }
        return fallbackAll;
    }
}
