import { useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  Clock,
  Headphones,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { SUPPORT_CONTACT, SUPPORT_FAQS } from '../../data/studentMockData';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';

interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpSupportModal({ isOpen, onClose }: HelpSupportModalProps) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(SUPPORT_FAQS[0]?.id ?? null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Help & Support"
      subtitle="CareerPath by TechnoKraft — placement assistance, technical helpdesk, and quick answers"
      maxWidthClass="max-w-lg"
      footer={
        <PrimaryButton type="button" variant="secondary" fullWidth={false} onClick={onClose}>
          Close
        </PrimaryButton>
      }
    >
      <div className="space-y-5">
        {/* Contact Information */}
        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Contact Information
          </h3>

          <dl className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Mail className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
              <span className="font-medium break-all">{SUPPORT_CONTACT.placementEmail}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <Phone className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="font-mono tabular-nums">{SUPPORT_CONTACT.phone}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{SUPPORT_CONTACT.officeLocation}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600">
              <Clock className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>{SUPPORT_CONTACT.officeHours}</span>
            </div>
          </dl>
        </section>

        {/* Placement Assistance & Technical Support */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1 border-t border-slate-100">
          <div className="pt-2 space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span>Placement Assistance</span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {SUPPORT_CONTACT.placementAssistance}
            </p>
          </div>

          <div className="pt-2 space-y-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <Headphones className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
              <span>Technical Support</span>
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {SUPPORT_CONTACT.technicalSupport}
            </p>
            <p className="text-[11px] font-medium text-indigo-700 break-all pt-0.5">
              {SUPPORT_CONTACT.techSupportEmail}
            </p>
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="space-y-2 pt-2 border-t border-slate-100">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Frequently Asked Questions
          </h3>

          <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden">
            {SUPPORT_FAQS.map((faq) => {
              const expanded = openFaqId === faq.id;
              return (
                <div key={faq.id} className="bg-white">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaqId(expanded ? null : faq.id)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-left flex items-center justify-between gap-3 text-xs font-semibold text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {expanded && (
                    <p className="px-3.5 pb-3 text-xs text-slate-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </Modal>
  );
}
