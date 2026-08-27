import React, { useState } from 'react';
import { Folder, Move, CheckCircle2, FileText, Image, Video, Music, Archive, Code, Binary, File } from 'lucide-react';

const DROP_FOLDERS = [
  { id: 'DOCUMENTS', name: 'Documents', color: 'border-blue-500/40 text-blue-400 bg-blue-950/20' },
  { id: 'IMAGES', name: 'Images', color: 'border-pink-500/40 text-pink-400 bg-pink-950/20' },
  { id: 'VIDEOS', name: 'Videos', color: 'border-purple-500/40 text-purple-400 bg-purple-950/20' },
  { id: 'AUDIO', name: 'Audio', color: 'border-amber-500/40 text-amber-400 bg-amber-950/20' },
  { id: 'ARCHIVES', name: 'Archives', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20' },
  { id: 'CODE', name: 'Code', color: 'border-cyan-500/40 text-cyan-400 bg-cyan-950/20' },
  { id: 'EXECUTABLES', name: 'Executables', color: 'border-rose-500/40 text-rose-400 bg-rose-950/20' },
];

export default function DragDropOrganizer({ files = [], onDropFileToFolder }) {
  const [draggedFile, setDraggedFile] = useState(null);
  const [dragOverFolder, setDragOverFolder] = useState(null);

  const handleDragStart = (file, e) => {
    setDraggedFile(file);
    e.dataTransfer.setData('text/plain', file.path);
  };

  const handleDragOver = (folderId, e) => {
    e.preventDefault();
    setDragOverFolder(folderId);
  };

  const handleDragLeave = () => {
    setDragOverFolder(null);
  };

  const handleDrop = (folderId, e) => {
    e.preventDefault();
    setDragOverFolder(null);
    if (draggedFile) {
      onDropFileToFolder(draggedFile, folderId);
      setDraggedFile(null);
    }
  };

  return (
    <div className="glass-panel p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Move className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-bold text-white">Drag & Drop Interactive File Sorter</h3>
        </div>
        <span className="text-xs text-slate-400">Drag any file and drop into target folder</span>
      </div>

      {/* Target Category Drop Zones */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {DROP_FOLDERS.map((folder) => {
          const isOver = dragOverFolder === folder.id;
          return (
            <div
              key={folder.id}
              onDragOver={(e) => handleDragOver(folder.id, e)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(folder.id, e)}
              className={`p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center transition-all ${folder.color} ${
                isOver ? 'scale-105 border-white bg-cyan-500/30 text-white shadow-xl' : 'hover:border-slate-600'
              }`}
            >
              <Folder className={`w-8 h-8 mb-1 ${isOver ? 'animate-bounce text-white' : ''}`} />
              <span className="text-xs font-bold font-mono">{folder.name}</span>
              <span className="text-[10px] opacity-70 mt-0.5">Drop Here</span>
            </div>
          );
        })}
      </div>

      {/* Draggable Scanned File Cards */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Draggable Files ({files.length})</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[300px] overflow-y-auto pr-1">
          {files.slice(0, 24).map((file, idx) => (
            <div
              key={file.id || idx}
              draggable
              onDragStart={(e) => handleDragStart(file, e)}
              className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 cursor-grab active:cursor-grabbing transition-all flex items-center justify-between"
            >
              <div className="flex items-center gap-2 truncate">
                <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="text-xs font-mono text-slate-200 truncate">{file.name}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono shrink-0 ml-2">{file.formattedSize}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
