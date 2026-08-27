import React from 'react';
import { LayoutDashboard, FolderSearch, Files, Edit3, Search, HardDrive, Sparkles } from 'lucide-react';

export default function Sidebar({ activePage, setActivePage, backendOnline }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'scan', label: 'Scan Directory', icon: FolderSearch, badge: 'NIO' },
    { id: 'duplicates', label: 'Duplicates', icon: Files, badge: 'SHA-256' },
    { id: 'rename', label: 'Batch Rename', icon: Edit3, badge: 'Undo' },
    { id: 'search', label: 'Regex Search', icon: Search, badge: 'Index' },
  ];

  return (
    <aside className="w-64 bg-slate-950/90 border-r border-slate-800/80 flex flex-col justify-between p-4 min-h-screen sticky top-0">
      
      <div className="space-y-6">
        {/* Logo Brand Header */}
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-lg shadow-cyan-500/20">
            <HardDrive className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">Smart File Organizer</h1>
            <p className="text-[11px] text-slate-400">Full-Stack React App</p>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1">
          <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Navigation</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-md uppercase ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Backend Status Card */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">Backend API</span>
          <span className={`w-2 h-2 rounded-full ${backendOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'}`} />
        </div>
        <p className="text-[11px] text-slate-400">
          {backendOnline ? 'Spring Boot REST Connected' : 'Standalone Mode Active'}
        </p>
      </div>

    </aside>
  );
}
