import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useFileOrganizer() {
  // Application State
  const [activePage, setActivePage] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [scannedFiles, setScannedFiles] = useState([]);
  const [duplicates, setDuplicates] = useState([]);
  const [lastJob, setLastJob] = useState(null);
  
  // Loading & Connection States
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);
  
  // Error & Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success', title = '') => {
    setToast({ message, type, title });
    setTimeout(() => setToast(null), 5000);
  };

  // Fetch telemetry & store data via Axios
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [analyticsData, filesData, dupData] = await Promise.allSettled([
        api.getAnalytics(),
        api.getAllFiles(),
        api.getDuplicates()
      ]);

      if (analyticsData.status === 'fulfilled') setAnalytics(analyticsData.value);
      if (filesData.status === 'fulfilled') setScannedFiles(filesData.value || []);
      if (dupData.status === 'fulfilled') setDuplicates(dupData.value || []);
      
      setBackendOnline(true);
    } catch (err) {
      console.warn('Spring Boot Backend offline or starting:', err);
      setBackendOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 1. Module 2 Action: Trigger Directory Scan
  const handleStartScan = async (targetPath, computeHashes) => {
    setIsScanning(true);
    try {
      const job = await api.triggerScan(targetPath, computeHashes);
      setLastJob(job);
      showToast(`Scanned ${job.totalFilesScanned} files in ${job.durationMs} ms`, 'success', 'Scan Completed');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Directory scan failed', 'error', 'Scan Error');
    } finally {
      setIsScanning(false);
    }
  };

  // 2. Module 4 Action: Delete Duplicates
  const handleDeleteDuplicates = async (filePaths) => {
    setIsLoading(true);
    try {
      const res = await api.deleteDuplicates(filePaths);
      showToast(`Freed ${res.formattedFreedSpace} by deleting ${res.deletedCount} copy files!`, 'success', 'Duplicates Cleaned');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Duplicate deletion failed', 'error', 'Deletion Error');
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Module 5 Action: Batch Rename Preview
  const handlePreviewRename = async (ruleData) => {
    setIsLoading(true);
    try {
      const results = await api.previewRename(ruleData);
      showToast(`Generated preview for ${results.length} files`, 'success', 'Preview Ready');
      return results;
    } catch (err) {
      showToast(err.message || 'Preview generation failed', 'error');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Module 5 Action: Apply Batch Rename
  const handleApplyRename = async (ruleData) => {
    setIsLoading(true);
    try {
      const res = await api.applyRename(ruleData);
      showToast(`Renamed ${res.renamedCount} files! Batch ID: ${res.batchId}`, 'success', 'Rename Applied');
      await loadData();
      return res;
    } catch (err) {
      showToast(err.message || 'Batch rename failed', 'error');
      return { results: [] };
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Module 5 Action: Undo Batch Rename
  const handleUndoRename = async (batchId) => {
    setIsLoading(true);
    try {
      const res = await api.undoRename(batchId);
      showToast(`Undid batch rename! Restored ${res.restoredCount} files`, 'success', 'Undo Completed');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Undo batch rename failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // 6. Module 5 Action: Auto Sort Category Folders
  const handleAutoSort = async (organizeData) => {
    setIsLoading(true);
    try {
      const results = await api.autoSort(organizeData);
      showToast(organizeData.dryRun ? `Generated category auto-sort preview` : `Auto-sorted files into category subfolders!`, 'success', 'Auto-Sort');
      await loadData();
      return results;
    } catch (err) {
      showToast(err.message || 'Auto-sort operation failed', 'error');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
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
  };
}
