import model.FileItem;
import service.BatchRenamer;
import service.CategoryClassifier;
import service.DuplicateDetector;
import service.PatternSearchEngine;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Main application entry point for the Smart File Organizer (Java Console Edition).
 * Demonstrates Object-Oriented principles, modular design, and service interactions.
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("==================================================");
        System.out.println("   SMART FILE ORGANIZER - JAVA OOP APPLICATION   ");
        System.out.println("==================================================\n");

        // 1. Initialize Services
        CategoryClassifier classifier = new CategoryClassifier();
        DuplicateDetector duplicateDetector = new DuplicateDetector();
        BatchRenamer batchRenamer = new BatchRenamer();
        PatternSearchEngine searchEngine = new PatternSearchEngine();

        // 2. Create sample files (simulating a target directory scan)
        List<FileItem> scannedFiles = new ArrayList<>();
        scannedFiles.add(new FileItem("annual_report_2025.pdf", "/Downloads/annual_report_2025.pdf", "pdf", 2_450_000, classifier.classify("pdf"), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", LocalDateTime.now(), false));
        scannedFiles.add(new FileItem("vacation_photo.jpg", "/Downloads/vacation_photo.jpg", "jpg", 4_100_000, classifier.classify("jpg"), "fa82b54298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b889", LocalDateTime.now(), false));
        scannedFiles.add(new FileItem("vacation_photo (copy).jpg", "/Downloads/vacation_photo (copy).jpg", "jpg", 4_100_000, classifier.classify("jpg"), "fa82b54298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b889", LocalDateTime.now(), false));
        scannedFiles.add(new FileItem("script_backup.py", "/Downloads/script_backup.py", "py", 14_500, classifier.classify("py"), "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918", LocalDateTime.now(), false));
        scannedFiles.add(new FileItem("invoice_001.pdf", "/Downloads/invoice_001.pdf", "pdf", 512_000, classifier.classify("pdf"), "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff", LocalDateTime.now(), false));

        // 3. Display Classification Results
        System.out.println("--- 1. FILE CLASSIFICATION ---");
        for (FileItem file : scannedFiles) {
            System.out.printf("File: %-30s | Category: %-12s | Size: %s\n", file.getName(), file.getCategory(), file.getFormattedSize());
        }

        // 4. Duplicate Detection
        System.out.println("\n--- 2. DUPLICATE FILE IDENTIFICATION ---");
        Map<String, List<FileItem>> duplicates = duplicateDetector.findDuplicates(scannedFiles);
        System.out.printf("Found %d group(s) of duplicate files.\n", duplicates.size());
        for (Map.Entry<String, List<FileItem>> entry : duplicates.entrySet()) {
            System.out.println(" Hash: " + entry.getKey());
            for (FileItem dup : entry.getValue()) {
                System.out.println("   -> " + dup.getPath());
            }
        }
        long savedBytes = duplicateDetector.calculateRecoverableSpace(duplicates);
        System.out.printf(" Potential Space Savings: %.2f MB\n", savedBytes / (1024.0 * 1024.0));

        // 5. Batch Renaming
        System.out.println("\n--- 3. BATCH RENAMING PREVIEW ---");
        BatchRenamer.RenameRule rule = new BatchRenamer.RenameRule();
        rule.prefix = "PROJECT_";
        rule.enableSequential = true;
        rule.sequencePattern = "_{n}";

        List<BatchRenamer.RenameResult> renamedResults = batchRenamer.previewRename(scannedFiles, rule);
        for (BatchRenamer.RenameResult res : renamedResults) {
            System.out.printf(" Original: %-30s -> New: %s\n", res.originalFile.getName(), res.newName);
        }

        // 6. Pattern Search
        System.out.println("\n--- 4. PATTERN SEARCH (*.pdf) ---");
        PatternSearchEngine.SearchQuery query = new PatternSearchEngine.SearchQuery();
        query.pattern = "*.pdf";
        List<FileItem> searchResults = searchEngine.search(scannedFiles, query);
        for (FileItem match : searchResults) {
            System.out.println(" Found Match: " + match.getName() + " (" + match.getFormattedSize() + ")");
        }

        System.out.println("\n==================================================");
        System.out.println("   ORGANIZATION TASK COMPLETED SUCCESSFULLY       ");
        System.out.println("==================================================");
    }
}
