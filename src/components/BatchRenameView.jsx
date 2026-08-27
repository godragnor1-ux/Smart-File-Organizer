import React, { useState } from 'react';
import { Edit3, Eye, CheckCircle2, AlertTriangle, ArrowRight, FolderOutput, RotateCcw } from 'lucide-react';

export default function BatchRenameView({ files = [], onPreviewRename, onApplyRename, onUndoRename, onAutoSort }) {
  const [prefix, setPrefix] = useState('DOC_');
  const [suffix, setSuffix] = useState('');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [enableSequential, setEnableSequential] = useState(true);
  const [sequencePattern, setSequencePattern] = useState('_{n}');
  const [startSequence, setStartSequence] = useState(1);
  const [previews, setPreviews] = useState([]);
  const [lastBatchId, setLastBatchId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Trigger live dry-run preview
  const handleGeneratePreview = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const filePaths = files.map(f => f.path);
      const results = await onPreviewRename({
        filePaths,
        prefix,
        suffix,
        findText,
        replaceText,
        enableSequential,
        sequencePattern,
        startSequence,
        dryRun: true
      });
      setPreviews(results || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Apply batch rename execution
  const handleApplyRename = async () => {
    if (files.length === 0) return;
    if (!window.confirm(`Execute batch rename on ${files.length} file(s)?`)) return;
    setIsProcessing(true);
    try {
      const filePaths = files.map(f => f.path);
      const res = await onApplyRename({
        filePaths,
        prefix,
        suffix,
        findText,
        replaceText,
        enableSequential,
        sequencePattern,
        startSequence,
        dryRun: false
      });
      if (res && res.batchId) {
        setLastBatchId(res.batchId);
        setPreviews(res.results || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Undo / Rollback last batch rename
  const handleUndoRename = async () => {
    if (!window.confirm("Are you sure you want to undo the last batch rename and restore original filenames?")) return;
    setIsProcessing(true);
    try {
      await onUndoRename(lastBatchId);
      setLastBatchId(null);
      setPreviews([]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  // Auto-sort into Category Folders
  const handleAutoSort = async (dryRun = true) => {
    setIsProcessing(true);
    try {
      const filePaths = files.map(f => f.path);
      const results = await onAutoSort({
        filePaths,
        createCategoryFolders: true,
        dryRun
      });
      setPreviews(results || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Edit3 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Batch Renamer & Undo Rollback Engine</h2>
            <p className="text-xs text-slate-400">Transform file names using patterns (prefix, suffix, numbering) with instant undo rollback safety</p>
          </div>
        </div>

        {/* Undo Rollback Action Button */}
        {lastBatchId && (
          <button
            onClick={handleUndoRename}
            disabled={isProcessing}
            className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/30 transition-all flex items-center gap-2 animate-pulse"
          >
            <RotateCcw className="w-4 h-4" />
            Undo Last Batch Rename
          </button>
        )}
      </div>

      {/* Rule Builder Form */}
      <div className="glass-panel p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider text-slate-300">Rule Parameters</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Prefix</label>
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              placeholder="e.g. DOC_"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Suffix</label>
            <input
              type="text"
              value={suffix}
              onChange={(e) => setSuffix(e.target.value)}
              placeholder="e.g. _FINAL"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Sequence Pattern ({`{n}`})</label>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableSequential}
                  onChange={(e) => setEnableSequential(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-800 text-cyan-500"
                />
                Seq
              </label>
              <input
                type="text"
                value={sequencePattern}
                onChange={(e) => setSequencePattern(e.target.value)}
                disabled={!enableSequential}
                placeholder="_{n}"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500 disabled:opacity-40"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Find Substring</label>
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Text to replace..."
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Replace With</label>
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replacement text..."
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-xs font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Action Triggers */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-3">
            <button
              onClick={handleGeneratePreview}
              disabled={isProcessing || files.length === 0}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-cyan-400 font-semibold text-xs hover:bg-slate-800 hover:border-cyan-500 transition-all flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Generate Dry-Run Preview
            </button>
            <button
              onClick={() => handleAutoSort(true)}
              disabled={isProcessing || files.length === 0}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-indigo-400 font-semibold text-xs hover:bg-slate-800 hover:border-indigo-500 transition-all flex items-center gap-2"
            >
              <FolderOutput className="w-4 h-4" />
              Preview Category Auto-Sort
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => handleAutoSort(false)}
              disabled={isProcessing || files.length === 0}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/20"
            >
              Execute Category Auto-Sort
            </button>
            <button
              onClick={handleApplyRename}
              disabled={isProcessing || files.length === 0}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Apply Batch Rename
            </button>
          </div>
        </div>

      </div>

      {/* Live Side-by-Side Preview Table */}
      <div className="glass-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            Before / After Transformation Table ({previews.length || files.length})
          </h3>
          <span className="text-xs text-slate-400">Dry-run safety validation</span>
        </div>

        {previews.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Original Name</th>
                  <th className="p-3 text-center">Transform</th>
                  <th className="p-3">New Target Name</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {previews.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono text-slate-300 max-w-[200px] truncate" title={item.originalName}>
                      {item.originalName}
                    </td>
                    <td className="p-3 text-center text-cyan-400">
                      <ArrowRight className="w-4 h-4 mx-auto" />
                    </td>
                    <td className="p-3 font-mono font-semibold text-cyan-300 max-w-[220px] truncate" title={item.newName}>
                      {item.newName}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.hasConflict
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {item.statusMessage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-[200px] flex flex-col items-center justify-center text-slate-400 text-sm">
            <Edit3 className="w-10 h-10 text-slate-600 mb-2" />
            <p>Click "Generate Dry-Run Preview" above to inspect renaming transformation.</p>
          </div>
        )}
      </div>

    </div>
  );
}
