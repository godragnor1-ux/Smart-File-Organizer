# Smart File Organizer

Smart File Organizer is an enterprise-grade, full-stack application designed for automated directory scanning, file classification, cryptographic duplicate detection, rule-based batch renaming with rollback capabilities, regex pattern searching, and storage analytics.

Built with a modern React and Tailwind CSS frontend and a scalable, layered Java Spring Boot REST backend, the system operates seamlessly with MongoDB document storage while maintaining standalone fallback resilience.

---

## System Architecture

The project follows a clean layered architecture separating concerns across presentation, REST controllers, business engine services, data repositories, and persistent document models.

```
+-----------------------------------------------------------------------+
|                    React + Tailwind CSS Frontend                      |
|  - Storage Analytics Dashboard        - Directory Scanner Tool        |
|  - Cryptographic Duplicate Cleaner    - Batch Renamer & Sorter        |
|  - Regex Search & File Explorer       - Dark Glassmorphism Design     |
+-----------------------------------------------------------------------+
                                   | REST API (JSON)
                                   v
+-----------------------------------------------------------------------+
|                       Java Spring Boot Backend                        |
|  - REST Controllers: Scan, File, Duplicate, Rename, Analytics         |
|  - Core Engines: Java NIO Scanner, SHA-256 Hasher, Pattern Search,    |
|    Batch Renamer Engine, Directory Auto-Sorter, AISuggestion Engine  |
|  - Persistence: Spring Data MongoDB Repositories + In-Memory Fallback |
+-----------------------------------------------------------------------+
                                   |
                                   v
+-----------------------------------------------------------------------+
|                           MongoDB Database                            |
|  - Collections: files, scan_jobs, audit_logs                         |
+-----------------------------------------------------------------------+
```

---

## Core Features

- Multi-Threaded Directory Scanner: Fast filesystem traversal utilizing Java NIO Files.walk to index file paths, byte sizes, MIME types, extensions, and timestamps.
- Cryptographic Duplicate Detection: Optimized 3-stage duplicate matching (byte size grouping, 8 KB header pre-checking, and full streaming SHA-256 digest calculation) to minimize disk I/O on large datasets.
- Batch Renamer with Rollback: Rule-based file renaming supporting prefix, suffix, regex substring replacement, and sequential numbering patterns (_{n}) with dry-run safety validation and one-click undo rollback.
- Directory Auto-Sorting: Auto-sorts files into category subdirectories (/Documents, /Images, /Videos, /Audio, /Archives, /Code, /Executables, /Other).
- Index-Accelerated Regex Search: Advanced pattern matching supporting regular expressions, extension filters, byte size ranges, and date ranges.
- File Storage Analytics: Visual charts for category distributions, top largest files, duplicate waste space indicators, and recent operation audit logs.
- AI Suggestions & Smart Recommendations: Heuristic rule engine that identifies unorganized root files, large inactive media, scattered source code, and system junk files.

---

## Tech Stack

### Frontend
- Framework: React 19, Vite
- Styling: Tailwind CSS v4, Custom Glassmorphism Theme
- Data Visualization: Recharts
- Icons: Lucide React
- HTTP Client: Axios

### Backend
- Framework: Java 21 / 26, Spring Boot 3.3.4 (Spring Web)
- Persistence: Spring Data MongoDB
- Build Tool: Apache Maven (mvnw)
- Architecture: Layered (Controller -> Service -> Repository -> Model)

### Database
- Database: MongoDB (Local Instance or MongoDB Atlas Cloud)

---

## Project Structure

```
smart-file-organizer/
├── README.md
├── vercel.json                           # Vercel Deployment Configuration
├── vite.config.js                        # Vite Build & Proxy Settings
├── package.json                          # Frontend Dependencies & Scripts
├── docs/
│   ├── ARCHITECTURE.md                   # System Architecture Specifications
│   └── API_REFERENCE.md                  # REST API Specification
├── src/                                  # React Frontend Source
│   ├── main.jsx                          # Application Entry Point
│   ├── App.jsx                           # Main Layout Host
│   ├── index.css                         # Design System & Tailwind Styling
│   ├── services/
│   │   └── api.js                        # Axios API Client Module
│   ├── hooks/
│   │   └── useFileOrganizer.js           # Centralized State Management Hook
│   ├── components/
│   │   ├── Sidebar.jsx                   # Navigation Sidebar
│   │   ├── Navbar.jsx                    # Header Bar & Health Indicators
│   │   ├── FileCard.jsx                  # File Item Card Component
│   │   ├── FolderTree.jsx                # Interactive Directory Tree
│   │   ├── Charts.jsx                    # Recharts Pie & Bar Chart Wrappers
│   │   ├── DragDropOrganizer.jsx         # Interactive Drag & Drop Sorter
│   │   └── NotificationToast.jsx         # Toast Alert Banners
│   └── pages/
│       ├── DashboardPage.jsx             # Analytics Overview Dashboard
│       ├── ScanPage.jsx                  # Directory Scanner Page
│       ├── DuplicatesPage.jsx            # Duplicate Cleaner Page
│       ├── RenamePage.jsx                # Batch Renamer Page
│       └── SearchPage.jsx                # Regex Search Explorer Page
└── backend/                              # Java Spring Boot Backend Source
    ├── pom.xml                           # Maven Configuration
    ├── mvnw / mvnw.cmd                   # Maven Executable Wrapper
    └── src/
        └── main/
            ├── java/com/organizer/
            │   ├── SmartFileOrganizerApplication.java
            │   ├── config/               # CORS & MongoDB Config
            │   ├── controller/           # REST API Layer
            │   ├── dto/                  # Data Transfer Objects
            │   ├── exception/            # Global Exception Handler
            │   ├── model/                # MongoDB Document Models
            │   ├── repository/           # Data Access Layer
            │   └── service/              # Core Business Engine Layer
            └── resources/
                └── application.properties# Backend Configuration
```

---

## Getting Started

### Prerequisites
- Node.js (v18+) and npm
- Java JDK 17, 21, or 26
- MongoDB (Optional, in-memory fallback enabled if disconnected)

### Installation & Setup

1. Clone the Repository:
   ```bash
   git clone https://github.com/godragnor1-ux/Smart-File-Organizer.git
   cd Smart-File-Organizer
   ```

2. Run Backend Service:
   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```
   The backend server will start at http://localhost:8080.

3. Run Frontend Application:
   ```bash
   cd ..
   npm install
   npm run dev
   ```
   Open http://localhost:5173 in your browser.

---

## REST API Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| GET | /api/health | Returns backend health and database connectivity status |
| POST | /api/scan | Triggers directory scanning using Java NIO |
| GET | /api/files | Fetches all cataloged file records |
| POST | /api/search | Executes index-accelerated regex search |
| GET | /api/duplicates | Returns grouped duplicates verified by SHA-256 |
| DELETE | /api/duplicates | Deletes selected duplicate file paths from disk |
| POST | /api/rename/preview | Generates a dry-run preview of filename transforms |
| POST | /api/rename | Applies batch renaming on disk and registers undo session |
| POST | /api/rename/undo | Restores original filenames for a batch operation |
| POST | /api/organize/auto-sort | Sorts files into category subdirectories |
| GET | /api/analytics | Aggregates storage metrics, file counts, and breakdown |

---

## License

Distributed under the MIT License. See LICENSE for more information.
