import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-xl border shadow-2xl backdrop-blur-md transition-all animate-bounce-short text-xs ${
              isSuccess
                ? 'bg-[#00E676]/15 border-[#00E676]/40 text-[#00E676]'
                : isWarning
                ? 'bg-[#FFB800]/15 border-[#FFB800]/40 text-[#FFB800]'
                : isError
                ? 'bg-[#FF3366]/15 border-[#FF3366]/40 text-[#FF3366]'
                : 'bg-[#15223a]/90 border-[#25395e] text-gray-200'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-[#00E676]" />}
              {isWarning && <AlertTriangle className="w-4 h-4 text-[#FFB800]" />}
              {isError && <XCircle className="w-4 h-4 text-[#FF3366]" />}
              {!isSuccess && !isWarning && !isError && <Info className="w-4 h-4 text-[#00E5FF]" />}
            </div>

            <div className="flex-1 font-mono text-[11px] leading-relaxed">
              {toast.text}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-white p-0.5 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
