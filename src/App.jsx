import React from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import ScanPage from './pages/ScanPage';
import DuplicatesPage from './pages/DuplicatesPage';
import RenamePage from './pages/RenamePage';
import SearchPage from './pages/SearchPage';
import NotificationToast from './components/NotificationToast';
import { useFileOrganizer } from './hooks/useFileOrganizer';

export default function App() {
  const {
    activePage,
    setActivePage,
    analytics,
    scannedFiles,
    duplicates,
    lastJob,
    isScanning,
    isLoading,
    backendOnline,
    toast,
    setToast,
    loadData,
    handleStartScan,
    handleDeleteDuplicates,
    handlePreviewRename,
    handleApplyRename,
    handleUndoRename,
    handleAutoSort,
  } = useFileOrganizer();

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex selection:bg-cyan-500 selection:text-white">
      
      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        backendOnline={backendOnline}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <Navbar
          activeTab={activePage}
          setActiveTab={setActivePage}
          isScanning={isScanning || isLoading}
          backendOnline={backendOnline}
          onRefresh={loadData}
        />

        {/* Page Views Router Container */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
          
          {activePage === 'dashboard' && (
            <DashboardPage analytics={analytics} onNavigate={setActivePage} />
          )}

          {activePage === 'scan' && (
            <ScanPage
              onStartScan={handleStartScan}
              isScanning={isScanning}
              lastJob={lastJob}
              scannedFiles={scannedFiles}
            />
          )}

          {activePage === 'duplicates' && (
            <DuplicatesPage
              duplicates={duplicates}
              onDeleteDuplicates={handleDeleteDuplicates}
              onRefreshDuplicates={loadData}
              isLoading={isLoading || isScanning}
            />
          )}

          {activePage === 'rename' && (
            <RenamePage
              files={scannedFiles}
              onPreviewRename={handlePreviewRename}
              onApplyRename={handleApplyRename}
              onUndoRename={handleUndoRename}
              onAutoSort={handleAutoSort}
            />
          )}

          {activePage === 'search' && (
            <SearchPage files={scannedFiles} />
          )}

        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6 text-center text-xs text-slate-500">
          <p>Smart File Organizer &bull; React 19 + Axios + Tailwind CSS + Java Spring Boot + MongoDB</p>
        </footer>

      </div>

      {/* Toast Notification Banner */}
      <NotificationToast toast={toast} onClose={() => setToast(null)} />

    </div>
  );
}
