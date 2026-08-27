package service;

import model.FileItem;

import java.util.ArrayList;
import java.util.List;

/**
 * Handles batch renaming of files based on custom pattern rules.
 */
public class BatchRenamer {

    public static class RenameRule {
        public String prefix = "";
        public String suffix = "";
        public String findText = "";
        public String replaceText = "";
        public String caseTransform = "NONE"; // NONE, LOWER, UPPER, TITLE
        public boolean enableSequential = false;
        public String sequencePattern = "_{n}"; // e.g. _{n} -> _1, _2
        public int startCounter = 1;
    }

    public static class RenameResult {
        public FileItem originalFile;
        public String newName;
        public boolean hasCollision;

        public RenameResult(FileItem originalFile, String newName, boolean hasCollision) {
            this.originalFile = originalFile;
            this.newName = newName;
            this.hasCollision = hasCollision;
        }
    }

    public List<RenameResult> previewRename(List<FileItem> files, RenameRule rule) {
        List<RenameResult> results = new ArrayList<>();
        int counter = rule.startCounter;

        for (FileItem file : files) {
            if (file.isDirectory()) continue;

            String baseName = file.getName();
            String ext = file.getExtension();
            int dotIndex = baseName.lastIndexOf('.');
            if (dotIndex > 0) {
                baseName = baseName.substring(0, dotIndex);
            }

            // Apply Find & Replace
            if (!rule.findText.isEmpty()) {
                baseName = baseName.replace(rule.findText, rule.replaceText);
            }

            // Apply Case Transform
            switch (rule.caseTransform.toUpperCase()) {
                case "LOWER":
                    baseName = baseName.toLowerCase();
                    break;
                case "UPPER":
                    baseName = baseName.toUpperCase();
                    break;
                case "TITLE":
                    baseName = toTitleCase(baseName);
                    break;
            }

            // Apply Prefix & Suffix
            baseName = rule.prefix + baseName + rule.suffix;

            // Apply Sequential Numbering
            if (rule.enableSequential) {
                String seq = rule.sequencePattern.replace("{n}", String.format("%03d", counter));
                baseName += seq;
                counter++;
            }

            String newFullName = ext.isEmpty() ? baseName : baseName + "." + ext;
            results.add(new RenameResult(file, newFullName, false));
        }

        // Collision check
        for (int i = 0; i < results.size(); i++) {
            for (int j = i + 1; j < results.size(); j++) {
                if (results.get(i).newName.equalsIgnoreCase(results.get(j).newName)) {
                    results.get(i).hasCollision = true;
                    results.get(j).hasCollision = true;
                }
            }
        }

        return results;
    }

    private String toTitleCase(String text) {
        if (text == null || text.isEmpty()) return text;
        StringBuilder sb = new StringBuilder();
        boolean capitalize = true;
        for (char c : text.toCharArray()) {
            if (Character.isWhitespace(c) || c == '_' || c == '-') {
                capitalize = true;
                sb.append(c);
            } else if (capitalize) {
                sb.append(Character.toUpperCase(c));
                capitalize = false;
            } else {
                sb.append(Character.toLowerCase(c));
            }
        }
        return sb.toString();
    }
}
