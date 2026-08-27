package com.organizer.dto;

import java.util.List;

public class OrganizeRequest {
    private String targetDirectory;
    private List<String> filePaths;
    private boolean createCategoryFolders = true;
    private boolean dryRun = true;

    public OrganizeRequest() {}

    public String getTargetDirectory() { return targetDirectory; }
    public void setTargetDirectory(String targetDirectory) { this.targetDirectory = targetDirectory; }

    public List<String> getFilePaths() { return filePaths; }
    public void setFilePaths(List<String> filePaths) { this.filePaths = filePaths; }

    public boolean isCreateCategoryFolders() { return createCategoryFolders; }
    public void setCreateCategoryFolders(boolean createCategoryFolders) { this.createCategoryFolders = createCategoryFolders; }

    public boolean isDryRun() { return dryRun; }
    public void setDryRun(boolean dryRun) { this.dryRun = dryRun; }
}
