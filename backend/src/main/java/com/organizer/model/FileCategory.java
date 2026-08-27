package com.organizer.model;

public enum FileCategory {
    DOCUMENTS("Documents", "Document files including PDF, DOCX, TXT, CSV, etc."),
    IMAGES("Images", "Photos, vectors, raster graphics (PNG, JPG, SVG, etc.)"),
    VIDEOS("Videos", "Video recordings (MP4, MKV, MOV, AVI, etc.)"),
    AUDIO("Audio", "Sound files & music (MP3, WAV, FLAC, AAC, etc.)"),
    ARCHIVES("Archives", "Compressed archives (ZIP, RAR, 7Z, TAR, GZ)"),
    CODE("Code", "Source code files (JAVA, JS, PY, CPP, HTML, CSS, JSON, etc.)"),
    EXECUTABLES("Executables", "Binaries and installation packages (DMG, EXE, SH, PKG)"),
    OTHER("Other", "Miscellaneous and uncategorized files");

    private final String displayName;
    private final String description;

    FileCategory(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDescription() {
        return description;
    }
}
