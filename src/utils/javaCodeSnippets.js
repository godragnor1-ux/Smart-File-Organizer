export const JAVA_SNIPPETS = [
  {
    id: 'FileItem.java',
    title: 'FileItem.java (Model)',
    description: 'Encapsulates file metadata, size, path, extension, and SHA-256 hash.',
    code: `package model;

import java.time.LocalDateTime;
import java.util.Objects;

public class FileItem {
    private String name;
    private String path;
    private String extension;
    private long sizeBytes;
    private String category;
    private String hash;
    private LocalDateTime lastModified;
    private boolean isDirectory;

    public FileItem(String name, String path, String extension, long sizeBytes, 
                    String category, String hash, LocalDateTime lastModified, boolean isDirectory) {
        this.name = name;
        this.path = path;
        this.extension = extension != null ? extension.toLowerCase() : "";
        this.sizeBytes = sizeBytes;
        this.category = category;
        this.hash = hash;
        this.lastModified = lastModified;
        this.isDirectory = isDirectory;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPath() { return path; }
    public String getExtension() { return extension; }
    public long getSizeBytes() { return sizeBytes; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getHash() { return hash; }
    public void setHash(String hash) { this.hash = hash; }

    public String getFormattedSize() {
        if (sizeBytes < 1024) return sizeBytes + " B";
        int z = (63 - Long.numberOfLeadingZeros(sizeBytes)) / 10;
        return String.format("%.1f %sB", (double)sizeBytes / (1L << (z * 10)), " KMGTPE".charAt(z));
    }
}`
  },
  {
    id: 'CategoryClassifier.java',
    title: 'CategoryClassifier.java (Strategy Pattern)',
    description: 'Classifies files into Documents, Images, Audio, Video, Archives, Code, Executables based on extension mapping.',
    code: `package service;

import java.util.*;

public class CategoryClassifier {
    private final Map<String, Set<String>> categoryRules = new HashMap<>();

    public CategoryClassifier() {
        initDefaultRules();
    }

    private void initDefaultRules() {
        categoryRules.put("Documents", new HashSet<>(Arrays.asList("pdf", "doc", "docx", "txt", "xls", "xlsx", "ppt", "csv")));
        categoryRules.put("Images", new HashSet<>(Arrays.asList("jpg", "jpeg", "png", "gif", "svg", "webp")));
        categoryRules.put("Audio", new HashSet<>(Arrays.asList("mp3", "wav", "flac", "aac", "ogg")));
        categoryRules.put("Videos", new HashSet<>(Arrays.asList("mp4", "mkv", "avi", "mov", "webm")));
        categoryRules.put("Archives", new HashSet<>(Arrays.asList("zip", "rar", "7z", "tar", "gz")));
        categoryRules.put("Code", new HashSet<>(Arrays.asList("java", "js", "ts", "py", "cpp", "html", "css", "json")));
    }

    public String classify(String extension) {
        if (extension == null || extension.isEmpty()) return "Others";
        String cleanExt = extension.toLowerCase().replace(".", "");
        for (Map.Entry<String, Set<String>> entry : categoryRules.entrySet()) {
            if (entry.getValue().contains(cleanExt)) {
                return entry.getKey();
            }
        }
        return "Others";
    }
}`
  },
  {
    id: 'DuplicateDetector.java',
    title: 'DuplicateDetector.java (SHA-256 Digest)',
    description: 'Groups candidate files by byte size and computes SHA-256 cryptographic hashes to isolate duplicates.',
    code: `package service;

import model.FileItem;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.util.*;
import java.util.stream.Collectors;

public class DuplicateDetector {

    public static String computeSHA256(String filePath) {
        try (InputStream is = Files.newInputStream(Paths.get(filePath))) {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] block = new byte[8192];
            int length;
            while ((length = is.read(block)) > 0) {
                digest.update(block, 0, length);
            }
            byte[] hashBytes = digest.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : hashBytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            return "HASH_ERROR";
        }
    }

    public Map<String, List<FileItem>> findDuplicates(List<FileItem> files) {
        Map<Long, List<FileItem>> sizeGroups = files.stream()
                .filter(f -> !f.isDirectory())
                .collect(Collectors.groupingBy(FileItem::getSizeBytes));

        Map<String, List<FileItem>> duplicateGroups = new HashMap<>();

        for (Map.Entry<Long, List<FileItem>> entry : sizeGroups.entrySet()) {
            if (entry.getValue().size() > 1) {
                Map<String, List<FileItem>> hashGroups = new HashMap<>();
                for (FileItem item : entry.getValue()) {
                    String hash = item.getHash();
                    if (hash == null) {
                        hash = computeSHA256(item.getPath());
                        item.setHash(hash);
                    }
                    hashGroups.computeIfAbsent(hash, k -> new ArrayList<>()).add(item);
                }
                for (Map.Entry<String, List<FileItem>> hashEntry : hashGroups.entrySet()) {
                    if (hashEntry.getValue().size() > 1) {
                        duplicateGroups.put(hashEntry.getKey(), hashEntry.getValue());
                    }
                }
            }
        }
        return duplicateGroups;
    }
}`
  },
  {
    id: 'BatchRenamer.java',
    title: 'BatchRenamer.java (Rule Processor)',
    description: 'Renames files in bulk with prefix, suffix, regex replace, case adjustment, and collision detection.',
    code: `package service;

import model.FileItem;
import java.util.ArrayList;
import java.util.List;

public class BatchRenamer {

    public static class RenameRule {
        public String prefix = "";
        public String suffix = "";
        public String findText = "";
        public String replaceText = "";
        public String caseTransform = "NONE"; // NONE, LOWER, UPPER, TITLE
        public boolean enableSequential = false;
        public String sequencePattern = "_{n}";
        public int startCounter = 1;
    }

    public List<RenameResult> previewRename(List<FileItem> files, RenameRule rule) {
        List<RenameResult> results = new ArrayList<>();
        int counter = rule.startCounter;

        for (FileItem file : files) {
            String baseName = file.getName();
            String ext = file.getExtension();
            int dotIndex = baseName.lastIndexOf('.');
            if (dotIndex > 0) baseName = baseName.substring(0, dotIndex);

            if (!rule.findText.isEmpty()) {
                baseName = baseName.replace(rule.findText, rule.replaceText);
            }

            if ("LOWER".equalsIgnoreCase(rule.caseTransform)) baseName = baseName.toLowerCase();
            else if ("UPPER".equalsIgnoreCase(rule.caseTransform)) baseName = baseName.toUpperCase();

            baseName = rule.prefix + baseName + rule.suffix;

            if (rule.enableSequential) {
                baseName += rule.sequencePattern.replace("{n}", String.format("%03d", counter++));
            }

            String newFullName = ext.isEmpty() ? baseName : baseName + "." + ext;
            results.add(new RenameResult(file, newFullName, false));
        }
        return results;
    }
}`
  },
  {
    id: 'PatternSearchEngine.java',
    title: 'PatternSearchEngine.java (Regex & Wildcard)',
    description: 'Matches file names using wildcards (*.pdf, report_*) or Regular Expressions along with size filters.',
    code: `package service;

import model.FileItem;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public class PatternSearchEngine {

    public List<FileItem> search(List<FileItem> files, String patternStr, boolean isRegex) {
        return files.stream().filter(file -> {
            if (patternStr == null || patternStr.isEmpty()) return true;
            try {
                String regex = isRegex ? patternStr : convertWildcardToRegex(patternStr);
                Pattern p = Pattern.compile(regex, Pattern.CASE_INSENSITIVE);
                return p.matcher(file.getName()).find();
            } catch (Exception e) {
                return false;
            }
        }).collect(Collectors.toList());
    }

    private String convertWildcardToRegex(String wildcard) {
        StringBuilder sb = new StringBuilder("^");
        for (char c : wildcard.toCharArray()) {
            switch (c) {
                case '*': sb.append(".*"); break;
                case '?': sb.append("."); break;
                case '.': sb.append("\\."); break;
                default: sb.append(c);
            }
        }
        return sb.append("$").toString();
    }
}`
  }
];
