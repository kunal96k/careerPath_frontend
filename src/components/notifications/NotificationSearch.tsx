import { Search, X } from 'lucide-react';

interface NotificationSearchProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

export function NotificationSearch({ value, onChange, onClear }: NotificationSearchProps) {
  return (
    <div className="relative flex-1 min-w-0">
      <label htmlFor="notifications-search-input" className="sr-only">
        Search notifications by title, message, company name, or job designation
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
        aria-hidden="true"
      />
      <input
        id="notifications-search-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by title, message, company, or role..."
        className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear notification search"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
