import React, { useState } from 'react';
import { 
  FolderKanban, 
  Check, 
  AlertTriangle, 
  Type, 
  Hash, 
  Search, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function BatchRenamer({ files, setFiles }) {
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [caseTransform, setCaseTransform] = useState('NONE'); // NONE, LOWER, UPPER, TITLE
  const [enableSeq, setEnableSeq] = useState(false);
  const [seqPattern, setSeqPattern] = useState('_{n}');
  const [startCounter, setStartCounter] = useState(1);
  const [selectedFileIds, setSelectedFileIds] = useState(files.map(f => f.id));
  const [lastActionMessage, setLastActionMessage] = useState(null);

  // Helper for Title Case
  const toTitleCase = (str) => {
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  };

  // Compute live rename previews & check for collisions
  let currentCounter = parseInt(startCounter) || 1;
  const renameResults = files.map((file) => {
    const isSelected = selectedFileIds.includes(file.id);
    if (!isSelected) {
      return { file, newName: file.name, isChanged: false, collision: false };
    }

    let nameParts = file.name.split('.');
    let ext = nameParts.length > 1 ? nameParts.pop() : '';
    let baseName = nameParts.join('.');

    // 1. Find & Replace
    if (findText) {
      baseName = baseName.split(findText).join(replaceText);
    }

    // 2. Case Transform
    if (caseTransform === 'LOWER') baseName = baseName.toLowerCase();
    else if (caseTransform === 'UPPER') baseName = baseName.toUpperCase();
    else if (caseTransform === 'TITLE') baseName = toTitleCase(baseName);

    // 3. Prefix & Suffix
    baseName = `${prefix}${baseName}${suffix}`;

    // 4. Sequential Counter
    if (enableSeq) {
      const numStr = String(currentCounter).padStart(3, '0');
      const seqStr = seqPattern.replace('{n}', numStr);
      baseName += seqStr;
      currentCounter += 1;
    }

    const newFullName = ext ? `${baseName}.${ext}` : baseName;
    const isChanged = newFullName !== file.name;

    return { file, newName: newFullName, isChanged, collision: false };
  });

  // Check collision among new names
  const nameCounts = {};
  renameResults.forEach(res => {
    nameCounts[res.newName] = (nameCounts[res.newName] || 0) + 1;
  });
  renameResults.forEach(res => {
    if (nameCounts[res.newName] > 1) {
      res.collision = true;
    }
  });

  const hasCollisions = renameResults.some(r => r.collision);
  const changedCount = renameResults.filter(r => r.isChanged).length;

  // Apply Renaming
  const handleApplyRename = () => {
    if (hasCollisions) return;
    
    const updatedFiles = files.map(f => {
      const match = renameResults.find(r => r.file.id === f.id);
      if (match && match.isChanged) {
        const newPath = `${f.location}/${match.newName}`;
        return { ...f, name: match.newName, path: newPath };
      }
      return f;
    });

    setFiles(updatedFiles);
    setLastActionMessage(`Successfully batch renamed ${changedCount} files!`);
    confetti({ particleCount: 60, spread: 50, origin: { y: 0.7 } });
    setTimeout(() => setLastActionMessage(null), 4000);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedFileIds(files.map(f => f.id));
    } else {
      setSelectedFileIds([]);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-indigo-500/20">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <FolderKanban className="w-4 h-4" /> Batch Rename Engine
          </div>
          <h2 className="text-xl font-bold text-white">Rule-Based Bulk File Renamer</h2>
          <p className="text-xs text-slate-400 mt-1">
            Define dynamic prefix, suffix, regex replace, case adjustments, and sequential index templates with live collision check.
          </p>
        </div>

        <button
          onClick={handleApplyRename}
          disabled={changedCount === 0 || hasCollisions}
          className={`px-5 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 transition cursor-pointer shadow-lg ${
            changedCount > 0 && !hasCollisions
              ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-indigo-500/25'
              : 'bg-slate-800 text-slate-500 border border-white/5 cursor-not-allowed'
          }`}
        >
          <Check className="w-4 h-4" />
          Apply Rename ({changedCount})
        </button>
      </div>

      {/* Success Notification */}
      {lastActionMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{lastActionMessage}</span>
        </div>
      )}

      {/* Collision Alert Banner */}
      {hasCollisions && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>Name Collision Detected! Two or more files will end up with identical names. Modify your pattern rules to fix.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Rule Builder Panel */}
        <div className="glass-panel p-6 rounded-2xl space-y-5">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Renaming Rules & Pattern Builder
          </h3>

          {/* Prefix & Suffix */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-400 font-medium block mb-1">Prefix</label>
              <input
                type="text"
                placeholder="e.g. Doc_"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 font-medium block mb-1">Suffix</label>
              <input
                type="text"
                placeholder="e.g. _v2"
                value={suffix}
                onChange={(e) => setSuffix(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Find & Replace */}
          <div className="space-y-2">
            <label className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
              <Search className="w-3 h-3 text-slate-400" /> Find & Replace Substring
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Find text..."
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <input
                type="text"
                placeholder="Replace with..."
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {/* Case Transformation */}
          <div className="space-y-1.5">
            <label className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
              <Type className="w-3 h-3 text-slate-400" /> Text Case Formatting
            </label>
            <select
              value={caseTransform}
              onChange={(e) => setCaseTransform(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="NONE">Keep Original Case</option>
              <option value="LOWER">lowercase (e.g. document_file)</option>
              <option value="UPPER">UPPERCASE (e.g. DOCUMENT_FILE)</option>
              <option value="TITLE">Title Case (e.g. Document File)</option>
            </select>
          </div>

          {/* Sequential Index Numbering */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] text-slate-300 font-semibold flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-indigo-400" /> Enable Sequential Counter
              </label>
              <input
                type="checkbox"
                checked={enableSeq}
                onChange={(e) => setEnableSeq(e.target.checked)}
                className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
              />
            </div>

            {enableSeq && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">Pattern (use `{`{n}`}`)</label>
                  <input
                    type="text"
                    value={seqPattern}
                    onChange={(e) => setSeqPattern(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5 font-mono">Start Count</label>
                  <input
                    type="number"
                    value={startCounter}
                    onChange={(e) => setStartCounter(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-200 font-mono"
                  />
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Live Side-by-Side Diff Table */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Live Diff Preview</h3>
            <span className="text-xs text-slate-400 font-mono">
              {changedCount} of {files.length} items modified
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-medium">
                  <th className="py-2.5 px-3 w-8">
                    <input
                      type="checkbox"
                      checked={selectedFileIds.length === files.length}
                      onChange={handleSelectAll}
                      className="w-3.5 h-3.5 rounded accent-indigo-600 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-3">Original Name</th>
                  <th className="py-2.5 px-3">New Name Preview</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {renameResults.map(({ file, newName, isChanged, collision }) => {
                  const isChecked = selectedFileIds.includes(file.id);

                  return (
                    <tr 
                      key={file.id} 
                      className={`hover:bg-white/5 transition ${
                        collision ? 'bg-rose-500/10' : isChanged ? 'bg-indigo-500/5' : ''
                      }`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFileIds(prev => [...prev, file.id]);
                            } else {
                              setSelectedFileIds(prev => prev.filter(id => id !== file.id));
                            }
                          }}
                          className="w-3.5 h-3.5 rounded accent-indigo-600 cursor-pointer"
                        />
                      </td>

                      <td className="py-3 px-3 text-slate-300 truncate max-w-[200px]">
                        {file.name}
                      </td>

                      <td className="py-3 px-3">
                        {isChanged ? (
                          <span className="text-indigo-300 font-semibold truncate max-w-[220px] block">
                            {newName}
                          </span>
                        ) : (
                          <span className="text-slate-500">{file.name}</span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-right">
                        {collision ? (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-sans border border-rose-500/30">
                            Conflict
                          </span>
                        ) : isChanged ? (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-300 font-sans border border-indigo-500/30">
                            Modified
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-sans">Unchanged</span>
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

    </div>
  );
}
