package service;

import model.FileItem;

import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Executes pattern-based searches on file collections.
 * Supports wildcards, regex patterns, file size bounds, and extension filtering.
 */
public class PatternSearchEngine {

    public static class SearchQuery {
        public String pattern = "";
        public boolean isRegex = false;
        public String extensionFilter = "";
        public long minSizeBytes = 0;
        public long maxSizeBytes = Long.MAX_VALUE;
        public String categoryFilter = "";
    }

    public List<FileItem> search(List<FileItem> files, SearchQuery query) {
        return files.stream().filter(file -> {
            // Extension filter
            if (!query.extensionFilter.isEmpty() && !file.getExtension().equalsIgnoreCase(query.extensionFilter)) {
                return false;
            }

            // Category filter
            if (!query.categoryFilter.isEmpty() && !file.getCategory().equalsIgnoreCase(query.categoryFilter)) {
                return false;
            }

            // Size range filter
            if (file.getSizeBytes() < query.minSizeBytes || file.getSizeBytes() > query.maxSizeBytes) {
                return false;
            }

            // Pattern / Regex match
            if (!query.pattern.isEmpty()) {
                if (query.isRegex) {
                    try {
                        Pattern p = Pattern.compile(query.pattern, Pattern.CASE_INSENSITIVE);
                        return p.matcher(file.getName()).find();
                    } catch (Exception e) {
                        return false;
                    }
                } else {
                    String wildcardRegex = convertWildcardToRegex(query.pattern);
                    Pattern p = Pattern.compile(wildcardRegex, Pattern.CASE_INSENSITIVE);
                    return p.matcher(file.getName()).find();
                }
            }

            return true;
        }).collect(Collectors.toList());
    }

    private String convertWildcardToRegex(String wildcard) {
        StringBuilder sb = new StringBuilder("^");
        for (int i = 0; i < wildcard.length(); i++) {
            char c = wildcard.charAt(i);
            switch (c) {
                case '*':
                    sb.append(".*");
                    break;
                case '?':
                    sb.append(".");
                    break;
                case '.':
                case '\\':
                case '[':
                case ']':
                case '(':
                case ')':
                case '+':
                case '^':
                case '$':
                case '|':
                case '{':
                case '}':
                    sb.append("\\").append(c);
                    break;
                default:
                    sb.append(c);
            }
        }
        sb.append("$");
        return sb.toString();
    }
}
