package model;

import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Represents a File object with system metadata and hash information.
 * Demonstrates Encapsulation and Data Transfer Object pattern in Java.
 */
public class FileItem {
    private String name;
    private String path;
    private String extension;
    private long sizeBytes;
    private String category;
    private String hash;
    private LocalDateTime lastModified;
    private boolean isDirectory;

    public FileItem(String name, String path, String extension, long sizeBytes, String category, String hash, LocalDateTime lastModified, boolean isDirectory) {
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
    public void setPath(String path) { this.path = path; }

    public String getExtension() { return extension; }
    public void setExtension(String extension) { this.extension = extension; }

    public long getSizeBytes() { return sizeBytes; }
    public void setSizeBytes(long sizeBytes) { this.sizeBytes = sizeBytes; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getHash() { return hash; }
    public void setHash(String hash) { this.hash = hash; }

    public LocalDateTime getLastModified() { return lastModified; }
    public boolean isDirectory() { return isDirectory; }

    public String getFormattedSize() {
        if (sizeBytes < 1024) return sizeBytes + " B";
        int z = (63 - Long.numberOfLeadingZeros(sizeBytes)) / 10;
        return String.format("%.1f %sB", (double)sizeBytes / (1L << (z * 10)), " KMGTPE".charAt(z));
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        FileItem fileItem = (FileItem) o;
        return Objects.equals(path, fileItem.path);
    }

    @Override
    public int hashCode() {
        return Objects.hash(path);
    }

    @Override
    public String toString() {
        return String.format("FileItem{name='%s', category='%s', size=%s, hash='%s'}", 
            name, category, getFormattedSize(), hash != null ? hash.substring(0, Math.min(8, hash.length())) : "N/A");
    }
}
