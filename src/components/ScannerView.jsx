import React, { useState } from 'react';
import { FolderSearch, Play, CheckCircle2, AlertCircle, HardDrive, Clock, FileText, Check } from 'lucide-react';

const PRESETS = [
  { label: 'Downloads Folder', path: '/Users/shivamkumar/Downloads' },
  { label: 'Desktop Folder', path: '/Users/shivamkumar/Desktop' },
  { label: 'Documents Folder', path: '/Users/shivamkumar/Documents' },
  { label: 'Project Scratch Dir', path: '/Users/shivamkumar/.gemini/antigravity/scratch' },
];

export default function ScannerView({ onStartScan, isScanning, lastJob, scannedFiles = [] }) {
  const [targetPath, setTargetPath] = useState('/Users/shivamkumar/Downloads');
  const [computeHashes, setComputeHashes] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!targetPath.trim() || isScanning) return;
    onStartScan(targetPath, computeHashes);
  };

  return (
    <div className="space-y-6">
      
      {/* Scanner Control Panel */}
      <div className="glass-panel p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <FolderSearch className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Local Directory Scanner</h2>
            <p className="text-xs text-slate-400">Scan any local filesystem directory using fast multi-threaded Java NIO</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Target Directory Path
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetPath}
                onChange={(e) => setTargetPath(e.target.value)}
                placeholder="/absolute/path/to/directory"
                className="flex-1 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 font-mono"
                required
              />
              <button
                type="submit"
                disabled={isScanning}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isScanning ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Start Directory Scan
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400 mr-1">Quick Presets:</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.path}
                type="button"
                onClick={() => setTargetPath(preset.path)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  targetPath === preset.path
                    ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Scan Options */}
          <div className="flex items-center gap-6 pt-2 border-t border-slate-800/60">
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={computeHashes}
                onChange={(e) => setComputeHashes(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-800 text-cyan-500 focus:ring-0"
              />
              Calculate Cryptographic Hashes (SHA-256) for Exact Duplicate Detection
            </label>
          </div>

        </form>
      </div>

      {/* Last Scan Job Telemetry Banner */}
      {lastJob && (
        <div className="glass-panel p-5 bg-gradient-to-r from-slate-900 via-slate-900/80 to-slate-900 border-slate-800">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${lastJob.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                {lastJob.status === 'COMPLETED' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  Scan Job Status: <span className={lastJob.status === 'COMPLETED' ? 'text-emerald-400' : 'text-amber-400'}>{lastJob.status}</span>
                </h4>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{lastJob.targetPath}</p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span><strong className="text-white">{lastJob.totalFilesScanned}</strong> files</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-indigo-400" />
                <span><strong className="text-white">{lastJob.totalBytesScanned ? (lastJob.totalBytesScanned / (1024 * 1024)).toFixed(2) + ' MB' : '0 B'}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span><strong className="text-white">{lastJob.durationMs}</strong> ms</span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Scanned Files List Preview Table */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            Cataloged Files ({scannedFiles.length})
          </h3>
          <span className="text-xs text-slate-400">Live Java NIO file stream</span>
        </div>

        {scannedFiles.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">File Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Size</th>
                  <th className="p-3">Extension</th>
                  <th className="p-3">Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {scannedFiles.slice(0, 50).map((file, idx) => (
                  <tr key={file.id || idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-semibold text-white max-w-[200px] truncate" title={file.name}>
                      {file.name}
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium">
                        {file.category}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-200">{file.formattedSize}</td>
                    <td className="p-3 font-mono text-slate-400 uppercase">{file.extension || 'N/A'}</td>
                    <td className="p-3 font-mono text-slate-500 max-w-[280px] truncate" title={file.path}>
                      {file.path}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {scannedFiles.length > 50 && (
              <p className="text-xs text-center text-slate-500 py-3">
                Showing first 50 of {scannedFiles.length} cataloged files. Use File Explorer for full search.
              </p>
            )}
          </div>
        ) : (
          <div className="h-[200px] flex flex-col items-center justify-center text-slate-400 text-sm">
            <FolderSearch className="w-10 h-10 text-slate-600 mb-2" />
            <p>No directory scanned yet. Enter a path above to start scanning.</p>
          </div>
        )}

      </div>

    </div>
  );
}
