import React from 'react';
import { useData } from '../context/DataContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastNotification: React.FC = () => {
  const { notification, notify } = useData();

  if (!notification) return null;

  const isSuccess = notification.type === 'success';
  const isError = notification.type === 'error';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full px-4 animate-in slide-in-from-bottom-5 duration-300">
      <div
        className={`p-4 rounded-lg shadow-2xl border backdrop-blur-md flex items-start gap-3 text-sm ${
          isSuccess
            ? 'bg-[#0E150D]/95 border-emerald-500/50 text-emerald-200'
            : isError
            ? 'bg-[#180A0A]/95 border-red-500/50 text-red-200'
            : 'bg-[#121212]/95 border-[#D4AF37]/50 text-[#F5D76E]'
        }`}
      >
        <div className="shrink-0 mt-0.5">
          {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {isError && <AlertCircle className="w-5 h-5 text-red-400" />}
          {!isSuccess && !isError && <Info className="w-5 h-5 text-[#D4AF37]" />}
        </div>
        <div className="flex-1 font-medium leading-relaxed">{notification.message}</div>
        <button
          onClick={() => notify('', 'info')}
          className="shrink-0 p-1 rounded hover:bg-white/10 text-neutral-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
