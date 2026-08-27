package com.organizer.service;

import com.organizer.model.FileCategory;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

@Service
public class CategoryClassifier {

    private static final Set<String> DOC_EXTS = new HashSet<>(Arrays.asList("pdf", "doc", "docx", "txt", "rtf", "odt", "xls", "xlsx", "ppt", "pptx", "csv", "md"));
    private static final Set<String> IMG_EXTS = new HashSet<>(Arrays.asList("jpg", "jpeg", "png", "gif", "bmp", "svg", "webp", "tiff", "ico", "heic", "raw"));
    private static final Set<String> VID_EXTS = new HashSet<>(Arrays.asList("mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "mpg", "mpeg"));
    private static final Set<String> AUD_EXTS = new HashSet<>(Arrays.asList("mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "mid"));
    private static final Set<String> ARC_EXTS = new HashSet<>(Arrays.asList("zip", "tar", "gz", "7z", "rar", "bz2", "xz", "iso", "tgz"));
    private static final Set<String> CODE_EXTS = new HashSet<>(Arrays.asList("java", "js", "jsx", "ts", "tsx", "py", "cpp", "c", "h", "cs", "html", "css", "json", "xml", "yaml", "yml", "sql", "sh", "rb", "go", "rs", "php", "kt", "swift"));
    private static final Set<String> EXEC_EXTS = new HashSet<>(Arrays.asList("exe", "dmg", "pkg", "deb", "rpm", "app", "msi", "bat", "cmd", "bin"));

    public FileCategory classify(String extension) {
        if (extension == null || extension.trim().isEmpty()) {
            return FileCategory.OTHER;
        }

        String ext = extension.trim().toLowerCase(Locale.ROOT);
        if (DOC_EXTS.contains(ext)) return FileCategory.DOCUMENTS;
        if (IMG_EXTS.contains(ext)) return FileCategory.IMAGES;
        if (VID_EXTS.contains(ext)) return FileCategory.VIDEOS;
        if (AUD_EXTS.contains(ext)) return FileCategory.AUDIO;
        if (ARC_EXTS.contains(ext)) return FileCategory.ARCHIVES;
        if (CODE_EXTS.contains(ext)) return FileCategory.CODE;
        if (EXEC_EXTS.contains(ext)) return FileCategory.EXECUTABLES;

        return FileCategory.OTHER;
    }
}
