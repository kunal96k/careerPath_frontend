import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, MoreVertical } from 'lucide-react';
import {
  computeFloatingMenuPosition,
  type FloatingMenuPosition,
} from '../../utils/floatingMenuPosition';

export interface TableActionMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  triggerAriaLabel: string;
  menuAriaLabel?: string;
  triggerTitle?: string;
  triggerSize?: 'sm' | 'md';
  iconVariant?: 'horizontal' | 'vertical';
  triggerClassName?: string;
  menuClassName?: string;
  children: ReactNode;
}

const DEFAULT_TRIGGER_SIZES: Record<'sm' | 'md', { button: string; icon: string }> = {
  sm: {
    button:
      'inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer',
    icon: 'h-3.5 w-3.5',
  },
  md: {
    button:
      'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer',
    icon: 'h-4 w-4',
  },
};

/**
 * Renders table row action dropdown menus into a `document.body` portal with
 * viewport-aware fixed positioning so menus never inflate inner table containers
 * or clip inside `overflow-x-auto` scroll wrappers.
 */
export function TableActionMenu({
  isOpen,
  onToggle,
  onClose,
  triggerAriaLabel,
  menuAriaLabel,
  triggerTitle,
  triggerSize = 'sm',
  iconVariant = 'horizontal',
  triggerClassName,
  menuClassName = 'w-52 text-left',
  children,
}: TableActionMenuProps) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [position, setPosition] = useState<FloatingMenuPosition | null>(null);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const menuEl = menuRef.current;
    if (!triggerEl || !menuEl) return;

    const triggerRect = triggerEl.getBoundingClientRect();
    if (
      triggerRect.bottom < 0 ||
      triggerRect.top > window.innerHeight ||
      triggerRect.right < 0 ||
      triggerRect.left > window.innerWidth
    ) {
      onCloseRef.current();
      return;
    }

    const scrollContainer = triggerEl.closest('.overflow-x-auto, .table-scroll-x');
    if (scrollContainer) {
      const containerRect = scrollContainer.getBoundingClientRect();
      if (triggerRect.right < containerRect.left || triggerRect.left > containerRect.right) {
        onCloseRef.current();
        return;
      }
    }

    const next = computeFloatingMenuPosition(
      triggerRect,
      { width: menuEl.offsetWidth || 208, height: menuEl.offsetHeight || 160 },
      { width: window.innerWidth, height: window.innerHeight }
    );

    setPosition((prev) =>
      prev &&
      prev.top === next.top &&
      prev.left === next.left &&
      prev.maxHeight === next.maxHeight &&
      prev.placement === next.placement
        ? prev
        : next
    );
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return;
    }
    updatePosition();
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    let rafId = 0;
    const scheduleReposition = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePosition);
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        (triggerRef.current?.contains(target) || menuRef.current?.contains(target))
      ) {
        return;
      }
      onCloseRef.current();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        triggerRef.current?.focus();
      }
    };

    const handleScroll = (event: Event) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) {
        return;
      }
      scheduleReposition();
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', scheduleReposition);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', scheduleReposition);
    };
  }, [isOpen, updatePosition]);

  const sizeConfig = DEFAULT_TRIGGER_SIZES[triggerSize];
  const Icon = iconVariant === 'vertical' ? MoreVertical : MoreHorizontal;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={triggerAriaLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title={triggerTitle}
        onClick={onToggle}
        className={triggerClassName ?? sizeConfig.button}
      >
        <Icon className={sizeConfig.icon} aria-hidden="true" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={menuAriaLabel}
            style={{
              top: position ? `${position.top}px` : '-9999px',
              left: position ? `${position.left}px` : '-9999px',
              maxHeight: position ? `${position.maxHeight}px` : undefined,
              visibility: position ? 'visible' : 'hidden',
            }}
            className={`fixed z-[45] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white py-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.14)] ${menuClassName}`}
          >
            {children}
          </div>,
          document.body
        )}
    </>
  );
}
