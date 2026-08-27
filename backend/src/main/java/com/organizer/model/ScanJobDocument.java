package com.organizer.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "scan_jobs")
public class ScanJobDocument {

    @Id
    private String id;
    private String targetPath;
    private String status; // RUNNING, COMPLETED, FAILED
    private int totalFilesScanned;
    private long totalBytesScanned;
    private long durationMs;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    private String errorMessage;

    public ScanJobDocument() {}

    public ScanJobDocument(String id, String targetPath, String status, int totalFilesScanned, long totalBytesScanned,
                           long durationMs, LocalDateTime startedAt, LocalDateTime completedAt, String errorMessage) {
        this.id = id;
        this.targetPath = targetPath;
        this.status = status;
        this.totalFilesScanned = totalFilesScanned;
        this.totalBytesScanned = totalBytesScanned;
        this.durationMs = durationMs;
        this.startedAt = startedAt;
        this.completedAt = completedAt;
        this.errorMessage = errorMessage;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTargetPath() { return targetPath; }
    public void setTargetPath(String targetPath) { this.targetPath = targetPath; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getTotalFilesScanned() { return totalFilesScanned; }
    public void setTotalFilesScanned(int totalFilesScanned) { this.totalFilesScanned = totalFilesScanned; }

    public long getTotalBytesScanned() { return totalBytesScanned; }
    public void setTotalBytesScanned(long totalBytesScanned) { this.totalBytesScanned = totalBytesScanned; }

    public long getDurationMs() { return durationMs; }
    public void setDurationMs(long durationMs) { this.durationMs = durationMs; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public static class Builder {
        private String id;
        private String targetPath;
        private String status;
        private int totalFilesScanned;
        private long totalBytesScanned;
        private long durationMs;
        private LocalDateTime startedAt;
        private LocalDateTime completedAt;
        private String errorMessage;

        public Builder id(String id) { this.id = id; return this; }
        public Builder targetPath(String targetPath) { this.targetPath = targetPath; return this; }
        public Builder status(String status) { this.status = status; return this; }
        public Builder totalFilesScanned(int totalFilesScanned) { this.totalFilesScanned = totalFilesScanned; return this; }
        public Builder totalBytesScanned(long totalBytesScanned) { this.totalBytesScanned = totalBytesScanned; return this; }
        public Builder durationMs(long durationMs) { this.durationMs = durationMs; return this; }
        public Builder startedAt(LocalDateTime startedAt) { this.startedAt = startedAt; return this; }
        public Builder completedAt(LocalDateTime completedAt) { this.completedAt = completedAt; return this; }
        public Builder errorMessage(String errorMessage) { this.errorMessage = errorMessage; return this; }

        public ScanJobDocument build() {
            return new ScanJobDocument(id, targetPath, status, totalFilesScanned, totalBytesScanned, durationMs, startedAt, completedAt, errorMessage);
        }
    }
}
