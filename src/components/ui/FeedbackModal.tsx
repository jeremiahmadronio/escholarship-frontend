import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export type FeedbackVariant = 'success' | 'error';

interface FeedbackModalProps {
  open: boolean;
  variant: FeedbackVariant;
  title: string;
  message: string;
  confirmLabel?: string;
  onClose: () => void;
}

const FeedbackModal = ({
  open,
  variant,
  title,
  message,
  confirmLabel,
  onClose,
}: FeedbackModalProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    buttonRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isSuccess = variant === 'success';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] px-4 animate-[fadeIn_150ms_ease-out]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="relative w-full max-w-[360px] bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.35)] px-6 pt-7 pb-5 text-center animate-[popIn_180ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X size={16} />
        </button>

        <span
          className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full mb-3 ${
            isSuccess
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-600'
          }`}
        >
          {isSuccess ? 'Success' : 'Something went wrong'}
        </span>

        <h2
          id="feedback-modal-title"
          className="text-lg font-bold text-slate-900 mb-1.5"
        >
          {title}
        </h2>
        <p className="text-sm text-slate-500 leading-relaxed mb-6 px-1">
          {message}
        </p>

        <button
          ref={buttonRef}
          type="button"
          onClick={onClose}
          className="w-full py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary/30 transition-colors"
        >
          {confirmLabel ?? (isSuccess ? 'Continue' : 'Try Again')}
        </button>
      </div>
    </div>
  );
};

export default FeedbackModal;
