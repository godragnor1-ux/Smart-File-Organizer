import React from 'react';
import { FileText, Image, Video, Music, Archive, Code, Binary, File, Info } from 'lucide-react';

const CATEGORY_ICONS = {
  DOCUMENTS: FileText,
  IMAGES: Image,
  VIDEOS: Video,
  AUDIO: Music,
  ARCHIVES: Archive,
  CODE: Code,
  EXECUTABLES: Binary,
  OTHER: File,
};

export default function FileCard({ file, onSelect, actionButton }) {
  const IconComponent = CATEGORY_ICONS[file.category] || File;

  return (
    <div className="glass-panel p-4 glass-card-hover flex flex-col justify-between space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
          <IconComponent className="w-5 h-5" />
        </div>
        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          {file.category}
        </span>
      </div>

      <div>
        <h4 className="text-xs font-bold text-white font-mono truncate max-w-[200px]" title={file.name}>
          {file.name}
        </h4>
        <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5 max-w-[220px]" title={file.path}>
          {file.path}
        </p>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
        <span className="font-mono text-slate-200">{file.formattedSize}</span>
        {actionButton ? actionButton : (
          <button
            onClick={() => onSelect && onSelect(file)}
            className="p-1 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-all"
            title="Inspect Details"
          >
            <Info className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
