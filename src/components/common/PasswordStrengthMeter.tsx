import { Check } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/validation';

interface PasswordStrengthMeterProps {
  password: string;
}

const SEGMENT_COLORS: Record<number, string> = {
  1: 'bg-rose-500',
  2: 'bg-amber-500',
  3: 'bg-indigo-500',
  4: 'bg-emerald-600',
};

const LABEL_COLORS: Record<number, string> = {
  0: 'text-slate-400',
  1: 'text-rose-600',
  2: 'text-amber-700',
  3: 'text-indigo-700',
  4: 'text-emerald-700',
};

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const strength = evaluatePasswordStrength(password);

  if (!password) {
    return null;
  }

  const requirements = [
    { key: 'minLength', label: '8+ characters', met: strength.checks.minLength },
    { key: 'hasUppercase', label: 'Uppercase letter', met: strength.checks.hasUppercase },
    { key: 'hasNumber', label: 'At least 1 number', met: strength.checks.hasNumber },
    { key: 'hasSpecial', label: 'Special character', met: strength.checks.hasSpecial },
  ];

  return (
    <div className="space-y-2.5 pt-1" aria-live="polite">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">Password strength</span>
        <span className={`font-semibold ${LABEL_COLORS[strength.score]}`}>
          {strength.label}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`h-1.5 rounded-full transition-colors duration-150 ${
              index <= strength.score ? SEGMENT_COLORS[strength.score] : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {requirements.map((req) => (
          <li
            key={req.key}
            className={`flex items-center gap-1.5 ${
              req.met ? 'text-slate-700' : 'text-slate-400'
            }`}
          >
            <span
              className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                req.met
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-transparent'
              }`}
              aria-hidden="true"
            >
              <Check className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
