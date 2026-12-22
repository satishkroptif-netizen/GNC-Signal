import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div
      className="fixed bottom-20 sm:bottom-5 right-3 sm:right-5 z-[70] flex flex-col gap-2.5 max-w-sm pointer-events-none"
      aria-live="polite"
      aria-atomic="false"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-xl border shadow-2xl backdrop-blur-md transition-all animate-bounce-short motion-reduce:animate-none text-xs ${
              isSuccess
                ? 'bg-[#0b2419] border-[#00E676]/50 text-[#B9F6D2]'
                : isWarning
                ? 'bg-[#2a2110] border-[#FFB800]/50 text-[#FFE2A8]'
                : isError
                ? 'bg-[#2a121a] border-[#FF3366]/50 text-[#FFC2CF]'
                : 'bg-[#15223a] border-[#3a5488] text-gray-100'
            }`}
          >
            <div className="shrink-0 mt-0.5" aria-hidden="true">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />}
              {isWarning && <AlertTriangle className="w-4 h-4 text-[#FFB800]" />}
              {isError && <XCircle className="w-4 h-4 text-[#FF8099]" />}
              {!isSuccess && !isWarning && !isError && <Info className="w-4 h-4 text-[#00E5FF]" />}
            </div>

            <div className="flex-1 font-mono text-[11px] leading-relaxed">{toast.text}</div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-gray-300 hover:text-white p-1 -m-1 shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
