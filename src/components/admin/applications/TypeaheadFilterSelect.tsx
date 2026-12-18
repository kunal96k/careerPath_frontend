import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface TypeaheadFilterSelectProps {
  value: string;
  onChange: (nextValue: string) => void;
  options: string[];
  allLabel: string;
  searchPlaceholder: string;
  emptyStateMessage?: string;
  ariaLabel: string;
}

/**
 * Searchable single-select typeahead backed strictly by real database options.
 * Displays an explicit empty state when no options exist in the database or match the query.
 */
export function TypeaheadFilterSelect({
  value,
  onChange,
  options,
  allLabel,
  searchPlaceholder,
  emptyStateMessage = 'Data does not exist',
  ariaLabel,
}: TypeaheadFilterSelectProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const normalizedOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const raw of options) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, trimmed);
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
  }, [options]);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) => opt.toLowerCase().includes(q));
  }, [normalizedOptions, query]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const displayValue = isOpen ? query : value === 'All' ? '' : value;

  const selectValue = (next: string) => {
    onChange(next);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-label={ariaLabel}
          value={displayValue}
          placeholder={value !== 'All' && !isOpen ? value : searchPlaceholder || allLabel}
          onFocus={() => {
            setIsOpen(true);
            setQuery('');
          }}
          onChange={(e) => {
            if (!isOpen) setIsOpen(true);
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
              setQuery('');
              inputRef.current?.blur();
            } else if (e.key === 'Enter' && isOpen) {
              e.preventDefault();
              if (filteredOptions.length > 0) {
                selectValue(filteredOptions[0]);
              }
            }
          }}
          className="w-full min-h-[38px] rounded-xl border border-slate-200 bg-white pl-8 pr-12 py-1.5 text-xs font-medium text-slate-700 placeholder:text-slate-500 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
        />

        <div className="absolute right-2 flex items-center gap-0.5">
          {(value !== 'All' || (isOpen && query.length > 0)) && (
            <button
              type="button"
              onClick={() => {
                if (value !== 'All') {
                  onChange('All');
                }
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={`Clear ${ariaLabel}`}
              className="inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => {
              const nextOpen = !isOpen;
              setIsOpen(nextOpen);
              setQuery('');
              if (nextOpen) {
                inputRef.current?.focus();
              }
            }}
            aria-label={`Toggle ${ariaLabel} options`}
            className="inline-flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          role="listbox"
          aria-label={`${ariaLabel} suggestions`}
          className="absolute z-30 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg text-xs"
        >
          {!query.trim() && (
            <button
              type="button"
              role="option"
              aria-selected={value === 'All'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => selectValue('All')}
              className={`w-full px-3 py-2 text-left flex items-center justify-between transition-colors cursor-pointer ${
                value === 'All'
                  ? 'bg-blue-50/70 font-semibold text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{allLabel}</span>
            </button>
          )}

          {filteredOptions.length === 0 ? (
            <div className="px-3 py-3 text-center space-y-0.5">
              <p className="font-semibold text-slate-700">{emptyStateMessage}</p>
              <p className="text-[11px] text-slate-500">
                {normalizedOptions.length === 0
                  ? 'No saved records found in database yet.'
                  : 'No saved database match for your search.'}
              </p>
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const selected = value.toLowerCase() === opt.toLowerCase();
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectValue(opt)}
                  className={`w-full px-3 py-2 text-left truncate transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50/70 font-semibold text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
