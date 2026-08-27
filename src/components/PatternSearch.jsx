import React, { useState } from 'react';
import { formatBytes, CATEGORY_COLORS } from '../utils/sampleFileSystem';
import { 
  Search, 
  Filter, 
  Code, 
  FileText, 
  Trash2, 
  FolderOpen
} from 'lucide-react';

export default function PatternSearch({ files, setFiles }) {
  const [searchTerm, setSearchTerm] = useState('*.pdf');
  const [isRegex, setIsRegex] = useState(false);
  const [selectedExtension, setSelectedExtension] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [minSizeMB, setMinSizeMB] = useState(0);

  // Convert wildcard (* and ?) to Regex pattern
  const convertWildcardToRegex = (wildcard) => {
    let regexStr = '^';
    for (let i = 0; i < wildcard.length; i++) {
      const c = wildcard.charAt(i);
      if (c === '*') regexStr += '.*';
      else if (c === '?') regexStr += '.';
      else if (['.', '\\', '+', '^', '$', '(', ')', '[', ']', '{', '}', '|'].includes(c)) {
        regexStr += '\\' + c;
      } else {
        regexStr += c;
      }
    }
    return regexStr + '$';
  };

  // Perform search filtering
  const searchResults = files.filter(file => {
    // 1. Extension filter
    if (selectedExtension !== 'ALL' && file.extension.toLowerCase() !== selectedExtension.toLowerCase()) {
      return false;
    }

    // 2. Category filter
    if (selectedCategory !== 'ALL' && file.category !== selectedCategory) {
      return false;
    }

    // 3. Minimum Size filter
    const minSizeBytes = minSizeMB * 1024 * 1024;
    if (file.size < minSizeBytes) {
      return false;
    }

    // 4. Pattern / Regex match on file name
    if (searchTerm.trim() !== '') {
      try {
        const patternStr = isRegex ? searchTerm : convertWildcardToRegex(searchTerm);
        const regex = new RegExp(patternStr, 'i');
        return regex.test(file.name);
      } catch (err) {
        // Fallback simple includes search if invalid regex
        return file.name.toLowerCase().includes(searchTerm.toLowerCase());
      }
    }

    return true;
  });

  const handleDeleteSingleFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-cyan-500/20">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Search className="w-4 h-4" /> Pattern Search Engine
          </div>
          <h2 className="text-xl font-bold text-white">Multi-Filter & Regex Query Engine</h2>
          <p className="text-xs text-slate-400 mt-1">
            Search files across target directories using wildcard patterns (`*.pdf`, `report_*`), Regular Expressions, extension matching, and size limits.
          </p>
        </div>
      </div>

      {/* Query Builder & Search Controls */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={isRegex ? 'Enter Regex e.g. ^IMG_.*\\.jpg$' : 'Enter Wildcard pattern e.g. *.pdf or doc_*'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>

          {/* Regex vs Wildcard Toggle */}
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-white/10 shrink-0">
            <button
              onClick={() => setIsRegex(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                !isRegex ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Wildcard (*, ?)
            </button>
            <button
              onClick={() => setIsRegex(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1 ${
                isRegex ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" /> Regex
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-white/10 text-xs">
          
          {/* Extension Filter Pills */}
          <div>
            <label className="text-[11px] text-slate-400 font-medium block mb-1.5">Extension Filter</label>
            <select
              value={selectedExtension}
              onChange={(e) => setSelectedExtension(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="ALL">All Extensions</option>
              <option value="pdf">.pdf (Documents)</option>
              <option value="docx">.docx (Documents)</option>
              <option value="jpg">.jpg (Images)</option>
              <option value="png">.png (Images)</option>
              <option value="java">.java (Code)</option>
              <option value="zip">.zip (Archives)</option>
              <option value="mp4">.mp4 (Videos)</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-[11px] text-slate-400 font-medium block mb-1.5">Category Filter</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Documents">Documents</option>
              <option value="Images">Images</option>
              <option value="Audio">Audio</option>
              <option value="Videos">Videos</option>
              <option value="Archives">Archives</option>
              <option value="Code">Code</option>
              <option value="Executables">Executables</option>
            </select>
          </div>

          {/* Min Size Slider */}
          <div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium mb-1.5">
              <span>Min File Size:</span>
              <span className="font-mono text-cyan-400 font-bold">{minSizeMB} MB</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={minSizeMB}
              onChange={(e) => setMinSizeMB(Number(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

        </div>

      </div>

      {/* Search Results Table */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Filter className="w-4 h-4 text-cyan-400" /> Search Results Matches
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {searchResults.length} of {files.length} files matched
          </span>
        </div>

        {searchResults.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs space-y-2">
            <FileText className="w-8 h-8 mx-auto text-slate-600" />
            <p>No files matched your search criteria.</p>
            <p className="text-[11px] text-slate-500">Try loosening your search term or pattern filters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-medium">
                  <th className="py-2.5 px-3">File Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Directory Path</th>
                  <th className="py-2.5 px-3">Size</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {searchResults.map((file) => {
                  const colorInfo = CATEGORY_COLORS[file.category] || CATEGORY_COLORS.Others;

                  return (
                    <tr key={file.id} className="hover:bg-white/5 transition">
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-200 text-xs font-mono">{file.name}</span>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${colorInfo.bg} ${colorInfo.text} ${colorInfo.border}`}>
                          {file.category}
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400 flex items-center gap-1">
                        <FolderOpen className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate max-w-[260px]">{file.path}</span>
                      </td>

                      <td className="py-3 px-3 font-mono text-[11px] text-slate-300">
                        {formatBytes(file.size)}
                      </td>

                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleDeleteSingleFile(file.id)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition cursor-pointer"
                          title="Delete File"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
