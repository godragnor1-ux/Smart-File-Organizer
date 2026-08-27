import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function NotificationToast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <div className={`p-4 rounded-xl glass-panel border flex items-center gap-3 shadow-2xl ${
        toast.type === 'error'
          ? 'border-rose-500/50 bg-rose-950/80 text-rose-200'
          : 'border-emerald-500/50 bg-emerald-950/80 text-emerald-200'
      }`}>
        {toast.type === 'error' ? <AlertCircle className="w-5 h-5 text-rose-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
        <div className="text-xs">
          <p className="font-bold text-white">{toast.title || (toast.type === 'error' ? 'Error' : 'Success')}</p>
          <p>{toast.message}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
