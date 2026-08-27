import React from 'react';
import DuplicatesView from '../components/DuplicatesView';

export default function DuplicatesPage({ duplicates, onDeleteDuplicates, onRefreshDuplicates, isLoading }) {
  return (
    <div className="animate-in fade-in duration-300">
      <DuplicatesView
        duplicates={duplicates}
        onDeleteDuplicates={onDeleteDuplicates}
        onRefreshDuplicates={onRefreshDuplicates}
        isLoading={isLoading}
      />
    </div>
  );
}
