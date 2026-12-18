import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { lockPageScroll, unlockPageScroll } from '../../utils/scrollLock';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  fullScreenMobile?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  fullScreenMobile = false,
  footer,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    lockPageScroll();
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] ${
        fullScreenMobile ? 'p-0 sm:p-4' : 'p-4'
      }`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="portal-modal-title"
        className={`relative flex flex-col w-full ${maxWidthClass} bg-white border border-slate-200/90 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)] overflow-hidden ${
          fullScreenMobile
            ? 'h-full sm:h-auto sm:max-h-[90vh] rounded-none sm:rounded-2xl'
            : 'max-h-[90vh] rounded-2xl'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/90 bg-white px-5 py-4 sm:px-6 shrink-0">
          <div className="min-w-0">
            <h2
              id="portal-modal-title"
              className="font-display text-base sm:text-lg font-semibold text-slate-900 leading-snug"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500 leading-relaxed">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

        {footer && (
          <div className="border-t border-slate-200/90 bg-slate-50/80 px-5 py-3.5 sm:px-6 shrink-0 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
