# System Architecture Document - Smart File Organizer

Smart File Organizer is engineered as a scalable, high-throughput application designed for file management, cryptographic duplicate identification, and storage telemetry.

---

## 1. Architectural Principles

- **Separation of Concerns**: Presentation logic resides entirely in the React SPA. Business logic, cryptographic hashing algorithms, and filesystem operations reside strictly in Spring Boot engine services.
- **Resilient Fallback Design**: Database repositories integrate Spring Data MongoDB when connected, while dynamically utilizing synchronized in-memory fallback stores when MongoDB is unreachable.
- **Memory-Efficient I/O**: File scanning and hashing utilize streaming buffers (`DigestInputStream` with 64 KB buffers) and Java NIO non-blocking file channels to ensure constant O(1) memory usage during processing of multi-gigabyte files.

---

## 2. Component Design & Layer Interaction

```
[ React SPA Frontend ]
        │
        ▼ (JSON REST APIs)
[ Controller Layer ]
        │
        ▼
[ Business Engine Services ]
  ├── FileScannerService (Java NIO Files.walk)
  ├── DuplicateDetectorService (SHA-256 Digest Engine)
  ├── BatchRenamerService (Pattern & Rollback Engine)
  ├── DirectoryOrganizerService (Subfolder Auto-Sorter)
  ├── PatternSearchService (Index-Accelerated Regex Engine)
  └── AnalyticsService (Aggregation Engine)
        │
        ▼
[ Spring Data Repository Layer ] ──> [ MongoDB Database / In-Memory Store ]
```

---

## 3. Data Models & BSON Document Schemas

### A. Collection: `files` (`FileItemDocument`)
```json
{
  "_id": "66ce90f1a2b3c4d5e6f7a8b9",
  "name": "annual_report_2025.pdf",
  "path": "/Users/shivamkumar/Downloads/annual_report_2025.pdf",
  "extension": "pdf",
  "size": 2450000,
  "formattedSize": "2.34 MB",
  "category": "DOCUMENTS",
  "mimeType": "application/pdf",
  "sha256Hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "lastModified": "2026-08-26 18:00:00",
  "scannedAt": "2026-08-26 18:50:00",
  "scanJobId": "scan_1724700000"
}
```

### B. Collection: `scan_jobs` (`ScanJobDocument`)
```json
{
  "_id": "scan_1724700000",
  "targetPath": "/Users/shivamkumar/Downloads",
  "status": "COMPLETED",
  "totalFilesScanned": 1420,
  "totalBytesScanned": 15890000000,
  "durationMs": 842,
  "startedAt": "2026-08-26 18:50:00",
  "completedAt": "2026-08-26 18:50:00"
}
```

### C. Collection: `audit_logs` (`AuditLogDocument`)
```json
{
  "_id": "log_66ce90f1a2b",
  "actionType": "BATCH_RENAME",
  "originalPath": "/Users/shivamkumar/Downloads/photo.jpg",
  "targetPath": "/Users/shivamkumar/Downloads/IMG_0001.jpg",
  "status": "SUCCESS",
  "details": "Renamed using pattern IMG_{n}",
  "timestamp": "2026-08-26 18:55:00"
}
```
