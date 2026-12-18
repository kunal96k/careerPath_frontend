import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ServerPaginationBarProps {
  currentPage: number; // 1-based
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  isLoading?: boolean;
  itemLabel?: string;
}

/**
 * Compact server-side pagination footer designed for modals and directories with >15 records.
 * Uses windowed page numbers with ellipsis so large page counts remain clean on all viewports.
 */
export function ServerPaginationBar({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  isLoading = false,
  itemLabel = 'items',
}: ServerPaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(totalItems, safePage * pageSize);

  const pageTokens = useMemo<Array<number | 'ellipsis-left' | 'ellipsis-right'>>(() => {
    if (safeTotalPages <= 7) {
      return Array.from({ length: safeTotalPages }, (_, idx) => idx + 1);
    }
    const tokens: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [1];
    const windowStart = Math.max(2, safePage - 1);
    const windowEnd = Math.min(safeTotalPages - 1, safePage + 1);

    if (windowStart > 2) tokens.push('ellipsis-left');
    for (let p = windowStart; p <= windowEnd; p += 1) {
      tokens.push(p);
    }
    if (windowEnd < safeTotalPages - 1) tokens.push('ellipsis-right');
    tokens.push(safeTotalPages);
    return tokens;
  }, [safeTotalPages, safePage]);

  if (totalItems <= pageSize && safeTotalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-xs">
      <p className="font-mono tabular-nums text-[11.5px] text-slate-600">
        Showing <strong className="text-slate-900">{startIndex}</strong>–
        <strong className="text-slate-900">{endIndex}</strong> of{' '}
        <strong className="text-slate-900">{totalItems}</strong> {itemLabel}{' '}
        <span className="text-slate-400">· Page {safePage}/{safeTotalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={isLoading || safePage <= 1}
          aria-label="Previous page"
          className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>

        {pageTokens.map((token) =>
          typeof token === 'string' ? (
            <span
              key={token}
              className="inline-flex h-7 min-w-[24px] items-center justify-center text-[11px] text-slate-400"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              disabled={isLoading}
              onClick={() => onPageChange(token)}
              aria-current={token === safePage ? 'page' : undefined}
              className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-lg px-2 font-mono text-[11px] font-semibold tabular-nums transition-colors cursor-pointer disabled:opacity-60 ${
                token === safePage
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={isLoading || safePage >= safeTotalPages}
          aria-label="Next page"
          className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
