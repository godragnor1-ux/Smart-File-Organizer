package com.organizer.model;

import java.util.List;

public class DuplicateGroup {
    private String sha256Hash;
    private long fileSize;
    private String formattedFileSize;
    private int fileCount;
    private long recoverableBytes;
    private String formattedRecoverableSpace;
    private List<FileItemDocument> files;

    public DuplicateGroup() {}

    public DuplicateGroup(String sha256Hash, long fileSize, String formattedFileSize, int fileCount,
                          long recoverableBytes, String formattedRecoverableSpace, List<FileItemDocument> files) {
        this.sha256Hash = sha256Hash;
        this.fileSize = fileSize;
        this.formattedFileSize = formattedFileSize;
        this.fileCount = fileCount;
        this.recoverableBytes = recoverableBytes;
        this.formattedRecoverableSpace = formattedRecoverableSpace;
        this.files = files;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getSha256Hash() { return sha256Hash; }
    public void setSha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; }

    public long getFileSize() { return fileSize; }
    public void setFileSize(long fileSize) { this.fileSize = fileSize; }

    public String getFormattedFileSize() { return formattedFileSize; }
    public void setFormattedFileSize(String formattedFileSize) { this.formattedFileSize = formattedFileSize; }

    public int getFileCount() { return fileCount; }
    public void setFileCount(int fileCount) { this.fileCount = fileCount; }

    public long getRecoverableBytes() { return recoverableBytes; }
    public void setRecoverableBytes(long recoverableBytes) { this.recoverableBytes = recoverableBytes; }

    public String getFormattedRecoverableSpace() { return formattedRecoverableSpace; }
    public void setFormattedRecoverableSpace(String formattedRecoverableSpace) { this.formattedRecoverableSpace = formattedRecoverableSpace; }

    public List<FileItemDocument> getFiles() { return files; }
    public void setFiles(List<FileItemDocument> files) { this.files = files; }

    public static class Builder {
        private String sha256Hash;
        private long fileSize;
        private String formattedFileSize;
        private int fileCount;
        private long recoverableBytes;
        private String formattedRecoverableSpace;
        private List<FileItemDocument> files;

        public Builder sha256Hash(String sha256Hash) { this.sha256Hash = sha256Hash; return this; }
        public Builder fileSize(long fileSize) { this.fileSize = fileSize; return this; }
        public Builder formattedFileSize(String formattedFileSize) { this.formattedFileSize = formattedFileSize; return this; }
        public Builder fileCount(int fileCount) { this.fileCount = fileCount; return this; }
        public Builder recoverableBytes(long recoverableBytes) { this.recoverableBytes = recoverableBytes; return this; }
        public Builder formattedRecoverableSpace(String formattedRecoverableSpace) { this.formattedRecoverableSpace = formattedRecoverableSpace; return this; }
        public Builder files(List<FileItemDocument> files) { this.files = files; return this; }

        public DuplicateGroup build() {
            return new DuplicateGroup(sha256Hash, fileSize, formattedFileSize, fileCount, recoverableBytes, formattedRecoverableSpace, files);
        }
    }
}
