import React, { useState, useMemo } from 'react';
import { Folder, FolderOpen, ChevronRight, ChevronDown, HardDrive } from 'lucide-react';

export default function FolderTree({ files = [], selectedFolder, onSelectFolder }) {
  const [expandedFolders, setExpandedFolders] = useState(new Set(['/']));

  // Build folder hierarchy tree from file paths
  const folderTree = useMemo(() => {
    const root = { name: 'Root', path: '/', children: {}, fileCount: 0 };

    files.forEach((file) => {
      const parts = file.path.split('/').filter(Boolean);
      let current = root;
      let currentPath = '';

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        currentPath += '/' + part;
        if (!current.children[part]) {
          current.children[part] = {
            name: part,
            path: currentPath,
            children: {},
            fileCount: 0
          };
        }
        current = current.children[part];
        current.fileCount++;
      }
    });

    return root;
  }, [files]);

  const toggleExpand = (path, e) => {
    e.stopPropagation();
    const next = new Set(expandedFolders);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    setExpandedFolders(next);
  };

  const renderTreeNode = (node) => {
    const isExpanded = expandedFolders.has(node.path);
    const isSelected = selectedFolder === node.path;
    const childKeys = Object.keys(node.children);

    return (
      <div key={node.path} className="select-none">
        <div
          onClick={() => onSelectFolder(node.path)}
          className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all ${
            isSelected
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-1.5 truncate">
            {childKeys.length > 0 ? (
              <button
                onClick={(e) => toggleExpand(node.path, e)}
                className="p-0.5 text-slate-400 hover:text-white"
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="w-3.5" />
            )}
            {isExpanded ? (
              <FolderOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span className="truncate">{node.name}</span>
          </div>

          <span className="text-[10px] text-slate-500 font-sans ml-2">{node.fileCount}</span>
        </div>

        {isExpanded && childKeys.length > 0 && (
          <div className="pl-3.5 mt-0.5 border-l border-slate-800/80 space-y-0.5">
            {childKeys.map((key) => renderTreeNode(node.children[key]))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="glass-panel p-4 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Directory Tree</h3>
        </div>
        {selectedFolder !== 'ALL' && (
          <button
            onClick={() => onSelectFolder('ALL')}
            className="text-[10px] text-cyan-400 hover:underline font-medium"
          >
            Show All
          </button>
        )}
      </div>

      <div className="max-h-[400px] overflow-y-auto space-y-0.5 pr-1">
        <div
          onClick={() => onSelectFolder('ALL')}
          className={`flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-mono cursor-pointer transition-all ${
            selectedFolder === 'ALL'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-cyan-400" />
            <span>All Folders</span>
          </div>
          <span className="text-[10px] text-slate-500">{files.length}</span>
        </div>

        {Object.keys(folderTree.children).map((key) => renderTreeNode(folderTree.children[key]))}
      </div>
    </div>
  );
}
