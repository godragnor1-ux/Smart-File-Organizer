package com.organizer.dto;

import java.util.List;

public class BatchRenameRequest {
    private List<String> filePaths;
    private String prefix;
    private String suffix;
    private String findText;
    private String replaceText;
    private boolean enableRegex;
    private boolean enableSequential;
    private String sequencePattern = "_{n}";
    private int startSequence = 1;
    private boolean dryRun = true;

    public BatchRenameRequest() {}

    public List<String> getFilePaths() { return filePaths; }
    public void setFilePaths(List<String> filePaths) { this.filePaths = filePaths; }

    public String getPrefix() { return prefix; }
    public void setPrefix(String prefix) { this.prefix = prefix; }

    public String getSuffix() { return suffix; }
    public void setSuffix(String suffix) { this.suffix = suffix; }

    public String getFindText() { return findText; }
    public void setFindText(String findText) { this.findText = findText; }

    public String getReplaceText() { return replaceText; }
    public void setReplaceText(String replaceText) { this.replaceText = replaceText; }

    public boolean isEnableRegex() { return enableRegex; }
    public void setEnableRegex(boolean enableRegex) { this.enableRegex = enableRegex; }

    public boolean isEnableSequential() { return enableSequential; }
    public void setEnableSequential(boolean enableSequential) { this.enableSequential = enableSequential; }

    public String getSequencePattern() { return sequencePattern; }
    public void setSequencePattern(String sequencePattern) { this.sequencePattern = sequencePattern; }

    public int getStartSequence() { return startSequence; }
    public void setStartSequence(int startSequence) { this.startSequence = startSequence; }

    public boolean isDryRun() { return dryRun; }
    public void setDryRun(boolean dryRun) { this.dryRun = dryRun; }
}
