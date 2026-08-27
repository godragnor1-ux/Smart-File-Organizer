package com.organizer.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "audit_logs")
public class AuditLogDocument {

    @Id
    private String id;
    private String actionType;
    private String originalPath;
    private String targetPath;
    private String status;
    private String details;
    private LocalDateTime timestamp;

    public AuditLogDocument() {}

    public AuditLogDocument(String id, String actionType, String originalPath, String targetPath, String status, String details, LocalDateTime timestamp) {
        this.id = id;
        this.actionType = actionType;
        this.originalPath = originalPath;
        this.targetPath = targetPath;
        this.status = status;
        this.details = details;
        this.timestamp = timestamp;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getActionType() { return actionType; }
    public void setActionType(String actionType) { this.actionType = actionType; }

    public String getOriginalPath() { return originalPath; }
    public void setOriginalPath(String originalPath) { this.originalPath = originalPath; }

    public String getTargetPath() { return targetPath; }
    public void setTargetPath(String targetPath) { this.targetPath = targetPath; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public static class Builder {
        private String id;
        private String actionType;
        private String originalPath;
        private String targetPath;
        private String status;
        private String details;
        private LocalDateTime timestamp;

        public Builder id(String id) { this.id = id; return this; }
        public Builder actionType(String actionType) { this.actionType = actionType; return this; }
        public Builder originalPath(String originalPath) { this.originalPath = originalPath; return this; }
        public Builder targetPath(String targetPath) { this.targetPath = targetPath; return this; }
        public Builder status(String status) { this.status = status; return this; }
        public Builder details(String details) { this.details = details; return this; }
        public Builder timestamp(LocalDateTime timestamp) { this.timestamp = timestamp; return this; }

        public AuditLogDocument build() {
            return new AuditLogDocument(id, actionType, originalPath, targetPath, status, details, timestamp);
        }
    }
}
