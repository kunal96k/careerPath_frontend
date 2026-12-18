import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

export interface SearchableSelectOption {
  value: string;
  label: string;
  searchText?: string;
}

interface SearchableSelectFieldProps {
  id?: string;
  value: string;
  onChange: (nextValue: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  emptyStateMessage?: string;
  emptyDbHint?: string;
  invalid?: boolean;
  ariaLabel: string;
}

/**
 * Typeahead single-select combobox backed by real database entities.
 * Shows an explicit empty state when no options exist in the database or match the search text.
 */
export function SearchableSelectField({
  id,
  value,
  onChange,
  options,
  placeholder = 'Search...',
  emptyStateMessage = 'Data does not exist',
  emptyDbHint = 'No saved records found in database yet.',
  invalid = false,
  ariaLabel,
}: SearchableSelectFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const target = (opt.searchText || opt.label).toLowerCase();
      return target.includes(q);
    });
  }, [options, query]);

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

  const displayValue = isOpen ? query : selectedOption ? selectedOption.label : '';

  const selectOption = (nextValue: string) => {
    onChange(nextValue);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
          aria-hidden="true"
        />
        <input
          id={id}
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-invalid={invalid}
          aria-label={ariaLabel}
          value={displayValue}
          placeholder={selectedOption && !isOpen ? selectedOption.label : placeholder}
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
                selectOption(filteredOptions[0].value);
              }
            }
          }}
          className={`w-full rounded-xl border pl-9 pr-14 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            invalid
              ? 'border-rose-300 bg-rose-50/40 focus:border-rose-400 focus:ring-rose-500/20'
              : 'border-slate-200 bg-white focus:border-[#2563EB] focus:ring-blue-500/15'
          }`}
        />

        <div className="absolute right-2.5 flex items-center gap-0.5">
          {(Boolean(value) || (isOpen && query.length > 0)) && (
            <button
              type="button"
              onClick={() => {
                if (value) onChange('');
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label={`Clear ${ariaLabel}`}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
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
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          role="listbox"
          aria-label={`${ariaLabel} suggestions`}
          className="absolute z-30 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg text-sm"
        >
          {filteredOptions.length === 0 ? (
            <div className="px-3.5 py-3.5 text-center space-y-0.5">
              <p className="text-xs font-semibold text-slate-700">{emptyStateMessage}</p>
              <p className="text-[11px] text-slate-500">
                {options.length === 0 ? emptyDbHint : 'No saved record matches your search.'}
              </p>
            </div>
          ) : (
            filteredOptions.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectOption(opt.value)}
                  className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm truncate transition-colors cursor-pointer ${
                    selected
                      ? 'bg-blue-50/70 font-semibold text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
