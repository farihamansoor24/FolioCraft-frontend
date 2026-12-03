import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useEffect } from 'react';

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onDismiss();
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className="print:hidden fixed bottom-5 right-5 z-50 max-w-sm w-full bg-white border border-[#B1BACB]/60 rounded-lg shadow-lg p-4 flex items-start gap-3"
    >
      {isError ? (
        <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[#1F2430]">
          {isError ? 'Action could not be completed' : 'Success'}
        </p>
        <p className="text-sm text-[#566074] mt-0.5 break-words">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-[#6E778B] hover:text-[#1F2430] p-1 rounded focus-visible:outline-2 focus-visible:outline-[#3B4559]"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
