import React, { useState, useMemo } from 'react';
import { Search, Filter, LayoutGrid, List, ArrowUpDown, Info, X, FileText, Image, Video, Music, Archive, Code, Binary, File } from 'lucide-react';
import FolderTree from './FolderTree';
import FileCard from './FileCard';

const CATEGORIES = ['ALL', 'DOCUMENTS', 'IMAGES', 'VIDEOS', 'AUDIO', 'ARCHIVES', 'CODE', 'EXECUTABLES', 'OTHER'];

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

export default function FileExplorerView({ files = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegex, setIsRegex] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedFolder, setSelectedFolder] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [sortBy, setSortBy] = useState('size-desc'); // 'size-desc', 'size-asc', 'name-asc', 'date-desc'
  const [selectedFile, setSelectedFile] = useState(null);

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      // Folder filter
      if (selectedFolder !== 'ALL' && !file.path.startsWith(selectedFolder)) {
        return false;
      }

      // Category filter
      if (selectedCategory !== 'ALL' && file.category !== selectedCategory) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        if (isRegex) {
          try {
            const regex = new RegExp(searchQuery, 'i');
            return regex.test(file.name) || regex.test(file.path);
          } catch (e) {
            return file.name.toLowerCase().includes(searchQuery.toLowerCase());
          }
        } else {
          const query = searchQuery.toLowerCase();
          return file.name.toLowerCase().includes(query) || file.path.toLowerCase().includes(query);
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'size-desc') return b.size - a.size;
      if (sortBy === 'size-asc') return a.size - b.size;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'date-desc' && a.lastModified && b.lastModified) {
        return new Date(b.lastModified) - new Date(a.lastModified);
      }
      return 0;
    });
  }, [files, searchQuery, isRegex, selectedCategory, selectedFolder, sortBy]);

  return (
    <div className="space-y-6">
      
      {/* Search & Filtering Header Control Panel */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Search className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">File Explorer & Regex Search</h2>
              <p className="text-xs text-slate-400">Interactive directory tree, grid/list layout, category filters, and regex pattern search</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle (Grid / List) */}
            <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg text-xs transition-all ${
                  viewMode === 'grid' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg text-xs transition-all ${
                  viewMode === 'list' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            {/* Regex Mode Toggle */}
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isRegex}
                onChange={(e) => setIsRegex(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-800 text-indigo-500 focus:ring-0"
              />
              <span className="font-semibold text-indigo-400">Regex Mode</span>
            </label>
          </div>
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRegex ? "Regex pattern e.g. ^report_.*\\.(pdf|docx)$" : "Search by filename or path..."}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 font-mono"
          />
          <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3.5 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2">
          <span className="text-xs text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-500" /> Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort & Metrics Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs text-slate-400">
          <span>Found <strong className="text-white">{filteredFiles.length}</strong> matching files</span>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none"
            >
              <option value="size-desc">Size (Largest first)</option>
              <option value="size-asc">Size (Smallest first)</option>
              <option value="name-asc">Name (A-Z)</option>
              <option value="date-desc">Date (Newest first)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Main Layout Grid: Folder Tree Sidebar + File List/Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Left Column: Interactive Folder Tree */}
        <div className="md:col-span-1">
          <FolderTree
            files={files}
            selectedFolder={selectedFolder}
            onSelectFolder={setSelectedFolder}
          />
        </div>

        {/* Right Column: Files Grid or List */}
        <div className="md:col-span-3">
          
          {filteredFiles.length > 0 ? (
            viewMode === 'grid' ? (
              /* Grid View Mode */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFiles.map((file, idx) => (
                  <FileCard
                    key={file.id || idx}
                    file={file}
                    onSelect={setSelectedFile}
                  />
                ))}
              </div>
            ) : (
              /* List View Mode (Table) */
              <div className="glass-panel p-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Type</th>
                        <th className="p-3">File Name</th>
                        <th className="p-3">Category</th>
                        <th className="p-3">Size</th>
                        <th className="p-3">Last Modified</th>
                        <th className="p-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {filteredFiles.map((file, idx) => {
                        const IconComponent = CATEGORY_ICONS[file.category] || File;
                        return (
                          <tr key={file.id || idx} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 text-indigo-400">
                              <IconComponent className="w-4 h-4" />
                            </td>
                            <td className="p-3 font-semibold text-white max-w-[200px] truncate" title={file.name}>
                              {file.name}
                            </td>
                            <td className="p-3">
                              <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium text-[10px]">
                                {file.category}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-slate-200">{file.formattedSize}</td>
                            <td className="p-3 text-slate-400 font-mono">
                              {file.lastModified ? new Date(file.lastModified).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => setSelectedFile(file)}
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-indigo-400 hover:bg-slate-700 transition-all"
                                title="View Details"
                              >
                                <Info className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : (
            <div className="glass-panel p-12 flex flex-col items-center justify-center text-slate-400 text-sm">
              <Search className="w-10 h-10 text-slate-600 mb-2" />
              <p>No matching files found in the selected folder/query.</p>
            </div>
          )}

        </div>

      </div>

      {/* File Details Drawer Modal */}
      {selectedFile && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-lg w-full space-y-4 border border-indigo-500/30 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                File Details
              </h3>
              <button
                onClick={() => setSelectedFile(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold uppercase">File Name</span>
                <p className="text-white font-mono text-sm break-all">{selectedFile.name}</p>
              </div>
              <div>
                <span className="text-slate-400 block font-semibold uppercase">Absolute Path</span>
                <p className="text-slate-300 font-mono break-all bg-slate-900 p-2 rounded-lg border border-slate-800">
                  {selectedFile.path}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block font-semibold uppercase">Category</span>
                  <p className="text-indigo-400 font-semibold">{selectedFile.category}</p>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase">File Size</span>
                  <p className="text-white font-mono">{selectedFile.formattedSize}</p>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase">MIME Type</span>
                  <p className="text-slate-300 font-mono">{selectedFile.mimeType || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-400 block font-semibold uppercase">Extension</span>
                  <p className="text-slate-300 font-mono">{selectedFile.extension || 'None'}</p>
                </div>
              </div>

              {selectedFile.sha256Hash && (
                <div>
                  <span className="text-slate-400 block font-semibold uppercase">SHA-256 Digest</span>
                  <p className="text-slate-400 font-mono text-[10px] break-all bg-slate-950 p-2 rounded-lg border border-slate-900">
                    {selectedFile.sha256Hash}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedFile(null)}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
