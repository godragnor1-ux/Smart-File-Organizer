package com.organizer.dto;

import com.organizer.model.FileCategory;
import java.time.LocalDateTime;

public class SearchQueryDTO {
    private String pattern;
    private boolean isRegex;
    private FileCategory category;
    private String extension;
    private Long minSize;
    private Long maxSize;
    private LocalDateTime fromDate;
    private LocalDateTime toDate;

    public SearchQueryDTO() {}

    public String getPattern() { return pattern; }
    public void setPattern(String pattern) { this.pattern = pattern; }

    public boolean isRegex() { return isRegex; }
    public void setRegex(boolean regex) { isRegex = regex; }

    public FileCategory getCategory() { return category; }
    public void setCategory(FileCategory category) { this.category = category; }

    public String getExtension() { return extension; }
    public void setExtension(String extension) { this.extension = extension; }

    public Long getMinSize() { return minSize; }
    public void setMinSize(Long minSize) { this.minSize = minSize; }

    public Long getMaxSize() { return maxSize; }
    public void setMaxSize(Long maxSize) { this.maxSize = maxSize; }

    public LocalDateTime getFromDate() { return fromDate; }
    public void setFromDate(LocalDateTime fromDate) { this.fromDate = fromDate; }

    public LocalDateTime getToDate() { return toDate; }
    public void setToDate(LocalDateTime toDate) { this.toDate = toDate; }
}
