# REST API Reference - Smart File Organizer

All REST endpoints follow a consistent JSON response envelope structure.

---

## Response Envelope Format

### Success Response (`200 OK`)
```json
{
  "success": true,
  "message": "Operation executed successfully",
  "data": { ... },
  "timestamp": "2026-08-27 00:57:30"
}
```

### Error Response (`400 Bad Request` / `500 Internal Server Error`)
```json
{
  "success": false,
  "message": "Descriptive error message",
  "data": null,
  "timestamp": "2026-08-27 00:57:30"
}
```

---

## Endpoints Specification

### 1. System Health
- **Endpoint**: `GET /api/health`
- **Description**: Returns server operational status and database state.
- **Request Body**: None
- **Response**:
  ```json
  {
    "success": true,
    "message": "System health operational",
    "data": {
      "appName": "Smart File Organizer Backend",
      "status": "UP",
      "serverTime": "2026-08-27 00:57:30",
      "version": "2.0.0",
      "database": "MongoDB Connected (with Standalone Fallback)"
    }
  }
  ```

### 2. Directory Scanner
- **Endpoint**: `POST /api/scan`
- **Request Body**:
  ```json
  {
    "targetPath": "/Users/shivamkumar/Downloads",
    "computeHashes": true,
    "maxDepth": 10
  }
  ```
- **Response**: Returns scan job execution metrics (`totalFilesScanned`, `durationMs`).

### 3. Regex Search & Filtering
- **Endpoint**: `POST /api/search` (also available via `GET /api/search`)
- **Request Body**:
  ```json
  {
    "pattern": "^report_.*\\.(pdf|docx)$",
    "isRegex": true,
    "category": "DOCUMENTS",
    "minSize": 1024,
    "maxSize": 10485760
  }
  ```
- **Response**: List of matching `FileItemDocument` records.

### 4. Cryptographic Duplicate Detection
- **Endpoint**: `GET /api/duplicates` (also `/duplicates`)
- **Description**: Returns grouped duplicate files verified by SHA-256 hash comparison.
- **Endpoint**: `DELETE /api/duplicates` (also `/duplicates`)
- **Request Body**: List of string file paths to delete.

### 5. Batch Renamer & Undo
- **Endpoint**: `POST /api/rename/preview` - Dry-run preview transformation table.
- **Endpoint**: `POST /api/rename` - Applies batch rename and records undo session.
- **Endpoint**: `POST /api/rename/undo` - Rolls back batch rename operation using `batchId`.

### 6. Storage Analytics
- **Endpoint**: `GET /api/analytics` (also `/analytics`)
- **Response**: Storage usage, total file counts, duplicate waste space, category distribution, and top 10 largest files.
