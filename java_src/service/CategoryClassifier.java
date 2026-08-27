package service;

import java.util.*;

/**
 * Categorizes files based on extension rules.
 * Demonstrates Strategy & Rule Engine principles in Object-Oriented Java.
 */
public class CategoryClassifier {
    private final Map<String, Set<String>> categoryRules = new HashMap<>();

    public CategoryClassifier() {
        initDefaultRules();
    }

    private void initDefaultRules() {
        categoryRules.put("Documents", new HashSet<>(Arrays.asList("pdf", "doc", "docx", "txt", "rtf", "odt", "xls", "xlsx", "ppt", "pptx", "csv", "md")));
        categoryRules.put("Images", new HashSet<>(Arrays.asList("jpg", "jpeg", "png", "gif", "bmp", "svg", "webp", "tiff", "ico")));
        categoryRules.put("Audio", new HashSet<>(Arrays.asList("mp3", "wav", "flac", "aac", "ogg", "m4a", "wma")));
        categoryRules.put("Videos", new HashSet<>(Arrays.asList("mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v")));
        categoryRules.put("Archives", new HashSet<>(Arrays.asList("zip", "rar", "7z", "tar", "gz", "bz2", "xz")));
        categoryRules.put("Code", new HashSet<>(Arrays.asList("java", "js", "ts", "py", "cpp", "c", "cs", "html", "css", "json", "xml", "sql", "sh")));
        categoryRules.put("Executables", new HashSet<>(Arrays.asList("exe", "msi", "app", "dmg", "deb", "sh", "bat")));
    }

    public String classify(String extension) {
        if (extension == null || extension.trim().isEmpty()) {
            return "Others";
        }
        String cleanExt = extension.toLowerCase().replace(".", "");
        for (Map.Entry<String, Set<String>> entry : categoryRules.entrySet()) {
            if (entry.getValue().contains(cleanExt)) {
                return entry.getKey();
            }
        }
        return "Others";
    }

    public void addRule(String category, String extension) {
        categoryRules.computeIfAbsent(category, k -> new HashSet<>()).add(extension.toLowerCase());
    }

    public Map<String, Set<String>> getCategoryRules() {
        return Collections.unmodifiableMap(categoryRules);
    }
}
