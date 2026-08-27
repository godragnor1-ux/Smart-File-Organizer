import React from 'react';
import { HardDrive, Files, Trash2, ShieldCheck, ArrowRight, FolderCheck, Clock, Activity, FileText, CheckCircle2, RefreshCw } from 'lucide-react';
import { CategoryPieChart, LargestFilesBarChart } from '../components/Charts';

export default function DashboardPage({ analytics, onNavigate }) {
  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-xs font-semibold text-slate-400">Loading system telemetry & file analytics...</p>
      </div>
    );
  }

  const {
    totalFiles = 0,
    formattedStorageUsage = analytics.formattedTotalSize || '0 B',
    duplicateFilesCount = 0,
    formattedDuplicateSpaceWasted = analytics.formattedWasteSize || '0 B',
    fileTypeDistribution = analytics.categoryBreakdown || {},
    topLargestFiles = [],
    recentLogs = [],
  } = analytics;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* 1. File Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4 border border-cyan-500/20">
          <div className="p-3.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-lg shadow-cyan-500/10">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Storage Scanned</p>
            <h3 className="text-2xl font-bold text-white glow-cyan mt-0.5">{formattedStorageUsage}</h3>
            <p className="text-[11px] text-slate-400 mt-1">{totalFiles.toLocaleString()} files cataloged</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4 border border-indigo-500/20">
          <div className="p-3.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
            <Files className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Duplicates Detected</p>
            <h3 className="text-2xl font-bold text-white glow-indigo mt-0.5">{duplicateFilesCount} files</h3>
            <p className="text-[11px] text-slate-400 mt-1">SHA-256 match verified</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4 border border-rose-500/20">
          <div className="p-3.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-lg shadow-rose-500/10">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Wasted Storage Space</p>
            <h3 className="text-2xl font-bold text-rose-400 mt-0.5">{formattedDuplicateSpaceWasted}</h3>
            <p className="text-[11px] text-slate-400 mt-1">Recoverable via cleanup</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4 border border-emerald-500/20">
          <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">System Health</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-0.5">Optimal</h3>
            <p className="text-[11px] text-slate-400 mt-1">Multi-threaded NIO Engine</p>
          </div>
        </div>

      </div>

      {/* 2. Visual Charts (File Type Distribution & Storage Usage Bar Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              File Type Distribution
            </h3>
            <span className="text-xs text-slate-400">Category telemetry</span>
          </div>
          <CategoryPieChart categoryData={fileTypeDistribution} />
        </div>

        <div className="glass-panel p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-indigo-400" />
              Storage Usage (Top 10 Largest Files)
            </h3>
            <button onClick={() => onNavigate('search')} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-all">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <LargestFilesBarChart topFiles={topLargestFiles} />
        </div>
      </div>

      {/* 3. Recent Activity Stream Section */}
      <div className="glass-panel p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            Recent Operations & Audit Log Activity
          </h3>
          <span className="text-xs text-slate-400">Real-time log stream</span>
        </div>

        {recentLogs && recentLogs.length > 0 ? (
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {recentLogs.map((logItem, idx) => (
              <div key={logItem.id || idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between text-xs transition-all hover:bg-slate-800/40">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    logItem.actionType === 'DELETE_DUPLICATE' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                    logItem.actionType === 'RENAME' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                    'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                  }`}>
                    {logItem.actionType}
                  </span>
                  <div>
                    <p className="text-slate-200 font-mono font-medium">{logItem.details || logItem.originalPath}</p>
                    {logItem.targetPath && (
                      <p className="text-[10px] text-slate-400 font-mono">→ {logItem.targetPath}</p>
                    )}
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {logItem.timestamp ? new Date(logItem.timestamp).toLocaleTimeString() : 'Just now'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-xl bg-slate-900/40 border border-slate-800/60 flex flex-col items-center justify-center text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-400/60 mb-2" />
            <p className="font-semibold text-slate-300">No Recent Activity Operations</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Run a scan, rename files, or clean duplicates to log activity.</p>
          </div>
        )}
      </div>

      {/* 4. Quick Launcher Action Banner */}
      <div className="glass-panel p-6 bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-indigo-950/40 flex flex-col md:flex-row items-center justify-between gap-4 border border-cyan-500/20">
        <div>
          <h4 className="text-base font-bold text-white">Ready to organize your disk space?</h4>
          <p className="text-xs text-slate-300 mt-1">
            Run a directory scan, auto-sort files into category subfolders, or clean duplicate copies with one click.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('scan')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-xs shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all flex items-center gap-2"
          >
            <FolderCheck className="w-4 h-4" />
            Launch Scanner
          </button>
          <button
            onClick={() => onNavigate('duplicates')}
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-semibold text-xs hover:border-rose-500/40 hover:text-rose-400 transition-all flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            Clean Duplicates
          </button>
        </div>
      </div>

    </div>
  );
}
