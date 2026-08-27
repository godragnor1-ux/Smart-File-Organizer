package com.organizer.dto;

public class RenamePreviewResult {
    private String originalPath;
    private String originalName;
    private String newName;
    private String newPath;
    private boolean hasConflict;
    private String statusMessage;

    public RenamePreviewResult() {}

    public RenamePreviewResult(String originalPath, String originalName, String newName, String newPath, boolean hasConflict, String statusMessage) {
        this.originalPath = originalPath;
        this.originalName = originalName;
        this.newName = newName;
        this.newPath = newPath;
        this.hasConflict = hasConflict;
        this.statusMessage = statusMessage;
    }

    public static Builder builder() {
        return new Builder();
    }

    public String getOriginalPath() { return originalPath; }
    public void setOriginalPath(String originalPath) { this.originalPath = originalPath; }

    public String getOriginalName() { return originalName; }
    public void setOriginalName(String originalName) { this.originalName = originalName; }

    public String getNewName() { return newName; }
    public void setNewName(String newName) { this.newName = newName; }

    public String getNewPath() { return newPath; }
    public void setNewPath(String newPath) { this.newPath = newPath; }

    public boolean isHasConflict() { return hasConflict; }
    public void setHasConflict(boolean hasConflict) { this.hasConflict = hasConflict; }

    public String getStatusMessage() { return statusMessage; }
    public void setStatusMessage(String statusMessage) { this.statusMessage = statusMessage; }

    public static class Builder {
        private String originalPath;
        private String originalName;
        private String newName;
        private String newPath;
        private boolean hasConflict;
        private String statusMessage;

        public Builder originalPath(String originalPath) { this.originalPath = originalPath; return this; }
        public Builder originalName(String originalName) { this.originalName = originalName; return this; }
        public Builder newName(String newName) { this.newName = newName; return this; }
        public Builder newPath(String newPath) { this.newPath = newPath; return this; }
        public Builder hasConflict(boolean hasConflict) { this.hasConflict = hasConflict; return this; }
        public Builder statusMessage(String statusMessage) { this.statusMessage = statusMessage; return this; }

        public RenamePreviewResult build() {
            return new RenamePreviewResult(originalPath, originalName, newName, newPath, hasConflict, statusMessage);
        }
    }
}
