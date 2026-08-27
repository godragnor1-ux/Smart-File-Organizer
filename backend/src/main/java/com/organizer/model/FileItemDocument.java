package com.organizer.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "files")
public class FileItemDocument {

    @Id
    private String id;
    private String name;

    @Indexed(unique = true)
    private String path;

    private String extension;
    private long size;
    private String formattedSize;
    private FileCategory category;
    private String mimeType;

    @Indexed
    private String sha256Hash;

    private LocalDateTime lastModified;
    private LocalDateTime scannedAt;

    @Indexed
    private String scanJobId;

    public FileItemDocument() {}

    public FileItemDocument(String id, String name, String path, String extension, long size, String formattedSize,
                            FileCategory category, String mimeType, String sha256Hash, LocalDateTime lastModified,
                            LocalDateTime scannedAt, String scanJobId) {
        this.id = id;
        this.name = name;
        this.path = path;
        this.extension = extension;
        this.size = size;
        this.formattedSize = formattedSize;
        this.category = category;
        this.mimeType = mimeType;
        this.sha256Hash = sha256Hash;
        this.lastModified = lastModified;
        this.scannedAt = scannedAt;
        this.scanJobId = scanJobId;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }

    public String getExtension() { return extension; }
    public void setExtension(String extension) { this.extension = extension; }

    public long getSize() { return size; }
    public void setSize(long size) { this.size = size; }

    public String getFormattedSize() { return formattedSize; }
    public void setFormattedSize(String formattedSize) { this.formattedSize = formattedSize; }

    public FileCategory getCategory() { return category; }
    public void setCategory(FileCategory category) { this.category = category; }

    public String getMimeType() { return mimeType; }
    public void setMimeType(String mimeType) { this.mimeType = mimeType; }

    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }

    public LocalDateTime getLastModified() { return lastModified; }
    public void setLastModified(LocalDateTime lastModified) { this.lastModified = lastModified; }

    public LocalDateTime getScannedAt() { return scannedAt; }
    public void setScannedAt(LocalDateTime scannedAt) { this.scannedAt = scannedAt; }

    public String getScanJobId() { return scanJobId; }
    public void setScanJobId(String scanJobId) { this.scanJobId = scanJobId; }

    public static String calculateFormattedSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        char pre = "KMGTPE".charAt(exp - 1);
        return String.format("%.2f %cB", bytes / Math.pow(1024, exp), pre);
    }

    public static class Builder {
        private String id;
        private String name;
        private String path;
        private String extension;
        private long size;
        private String formattedSize;
        private FileCategory category;
        private String mimeType;
        private String sha256Hash;
        private LocalDateTime lastModified;
        private LocalDateTime scannedAt;
        private String scanJobId;

        public Builder id(String id) { this.id = id; return this; }
        public Builder name(String name) { this.name = name; return this; }
        public Builder path(String path) { this.path = path; return this; }
        public Builder extension(String extension) { this.extension = extension; return this; }
        public Builder size(long size) { this.size = size; return this; }
        public Builder formattedSize(String formattedSize) { this.formattedSize = formattedSize; return this; }
        public Builder category(FileCategory category) { this.category = category; return this; }
        public Builder mimeType(String mimeType) { this.mimeType = mimeType; return this; }
        public Builder sha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; return this; }
        public Builder lastModified(LocalDateTime lastModified) { this.lastModified = lastModified; return this; }
        public Builder scannedAt(LocalDateTime scannedAt) { this.scannedAt = scannedAt; return this; }
        public Builder scanJobId(String scanJobId) { this.scanJobId = scanJobId; return this; }

        public FileItemDocument build() {
            return new FileItemDocument(id, name, path, extension, size, formattedSize, category, mimeType, sha256Hash, lastModified, scannedAt, scanJobId);
        }
    }
}
