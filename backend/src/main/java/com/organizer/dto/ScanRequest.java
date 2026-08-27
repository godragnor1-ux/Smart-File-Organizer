package com.organizer.dto;

public class ScanRequest {
    private String targetPath;
    private boolean computeHashes = true;
    private int maxDepth = 10;

    public ScanRequest() {}

    public String getTargetPath() { return targetPath; }
    public void setTargetPath(String targetPath) { this.targetPath = targetPath; }

    public boolean isComputeHashes() { return computeHashes; }
    public void setComputeHashes(boolean computeHashes) { this.computeHashes = computeHashes; }

    public int getMaxDepth() { return maxDepth; }
    public void setMaxDepth(int maxDepth) { this.maxDepth = maxDepth; }
}
