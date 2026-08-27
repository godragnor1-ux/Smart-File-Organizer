import React, { useState } from 'react';
import { JAVA_SNIPPETS } from '../utils/javaCodeSnippets';
import { Code2, Copy, Check, FileCode, Layers } from 'lucide-react';

export default function JavaCodeViewer() {
  const [selectedSnippet, setSelectedSnippet] = useState(JAVA_SNIPPETS[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Code2 className="w-4 h-4" /> Pure Java OOP Architecture
          </div>
          <h2 className="text-xl font-bold text-white">Object-Oriented Source Code Inspector</h2>
          <p className="text-xs text-slate-400 mt-1">
            Browse the core Java 17+ implementation classes (`FileItem.java`, `CategoryClassifier.java`, `DuplicateDetector.java`, `BatchRenamer.java`, `PatternSearchEngine.java`).
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-2 border border-white/10 transition cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
          <span>{copied ? 'Copied to Clipboard!' : 'Copy Active Java File'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* File Switcher Side Menu */}
        <div className="glass-panel p-4 rounded-2xl space-y-3">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Java Source Files</h3>

          <div className="space-y-1">
            {JAVA_SNIPPETS.map((snippet) => {
              const isSelected = selectedSnippet.id === snippet.id;

              return (
                <button
                  key={snippet.id}
                  onClick={() => setSelectedSnippet(snippet)}
                  className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono flex items-center gap-2.5 transition text-left cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-600/20 border border-cyan-500/40 text-cyan-300 font-semibold shadow-md shadow-cyan-600/10'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  <FileCode className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span className="truncate">{snippet.id}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <h4 className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" /> OOP Architecture Highlights
            </h4>
            <ul className="text-[11px] text-slate-400 space-y-1 list-disc pl-4 leading-relaxed">
              <li>Encapsulation & Data Transfer Objects (FileItem)</li>
              <li>Strategy Pattern for Rule Classification</li>
              <li>SHA-256 Digest MessageDigest Stream</li>
              <li>Regex Pattern Conversion & Matching</li>
            </ul>
          </div>
        </div>

        {/* Code Display Area */}
        <div className="lg:col-span-3 glass-panel p-6 rounded-2xl space-y-4 font-mono">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white">{selectedSnippet.title}</h3>
              <p className="text-[11px] text-slate-400 font-sans mt-0.5">{selectedSnippet.description}</p>
            </div>
            <span className="text-[11px] px-2.5 py-1 rounded bg-slate-900 text-cyan-400 border border-white/10">
              Java 17+ OOP
            </span>
          </div>

          {/* Syntax Highlight Box */}
          <div className="bg-slate-950 p-4 rounded-xl border border-white/10 overflow-x-auto text-xs text-slate-300 leading-relaxed max-h-[550px] overflow-y-auto">
            <pre>
              <code>{selectedSnippet.code}</code>
            </pre>
          </div>
        </div>

      </div>

    </div>
  );
}
