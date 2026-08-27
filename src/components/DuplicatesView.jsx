import React, { useState } from 'react';
import { Files, Trash2, CheckSquare, Square, ShieldAlert, Sparkles, RefreshCw, Eye, X, Image as ImageIcon, Video as VideoIcon, Zap } from 'lucide-react';

export default function DuplicatesView({ duplicates = [], onDeleteDuplicates, onRefreshDuplicates, isLoading }) {
  const [selectedPaths, setSelectedPaths] = useState(new Set());
  const [previewMedia, setPreviewMedia] = useState(null); // { name, path, type: 'image' | 'video' }

  // Auto Select: Keep newest file in each group, select all redundant copies
  const getAutoCleanPaths = () => {
    const autoSelected = new Set();
    duplicates.forEach(group => {
      if (group.files && group.files.length > 1) {
        // Sort by last modified descending (newest first)
        const sorted = [...group.files].sort((a, b) => new Date(b.lastModified || 0) - new Date(a.lastModified || 0));
        // Keep sorted[0] (newest), mark all other copies for deletion
        for (let i = 1; i < sorted.length; i++) {
          autoSelected.add(sorted[i].path);
        }
      }
    });
    return autoSelected;
  };

  // Select Keep Newest
  const handleSelectKeepNewest = () => {
    setSelectedPaths(getAutoCleanPaths());
  };

  // Select Keep Oldest
  const handleSelectKeepOldest = () => {
    const newSelected = new Set();
    duplicates.forEach(group => {
      if (group.files && group.files.length > 1) {
        const sorted = [...group.files].sort((a, b) => new Date(a.lastModified || 0) - new Date(b.lastModified || 0));
        for (let i = 1; i < sorted.length; i++) {
          newSelected.add(sorted[i].path);
        }
      }
    });
    setSelectedPaths(newSelected);
  };

  // ONE-CLICK "AUTO CLEAN" BUTTON
  const handleAutoCleanAll = () => {
    const pathsToClean = Array.from(getAutoCleanPaths());
    if (pathsToClean.length === 0) return;

    if (window.confirm(`Auto Clean will safely delete ${pathsToClean.length} duplicate copy files (keeping the newest file in each group). Proceed?`)) {
      onDeleteDuplicates(pathsToClean);
      setSelectedPaths(new Set());
    }
  };

  const toggleSelect = (path) => {
    const next = new Set(selectedPaths);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    setSelectedPaths(next);
  };

  const handleDeleteSelected = () => {
    if (selectedPaths.size === 0) return;
    if (window.confirm(`Permanently delete ${selectedPaths.size} selected duplicate copy file(s)?`)) {
      onDeleteDuplicates(Array.from(selectedPaths));
      setSelectedPaths(new Set());
    }
  };

  // Helper to test if file is image or video
  const isImage = (name = '') => /\.(jpg|jpeg|png|gif|svg|webp|bmp|heic)$/i.test(name);
  const isVideo = (name = '') => /\.(mp4|webm|mov|mkv|avi|wmv)$/i.test(name);

  // Calculate selected freed space
  const selectedFreedBytes = Array.from(selectedPaths).reduce((acc, pathStr) => {
    for (const group of duplicates) {
      const found = group.files ? group.files.find(f => f.path === pathStr) : null;
      if (found) return acc + (found.size || 0);
    }
    return acc;
  }, 0);

  const formattedFreed = (selectedFreedBytes / (1024 * 1024)).toFixed(2) + ' MB';

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-rose-500/20">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-lg shadow-rose-500/10">
            <Files className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Cryptographic Duplicate Manager</h2>
            <p className="text-xs text-slate-400">Visual duplicate groups, image/video preview modal, and one-click Auto Clean</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* ONE-CLICK AUTO CLEAN BUTTON */}
          <button
            onClick={handleAutoCleanAll}
            disabled={duplicates.length === 0 || isLoading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 text-white font-bold text-xs shadow-lg shadow-rose-500/25 hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Zap className="w-4 h-4 fill-current" />
            Auto Clean All Duplicates
          </button>

          <button
            onClick={onRefreshDuplicates}
            disabled={isLoading}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            Re-scan
          </button>
        </div>
      </div>

      {/* Smart Selection Controls & Delete Action Bar */}
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-4 border border-rose-500/20">
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="w-4 h-4 text-rose-400" />
          <span className="text-xs font-bold text-white mr-1">Selection Controls:</span>
          <button
            onClick={handleSelectKeepNewest}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition-all"
          >
            Select Copy (Keep Newest)
          </button>
          <button
            onClick={handleSelectKeepOldest}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition-all"
          >
            Select Copy (Keep Oldest)
          </button>
          <button
            onClick={() => setSelectedPaths(new Set())}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-white transition-all"
          >
            Clear Selection
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-slate-300">
            Selected: <strong className="text-rose-400 font-mono">{selectedPaths.size}</strong> files ({formattedFreed})
          </span>
          <button
            onClick={handleDeleteSelected}
            disabled={selectedPaths.size === 0}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete Selected
          </button>
        </div>
      </div>

      {/* Visual Duplicate Groups */}
      {duplicates.length > 0 ? (
        <div className="space-y-4">
          {duplicates.map((group, groupIdx) => (
            <div key={group.sha256Hash || groupIdx} className="glass-panel p-5 border-l-4 border-l-rose-500 space-y-3">
              
              {/* Group Summary Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-md bg-rose-500/10 text-rose-400 text-xs font-bold font-mono border border-rose-500/20">
                    Group #{groupIdx + 1} ({group.fileCount} copies)
                  </span>
                  <span className="text-xs text-slate-300 font-mono">
                    File Size: {group.formattedFileSize} | Waste: <strong className="text-rose-400">{group.formattedRecoverableSpace}</strong>
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono max-w-[220px] truncate" title={group.sha256Hash}>
                  SHA-256: {group.sha256Hash}
                </span>
              </div>

              {/* Group Files List with Checkboxes & Media Preview Triggers */}
              <div className="space-y-2">
                {group.files.map((file) => {
                  const isSelected = selectedPaths.has(file.path);
                  const isImg = isImage(file.name);
                  const isVid = isVideo(file.name);

                  return (
                    <div
                      key={file.path}
                      onClick={() => toggleSelect(file.path)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-rose-950/40 border-rose-500/70 text-white shadow-md shadow-rose-950/40'
                          : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-1 rounded ${isSelected ? 'text-rose-400' : 'text-slate-500'}`}>
                          {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold font-mono text-slate-100">{file.name}</p>
                            {isImg && <ImageIcon className="w-3.5 h-3.5 text-pink-400" />}
                            {isVid && <VideoIcon className="w-3.5 h-3.5 text-purple-400" />}
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono truncate max-w-[480px]">{file.path}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right text-xs">
                          <span className="text-slate-400 block font-mono">
                            {file.lastModified ? new Date(file.lastModified).toLocaleString() : 'N/A'}
                          </span>
                          {isSelected && (
                            <span className="px-2 py-0.5 text-[10px] rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              Marked for Deletion
                            </span>
                          )}
                        </div>

                        {/* Image/Video Preview Trigger Button */}
                        {(isImg || isVid) && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewMedia({
                                name: file.name,
                                path: file.path,
                                type: isImg ? 'image' : 'video'
                              });
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-cyan-400 hover:bg-slate-700 transition-all"
                            title="Preview Media"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel p-12 flex flex-col items-center justify-center text-slate-400 text-sm border border-slate-800">
          <ShieldAlert className="w-12 h-12 text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-white mb-1">No Cryptographic Duplicates Found</h3>
          <p className="text-xs text-slate-400">All scanned files in your current directory are unique!</p>
        </div>
      )}

      {/* Image / Video Media Preview Modal */}
      {previewMedia && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-2xl w-full space-y-4 border border-rose-500/30 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                {previewMedia.type === 'image' ? <ImageIcon className="w-4 h-4 text-pink-400" /> : <VideoIcon className="w-4 h-4 text-purple-400" />}
                Media Preview: {previewMedia.name}
              </h3>
              <button
                onClick={() => setPreviewMedia(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center min-h-[280px] max-h-[450px] bg-slate-950 p-4 rounded-xl border border-slate-900 overflow-hidden">
              {previewMedia.type === 'image' ? (
                <img
                  src={`file://${previewMedia.path}`}
                  alt={previewMedia.name}
                  className="max-h-[400px] object-contain rounded-lg shadow-xl"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none';
                    e.target.parentNode.innerHTML = `<div class="text-xs text-slate-400 p-8 text-center font-mono">Media Preview Stream for local path:<br/><span class="text-cyan-400">${previewMedia.path}</span></div>`;
                  }}
                />
              ) : (
                <video
                  src={`file://${previewMedia.path}`}
                  controls
                  className="max-h-[400px] rounded-lg shadow-xl"
                >
                  Your browser does not support local video playback.
                </video>
              )}
            </div>

            <div className="flex justify-between items-center pt-2 text-xs">
              <span className="text-slate-400 font-mono text-[11px] truncate max-w-[400px]">{previewMedia.path}</span>
              <button
                onClick={() => setPreviewMedia(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-white font-semibold hover:bg-slate-700 transition-all"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
