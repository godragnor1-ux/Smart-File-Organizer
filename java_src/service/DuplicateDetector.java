package service;

import model.FileItem;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Identifies duplicate files using SHA-256 cryptographic hashes and file size grouping.
 */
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
            return "HASH_ERROR_" + filePath.hashCode();
        }
    }

    public Map<String, List<FileItem>> findDuplicates(List<FileItem> files) {
        // Step 1: Filter out directories and group by size
        Map<Long, List<FileItem>> sizeGroups = files.stream()
                .filter(f -> !f.isDirectory())
                .collect(Collectors.groupingBy(FileItem::getSizeBytes));

        Map<String, List<FileItem>> duplicateGroups = new HashMap<>();

        // Step 2: For candidates with matching sizes, compare SHA-256 hash
        for (Map.Entry<Long, List<FileItem>> entry : sizeGroups.entrySet()) {
            if (entry.getValue().size() > 1) {
                Map<String, List<FileItem>> hashGroups = new HashMap<>();
                for (FileItem item : entry.getValue()) {
                    String hash = item.getHash();
                    if (hash == null || hash.isEmpty()) {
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

    public long calculateRecoverableSpace(Map<String, List<FileItem>> duplicateGroups) {
        long totalWasted = 0;
        for (List<FileItem> group : duplicateGroups.values()) {
            if (group.size() > 1) {
                long itemSize = group.get(0).getSizeBytes();
                totalWasted += itemSize * (group.size() - 1);
            }
        }
        return totalWasted;
    }
}
