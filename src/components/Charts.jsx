import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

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

export function CategoryPieChart({ categoryData = {} }) {
  const pieData = Object.entries(categoryData).map(([name, stat]) => ({
    name,
    value: stat.totalBytes || stat.bytes || 0,
    count: stat.fileCount || stat.count || 0,
    formattedSize: stat.formattedSize || '0 B'
  })).filter(item => item.value > 0);

  if (pieData.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-slate-500 text-xs">
        No category breakdown data available. Run a scan to populate charts.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4">
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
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

      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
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
  );
}

export function LargestFilesBarChart({ topFiles = [] }) {
  const barData = topFiles.map(file => ({
    name: file.name.length > 20 ? file.name.substring(0, 18) + '...' : file.name,
    fullName: file.name,
    sizeMB: parseFloat((file.size / (1024 * 1024)).toFixed(2)),
    formattedSize: file.formattedSize,
  }));

  if (barData.length === 0) {
    return (
      <div className="h-[200px] flex items-center justify-center text-slate-500 text-xs">
        No large file statistics found.
      </div>
    );
  }

  return (
    <div className="h-[220px]">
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
  );
}
