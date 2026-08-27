import React, { useState } from 'react';
import { formatBytes, CATEGORY_COLORS, INITIAL_CATEGORIES } from '../utils/sampleFileSystem';
import { 
  Folder, 
  FolderSync, 
  RotateCcw, 
  Check, 
  FileText, 
  Image as ImageIcon, 
  Music, 
  Video, 
  Archive, 
  Code, 
  Plus, 
  CheckCircle2,
  FolderOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function FileOrganizer({ files, setFiles, history, setHistory }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [categoryRules, setCategoryRules] = useState(INITIAL_CATEGORIES);
  const [newExtCategory, setNewExtCategory] = useState('Documents');
  const [newExtInput, setNewExtInput] = useState('');
  const [lastActionMessage, setLastActionMessage] = useState(null);

  // Category Icon Resolver
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Documents': return FileText;
      case 'Images': return ImageIcon;
      case 'Audio': return Music;
      case 'Videos': return Video;
      case 'Archives': return Archive;
      case 'Code': return Code;
      default: return Folder;
    }
  };

  // Preview how files will be reorganized
  const previewMoves = files.map(file => {
    const ext = file.extension;
    let targetCat = 'Others';
    for (const [cat, exts] of Object.entries(categoryRules)) {
      if (exts.includes(ext.toLowerCase())) {
        targetCat = cat;
        break;
      }
    }
    const targetFolder = `/Downloads/${targetCat}`;
    const newPath = `${targetFolder}/${file.name}`;
    const willMove = file.location !== targetFolder;
    return { ...file, targetCategory: targetCat, targetFolder, newPath, willMove };
  });

  const pendingMovesCount = previewMoves.filter(m => m.willMove).length;

  // Execute Reorganization
  const handleExecuteOrganize = () => {
    // Save state for undo
    setHistory(prev => [...prev, JSON.parse(JSON.stringify(files))]);

    const updatedFiles = previewMoves.map(m => ({
      ...m,
      category: m.targetCategory,
      location: m.targetFolder,
      path: m.newPath
    }));

    setFiles(updatedFiles);
    setShowPreviewModal(false);
    setLastActionMessage(`Successfully organized ${pendingMovesCount} files into category folders!`);
    
    // Trigger celebratory confetti
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    
    setTimeout(() => setLastActionMessage(null), 5000);
  };

  // Undo Last Movement
  const handleUndo = () => {
    if (history.length === 0) return;
    const previousState = history[history.length - 1];
    setHistory(prev => prev.slice(0, -1));
    setFiles(previousState);
    setLastActionMessage('Reverted file organization to previous state.');
    setTimeout(() => setLastActionMessage(null), 4000);
  };

  // Add Custom Extension Rule
  const handleAddExtension = (e) => {
    e.preventDefault();
    if (!newExtInput.trim()) return;
    const cleanExt = newExtInput.trim().toLowerCase().replace('.', '');
    
    setCategoryRules(prev => ({
      ...prev,
      [newExtCategory]: [...(prev[newExtCategory] || []), cleanExt]
    }));
    setNewExtInput('');
  };

  const filteredFiles = selectedCategory === 'ALL' 
    ? files 
    : files.filter(f => f.category === selectedCategory);

  return (
    <div className="space-y-6">
      
      {/* Action Header & Controls */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">Smart Auto-Categorizer</h2>
            {pendingMovesCount > 0 ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/30">
                {pendingMovesCount} files pending move
              </span>
            ) : (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Fully Organized
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Sorts files into designated target folders (<span className="font-mono text-slate-300">/Downloads/Documents</span>, <span className="font-mono text-slate-300">/Downloads/Images</span>, etc.) based on rule sets.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {history.length > 0 && (
            <button
              onClick={handleUndo}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 border border-white/10 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              Undo Last Move ({history.length})
            </button>
          )}

          <button
            onClick={() => setShowPreviewModal(true)}
            disabled={pendingMovesCount === 0}
            className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 transition cursor-pointer shadow-lg ${
              pendingMovesCount > 0 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25'
                : 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            <FolderSync className="w-4 h-4" />
            Organize Now ({pendingMovesCount})
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {lastActionMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{lastActionMessage}</span>
        </div>
      )}

      {/* Filter Tabs & Custom Rule Configurator */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Category Selector Side Menu */}
        <div className="glass-panel p-4 rounded-2xl space-y-4">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Categories</h3>

          <div className="space-y-1">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4" />
                <span>All Files</span>
              </div>
              <span className="font-mono text-xs opacity-75">{files.length}</span>
            </button>

            {Object.keys(INITIAL_CATEGORIES).map(cat => {
              const Icon = getCategoryIcon(cat);
              const count = files.filter(f => f.category === cat).length;
              const isSelected = selectedCategory === cat;
              const colorInfo = CATEGORY_COLORS[cat] || CATEGORY_COLORS.Others;

              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: isSelected ? '#fff' : colorInfo.hex }} />
                    <span>{cat}</span>
                  </div>
                  <span className="font-mono text-xs opacity-75">{count}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Extension Mapping Rule Adder */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Add Custom Extension Rule</h4>
            <form onSubmit={handleAddExtension} className="space-y-2">
              <select
                value={newExtCategory}
                onChange={(e) => setNewExtCategory(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                {Object.keys(INITIAL_CATEGORIES).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g. psd, log, apk"
                  value={newExtInput}
                  onChange={(e) => setNewExtInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* File Table Display */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              {selectedCategory === 'ALL' ? 'All Workspace Files' : `${selectedCategory} Files`}
              <span className="text-xs text-slate-400 ml-2">({filteredFiles.length} items)</span>
            </h3>
            <span className="text-xs text-slate-500 font-mono">Current Location: /Downloads/</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-medium">
                  <th className="py-2.5 px-3">File Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Current Location</th>
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredFiles.map((file) => {
                  const colorInfo = CATEGORY_COLORS[file.category] || CATEGORY_COLORS.Others;
                  const Icon = getCategoryIcon(file.category);
                  const isUnorganized = file.location === '/Downloads/Unorganized';

                  return (
                    <tr key={file.id} className="hover:bg-white/5 transition">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4 shrink-0" style={{ color: colorInfo.hex }} />
                          <span className="font-medium text-slate-200 text-xs truncate max-w-[220px]">{file.name}</span>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${colorInfo.bg} ${colorInfo.text} ${colorInfo.border}`}>
                          {file.category}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                        {file.location}
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-slate-300">
                        {formatBytes(file.size)}
                      </td>

                      <td className="py-3 px-3 text-right">
                        {isUnorganized ? (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Unorganized
                          </span>
                        ) : (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 inline-flex">
                            <Check className="w-3 h-3" /> Sorted
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Before & After Move Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl max-w-3xl w-full space-y-4 border border-blue-500/30 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold text-white">Reorganization Execution Plan</h3>
                <p className="text-xs text-slate-400">Review proposed target folder locations before moving files.</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono font-medium">
                {pendingMovesCount} Moves Pending
              </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-2">
              {previewMoves.filter(m => m.willMove).map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-slate-900/90 border border-white/5 text-xs flex items-center justify-between gap-4">
                  <div className="truncate flex-1">
                    <p className="font-semibold text-slate-200">{item.name}</p>
                    <p className="font-mono text-[11px] text-slate-500">Origin: {item.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-blue-400 font-mono text-[11px] block">Target: {item.targetFolder}</span>
                    <span className="text-[10px] text-slate-400">Category: {item.targetCategory}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteOrganize}
                className="px-5 py-2.5 rounded-xl text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 shadow-lg shadow-blue-600/30 transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Confirm & Execute Moves
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
