interface FooterProps {
  onComingSoon: (label: string) => void;
  onOpenHelpSupport: () => void;
}

export function Footer({ onComingSoon, onOpenHelpSupport }: FooterProps) {
  return (
    <footer className="border-t border-slate-200/80 bg-white mt-auto pb-20 lg:pb-0">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
          <span className="font-semibold text-slate-700">CareerPath by TechnoKraft</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>© 2026 TechnoKraft</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={() => onComingSoon('Privacy Policy')}
            className="hover:text-slate-800 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onComingSoon('Terms & Conditions')}
            className="hover:text-slate-800 transition-colors cursor-pointer"
          >
            Terms & Conditions
          </button>
          <button
            type="button"
            onClick={onOpenHelpSupport}
            className="hover:text-slate-800 transition-colors cursor-pointer"
          >
            Help & Support
          </button>
          <span className="font-mono text-[11px] text-slate-400">v1.0.0</span>
        </div>
      </div>
    </footer>
  );
}
