import React from 'react';
import BatchRenameView from '../components/BatchRenameView';

export default function RenamePage({ files, onPreviewRename, onApplyRename, onUndoRename, onAutoSort }) {
  return (
    <div className="animate-in fade-in duration-300">
      <BatchRenameView
        files={files}
        onPreviewRename={onPreviewRename}
        onApplyRename={onApplyRename}
        onUndoRename={onUndoRename}
        onAutoSort={onAutoSort}
      />
    </div>
  );
}
