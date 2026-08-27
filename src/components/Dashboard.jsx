import React from 'react';
import { formatBytes, CATEGORY_COLORS } from '../utils/sampleFileSystem';
import { 
  HardDrive, 
  Files, 
  Copy, 
  Sparkles, 
  CheckCircle2, 
  FolderSync, 
  ArrowRight,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';

export default function Dashboard({ files, duplicatesGroup, onNavigate, onAutoOrganize }) {
  const totalFiles = files.length;
  const totalSizeBytes = files.reduce((acc, f) => acc + f.size, 0);

  // Group size by category
  const categoryStats = files.reduce((acc, f) => {
    const cat = f.category || 'Others';
    if (!acc[cat]) acc[cat] = { count: 0, size: 0 };
    acc[cat].count += 1;
    acc[cat].size += f.size;
    return acc;
  }, {});

  // Duplicate space calculation
  let duplicateWastedBytes = 0;
  let duplicateCount = 0;
  Object.values(duplicatesGroup).forEach(group => {
    if (group.length > 1) {
      duplicateWastedBytes += group[0].size * (group.length - 1);
      duplicateCount += (group.length - 1);
    }
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Welcome */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border border-blue-500/20">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" /> Smart Storage Hub
            </div>
            <h2 className="text-2xl font-bold text-white">Directory System Status & Insights</h2>
            <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Automated classification, duplicate identification, and rule-based renaming engine operating with Object-Oriented principles.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onAutoOrganize}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-blue-500/25 transition cursor-pointer"
            >
              <FolderSync className="w-4 h-4" />
              1-Click Auto Organize
            </button>
            <button
              onClick={() => onNavigate('duplicates')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-2 border border-white/10 transition cursor-pointer"
            >
              <Copy className="w-4 h-4 text-purple-400" />
              Scan Duplicates
            </button>
          </div>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Files className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Tracked Files</p>
            <p className="text-xl font-bold text-white mt-0.5">{totalFiles} Files</p>
            <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Active System Scan
            </span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Directory Size</p>
            <p className="text-xl font-bold text-white mt-0.5">{formatBytes(totalSizeBytes)}</p>
            <span className="text-[11px] text-slate-500 mt-0.5 block">Allocated storage space</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Copy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Duplicate Files</p>
            <p className="text-xl font-bold text-purple-300 mt-0.5">{duplicateCount} Duplicates</p>
            <span className="text-[11px] text-purple-400 font-medium mt-0.5 block">
              {formatBytes(duplicateWastedBytes)} recoverable
            </span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">System Health</p>
            <p className="text-xl font-bold text-emerald-400 mt-0.5">Optimal</p>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Ready for batch operations</span>
          </div>
        </div>

      </div>

      {/* Category Storage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Breakdown Progress */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-400" /> Storage Breakdown by Category
            </h3>
            <span className="text-xs text-slate-400">{Object.keys(categoryStats).length} Active Categories</span>
          </div>

          <div className="space-y-3 pt-2">
            {Object.entries(categoryStats).map(([cat, stat]) => {
              const percentage = totalSizeBytes > 0 ? ((stat.size / totalSizeBytes) * 100).toFixed(1) : 0;
              const colorInfo = CATEGORY_COLORS[cat] || CATEGORY_COLORS.Others;

              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-medium text-slate-200">
                      <span className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: colorInfo.hex }}></span>
                      <span>{cat}</span>
                      <span className="text-slate-500">({stat.count} files)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-slate-300">{formatBytes(stat.size)}</span>
                      <span className="font-mono text-slate-400 w-12 text-right">{percentage}%</span>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: colorInfo.hex
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Action Navigation Cards */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-semibold text-white mb-1">Quick Action Modules</h3>
            <p className="text-xs text-slate-400">Launch organizer features to clean up your workspace.</p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigate('organizer')}
              className="w-full p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-left border border-white/5 flex items-center justify-between group transition cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-blue-400 transition">Smart Auto-Categorizer</p>
                <p className="text-[11px] text-slate-400">Sort files into structured subfolders</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition" />
            </button>

            <button
              onClick={() => onNavigate('renamer')}
              className="w-full p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-left border border-white/5 flex items-center justify-between group transition cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-indigo-400 transition">Rule-Based Batch Renamer</p>
                <p className="text-[11px] text-slate-400">Apply prefix, suffix & sequence numbers</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition" />
            </button>

            <button
              onClick={() => onNavigate('duplicates')}
              className="w-full p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-left border border-white/5 flex items-center justify-between group transition cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-purple-400 transition">SHA-256 Duplicate Detector</p>
                <p className="text-[11px] text-slate-400">Free up disk space safely</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition" />
            </button>

            <button
              onClick={() => onNavigate('javacode')}
              className="w-full p-3 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-left border border-white/5 flex items-center justify-between group transition cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-white group-hover:text-cyan-400 transition">Java OOP Source Code Inspector</p>
                <p className="text-[11px] text-slate-400">View pure Java implementation classes</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition" />
            </button>
          </div>

          <div className="pt-2 border-t border-white/5 text-[11px] text-slate-500 text-center">
            Target Directory: <span className="font-mono text-slate-400">/Downloads/Unorganized</span>
          </div>
        </div>

      </div>

    </div>
  );
}
