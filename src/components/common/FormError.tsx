import { AlertCircle } from 'lucide-react';

interface FormErrorProps {
  id?: string;
  message?: string | null;
  variant?: 'inline' | 'banner';
  className?: string;
}

export function FormError({
  id,
  message,
  variant = 'inline',
  className = '',
}: FormErrorProps) {
  if (!message) return null;

  if (variant === 'banner') {
    return (
      <div
        id={id}
        role="alert"
        className={`flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-3 text-xs font-medium text-rose-700 leading-relaxed ${className}`}
      >
        <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <p
      id={id}
      role="alert"
      className={`flex items-start gap-1.5 text-xs font-medium text-rose-600 leading-relaxed ${className}`}
    >
      <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}
