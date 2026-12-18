import { useState } from 'react';
import { Calendar, Hash, Mail, MapPin, Phone, User } from 'lucide-react';
import type { StudentPersonalInfo } from '../../data/studentMockData';
import { getInitials } from '../../utils/dashboardHelpers';

interface ProfileInformationProps {
  personal: StudentPersonalInfo;
}

export function ProfileInformation({ personal }: ProfileInformationProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const fields = [
    { label: 'Student ID', value: personal.studentId, icon: Hash, mono: true },
    { label: 'Email Address', value: personal.email, icon: Mail, mono: false },
    { label: 'Mobile Number', value: personal.mobile, icon: Phone, mono: true },
    { label: 'Date of Birth', value: personal.dateOfBirth, icon: Calendar, mono: false },
    { label: 'Gender', value: personal.gender, icon: User, mono: false },
    { label: 'Address', value: personal.address, icon: MapPin, mono: false },
  ];

  return (
    <section aria-label="Personal information" className="space-y-4">
      <h3 className="font-display text-sm font-bold text-slate-900">
        Personal Information
      </h3>

      <div className="flex items-center gap-3.5 pb-3 border-b border-slate-100">
        {!avatarFailed && personal.avatarUrl ? (
          <img
            src={personal.avatarUrl}
            alt={personal.fullName}
            referrerPolicy="no-referrer"
            onError={() => setAvatarFailed(true)}
            className="h-14 w-14 rounded-full object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-14 w-14 rounded-full bg-indigo-100 text-indigo-700 font-display font-bold text-base flex items-center justify-center border border-indigo-200 shrink-0"
          >
            {getInitials(personal.fullName)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-display text-base font-bold text-slate-900 truncate">
            {personal.fullName}
          </p>
          <p className="text-xs font-mono tabular-nums text-slate-500">
            {personal.studentId}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div key={field.label} className="space-y-0.5 min-w-0">
              <dt className="flex items-center gap-1.5 text-slate-500 font-medium">
                <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span>{field.label}</span>
              </dt>
              <dd
                className={`text-slate-900 font-medium text-sm leading-snug break-words ${
                  field.mono ? 'font-mono tabular-nums text-[13px]' : ''
                }`}
              >
                {field.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
