import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { HardDrive, Files, Trash2, FolderCheck, ArrowRight, ShieldCheck, PieChart as ChartIcon } from 'lucide-react';

const CATEGORY_COLORS = {
  Documents: '#3b82f6',
  Images: '#ec4899',
  Videos: '#8b5cf6',
  Audio: '#f59e0b',
  Archives: '#10b981',
  Code: '#06b6d4',
  Executables: '#ef4444',
  Other: '#64748b',
};

export default function DashboardView({ analytics, onNavigate }) {
  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p>Loading analytics data...</p>
      </div>
    );
  }

  const {
    totalFiles = 0,
    formattedTotalSize = '0 B',
    duplicateFilesCount = 0,
    formattedWasteSize = '0 B',
    categoryBreakdown = {},
    topLargestFiles = [],
    recentLogs = []
  } = analytics;

  const pieData = Object.entries(categoryBreakdown).map(([name, stat]) => ({
    name,
    value: stat.bytes || 0,
    count: stat.count || 0,
    formattedSize: stat.formattedSize || '0 B'
  })).filter(item => item.value > 0);

  const barData = topLargestFiles.map(file => ({
    name: file.name.length > 20 ? file.name.substring(0, 18) + '...' : file.name,
    fullName: file.name,
    sizeMB: parseFloat((file.size / (1024 * 1024)).toFixed(2)),
    formattedSize: file.formattedSize,
    category: file.category
  }));

  return (
    <div className="space-y-6">
      
      {/* Metric Cards Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Total Storage Scanned</p>
            <h3 className="text-2xl font-bold text-white glow-cyan mt-0.5">{formattedTotalSize}</h3>
            <p className="text-xs text-slate-400 mt-1">{totalFiles.toLocaleString()} files cataloged</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Files className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Duplicates Detected</p>
            <h3 className="text-2xl font-bold text-white glow-indigo mt-0.5">{duplicateFilesCount} files</h3>
            <p className="text-xs text-slate-400 mt-1">Cryptographic match</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Wasted Storage Space</p>
            <h3 className="text-2xl font-bold text-rose-400 mt-0.5">{formattedWasteSize}</h3>
            <p className="text-xs text-slate-400 mt-1">Recoverable via cleanup</p>
          </div>
        </div>

        <div className="glass-panel p-5 glass-card-hover flex items-center gap-4">
          <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">System Health</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-0.5">Optimal</h3>
            <p className="text-xs text-slate-400 mt-1">Real-time Java NIO Engine</p>
          </div>
        </div>

      </div>

      {/* Analytics Visual Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Storage Distribution Pie Chart */}
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ChartIcon className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">File Category Breakdown</h3>
            </div>
            <span className="text-xs text-slate-400">{pieData.length} categories active</span>
          </div>

          {pieData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4">
              <div className="h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ payload }) => {
                        if (payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-slate-900/95 border border-slate-800 p-3 rounded-lg text-xs shadow-xl">
                              <p className="font-bold text-white" style={{ color: CATEGORY_COLORS[data.name] }}>{data.name}</p>
                              <p className="text-slate-300 mt-1">Files: {data.count}</p>
                              <p className="text-slate-300">Size: {data.formattedSize}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend List */}
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-2">
                {pieData.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between text-xs bg-slate-900/50 p-2 rounded-lg border border-slate-800/50">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat.name] }} />
                      <span className="text-slate-200 font-medium">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-300 font-mono">{cat.formattedSize}</span>
                      <span className="text-slate-500 block text-[10px]">{cat.count} files</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-slate-400 text-sm">
              No scanned file data available yet. Run a directory scan to view breakdown.
            </div>
          )}
        </div>

        {/* Top 10 Largest Files Bar Chart */}
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-semibold text-white">Top 10 Largest Files</h3>
            </div>
            <button
              onClick={() => onNavigate('explorer')}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
            >
              View in Explorer <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {barData.length > 0 ? (
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <XAxis type="number" unit=" MB" stroke="#64748b" fontSize={11} />
                  <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={120} />
                  <Tooltip
                    content={({ payload }) => {
                      if (payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900/95 border border-slate-800 p-3 rounded-lg text-xs shadow-xl">
                            <p className="font-bold text-white mb-1">{data.fullName}</p>
                            <p className="text-cyan-400 font-mono">Size: {data.formattedSize}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="sizeMB" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-slate-400 text-sm">
              No large file statistics found.
            </div>
          )}
        </div>

      </div>

      {/* Quick Launcher Banner */}
      <div className="glass-panel p-6 bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-indigo-950/40 flex flex-col md:flex-row items-center justify-between gap-4 border border-cyan-500/20">
        <div>
          <h4 className="text-lg font-bold text-white">Ready to organize your disk space?</h4>
          <p className="text-xs text-slate-300 mt-1">
            Run a fast directory scan, auto-sort files into category subfolders, or clean duplicate copies with one click.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('scanner')}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-medium text-xs shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all flex items-center gap-2"
          >
            <FolderCheck className="w-4 h-4" />
            Launch Directory Scanner
          </button>
          <button
            onClick={() => onNavigate('duplicates')}
            className="px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-medium text-xs hover:border-rose-500/40 hover:text-rose-400 transition-all flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            Clean Duplicates ({duplicateFilesCount})
          </button>
        </div>
      </div>

    </div>
  );
}
