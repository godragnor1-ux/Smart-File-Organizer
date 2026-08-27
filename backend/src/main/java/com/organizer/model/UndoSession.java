package com.organizer.model;

import java.time.LocalDateTime;
import java.util.Map;

public class UndoSession {
    private String batchId;
    private LocalDateTime timestamp;
    private Map<String, String> renamedMap; // Key: newPath, Value: originalPath

    public UndoSession() {}

    public UndoSession(String batchId, LocalDateTime timestamp, Map<String, String> renamedMap) {
        this.batchId = batchId;
        this.timestamp = timestamp;
        this.renamedMap = renamedMap;
    }

    public String getBatchId() { return batchId; }
    public void setBatchId(String batchId) { this.batchId = batchId; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public Map<String, String> getRenamedMap() { return renamedMap; }
    public void setRenamedMap(Map<String, String> renamedMap) { this.renamedMap = renamedMap; }
}
