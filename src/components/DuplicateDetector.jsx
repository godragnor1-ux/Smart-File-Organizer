import React, { useState } from 'react';
import { formatBytes } from '../utils/sampleFileSystem';
import { 
  Copy, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  HardDrive,
  CheckCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function DuplicateDetector({ files, setFiles, duplicatesGroup }) {
  const [selectedForDeletion, setSelectedForDeletion] = useState([]);
  const [lastActionMessage, setLastActionMessage] = useState(null);

  // Filter groups that actually have > 1 duplicate files
  const duplicateHashEntries = Object.entries(duplicatesGroup).filter(([_, group]) => group.length > 1);

  // Calculate wasted storage for selected files
  const bytesToDelete = selectedForDeletion.reduce((sum, fileId) => {
    const f = files.find(item => item.id === fileId);
    return sum + (f ? f.size : 0);
  }, 0);

  // Smart Select Rules
  const handleSmartSelect = (mode) => {
    let toSelect = [];
    duplicateHashEntries.forEach(([_, group]) => {
      // Sort by modified date
      const sorted = [...group].sort((a, b) => new Date(a.lastModified) - new Date(b.lastModified));
      if (mode === 'KEEP_NEWEST') {
        // Delete all except the latest modified file
        const duplicates = sorted.slice(0, -1);
        toSelect.push(...duplicates.map(d => d.id));
      } else if (mode === 'KEEP_OLDEST') {
        // Delete all except the earliest created/modified file
        const duplicates = sorted.slice(1);
        toSelect.push(...duplicates.map(d => d.id));
      }
    });
    setSelectedForDeletion(toSelect);
  };

  // Execute Deletion
  const handleDeleteDuplicates = () => {
    if (selectedForDeletion.length === 0) return;

    const remainingFiles = files.filter(f => !selectedForDeletion.includes(f.id));
    const deletedCount = selectedForDeletion.length;
    const freedMB = formatBytes(bytesToDelete);

    setFiles(remainingFiles);
    setSelectedForDeletion([]);
    setLastActionMessage(`Successfully deleted ${deletedCount} duplicate file(s) and freed ${freedMB} of storage!`);

    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => setLastActionMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-purple-500/20">
        <div>
          <div className="flex items-center gap-2 text-purple-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Copy className="w-4 h-4" /> SHA-256 Hash Duplicate Cleaner
          </div>
          <h2 className="text-xl font-bold text-white">Identical Content Scanner</h2>
          <p className="text-xs text-slate-400 mt-1">
            Isolates exact duplicate files based on cryptographic hash digests, preserving disk space without false positives.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleDeleteDuplicates}
            disabled={selectedForDeletion.length === 0}
            className={`px-5 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 transition cursor-pointer shadow-lg ${
              selectedForDeletion.length > 0
                ? 'bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white shadow-rose-500/25'
                : 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            Delete Selected ({selectedForDeletion.length})
          </button>
        </div>
      </div>

      {/* Success Notification */}
      {lastActionMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{lastActionMessage}</span>
        </div>
      )}

      {/* Summary Toolbar & Smart Auto Select Buttons */}
      <div className="glass-panel p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-purple-400" />
            <span className="text-slate-300 font-medium">Duplicate Groups:</span>
            <span className="text-white font-mono font-bold">{duplicateHashEntries.length}</span>
          </div>
          <div className="h-4 w-[1px] bg-white/10"></div>
          <div>
            <span className="text-slate-400">Selected Recovery: </span>
            <span className="text-emerald-400 font-mono font-bold">{formatBytes(bytesToDelete)}</span>
          </div>
        </div>

        {/* Smart Selector Buttons */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium mr-1">Smart Auto-Select:</span>
          <button
            onClick={() => handleSmartSelect('KEEP_NEWEST')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 flex items-center gap-1 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            Keep Newest
          </button>
          <button
            onClick={() => handleSmartSelect('KEEP_OLDEST')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 flex items-center gap-1 transition cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-indigo-400" />
            Keep Oldest
          </button>
          <button
            onClick={() => setSelectedForDeletion([])}
            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs font-medium border border-white/5 transition cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Duplicate Groups Display */}
      {duplicateHashEntries.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No Duplicate Files Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your directory is clean! All files have unique content hashes and file sizes.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {duplicateHashEntries.map(([hash, group], groupIdx) => {
            const groupSize = group[0].size;
            const wastedGroupBytes = groupSize * (group.length - 1);

            return (
              <div key={hash} className="glass-panel p-6 rounded-2xl space-y-4 border border-white/10">
                
                {/* Group Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs font-bold font-mono">
                      #{groupIdx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Duplicate Group ({group.length} copies)</h4>
                      <p className="text-[11px] font-mono text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>SHA-256: {hash}</span>
                        <span>•</span>
                        <span>Size per file: {formatBytes(groupSize)}</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-medium text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-500/20">
                    Wasted Space: {formatBytes(wastedGroupBytes)}
                  </span>
                </div>

                {/* File Cards in Group */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.map((file) => {
                    const isMarked = selectedForDeletion.includes(file.id);

                    return (
                      <div
                        key={file.id}
                        onClick={() => {
                          if (isMarked) {
                            setSelectedForDeletion(prev => prev.filter(id => id !== file.id));
                          } else {
                            setSelectedForDeletion(prev => [...prev, file.id]);
                          }
                        }}
                        className={`p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                          isMarked 
                            ? 'bg-rose-500/10 border-rose-500/50 shadow-md shadow-rose-500/10' 
                            : 'bg-slate-900/80 hover:bg-slate-900 border-white/5'
                        }`}
                      >
                        {/* Image Thumbnail if available */}
                        {file.thumbnail && (
                          <div className="w-full h-28 rounded-lg overflow-hidden bg-slate-950 relative border border-white/5">
                            <img src={file.thumbnail} alt={file.name} className="w-full h-full object-cover" />
                          </div>
                        )}

                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-200 truncate">{file.name}</p>
                            <input
                              type="checkbox"
                              checked={isMarked}
                              onChange={() => {}} // Handled by div click
                              className="w-4 h-4 rounded accent-rose-600 cursor-pointer shrink-0 mt-0.5"
                            />
                          </div>
                          <p className="text-[11px] font-mono text-slate-400 mt-1 truncate">{file.path}</p>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-white/5">
                          <span>Modified: {new Date(file.lastModified).toLocaleDateString()}</span>
                          {isMarked ? (
                            <span className="text-rose-400 font-semibold">Marked for Deletion</span>
                          ) : (
                            <span className="text-slate-400">Original / Retain</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
