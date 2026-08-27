import React from 'react';
import ScannerView from '../components/ScannerView';

export default function ScanPage({ onStartScan, isScanning, lastJob, scannedFiles }) {
  return (
    <div className="animate-in fade-in duration-300">
      <ScannerView
        onStartScan={onStartScan}
        isScanning={isScanning}
        lastJob={lastJob}
        scannedFiles={scannedFiles}
      />
    </div>
  );
}
