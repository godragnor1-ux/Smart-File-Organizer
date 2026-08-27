import React from 'react';
import FileExplorerView from '../components/FileExplorerView';

export default function SearchPage({ files }) {
  return (
    <div className="animate-in fade-in duration-300">
      <FileExplorerView files={files} />
    </div>
  );
}
