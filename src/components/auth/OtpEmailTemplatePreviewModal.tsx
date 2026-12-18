import React, { useMemo, useState } from 'react';
import { Monitor, Smartphone, Mail } from 'lucide-react';
import { Modal } from '../common/Modal';
import { PrimaryButton } from '../common/PrimaryButton';
import {
  buildOtpVerificationEmailHtml,
  COMPANY_EMAIL_FOOTER,
} from '../../utils/emailTemplates';

interface OtpEmailTemplatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const OtpEmailTemplatePreviewModal: React.FC<OtpEmailTemplatePreviewModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');

  const previewHtml = useMemo(
    () =>
      buildOtpVerificationEmailHtml({
        recipientName: 'Aarav Deshmukh',
        otpCode: '482915',
        expiryMinutes: 10,
      }),
    []
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Signup OTP Email Template"
      subtitle="Mobile-responsive verification template with CareerPath header & TechnoKraft footer"
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 w-full">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <Mail className="w-3.5 h-3.5 text-brand-primary shrink-0" aria-hidden="true" />
            <span>
              Support reply-to: <strong className="text-slate-700">{COMPANY_EMAIL_FOOTER.email}</strong>
            </span>
          </div>
          <PrimaryButton
            type="button"
            variant="secondary"
            fullWidth={false}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            Close Preview
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="text-xs font-medium text-slate-600">
            Screen Preview ({viewport === 'mobile' ? '375px Mobile' : '640px Desktop'})
          </span>
          <div className="inline-flex items-center gap-1.5" role="group" aria-label="Email screen size">
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                viewport === 'mobile'
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              Mobile
            </button>
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                viewport === 'desktop'
                  ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              Desktop
            </button>
          </div>
        </div>

        <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-100/80 p-3 overflow-x-auto">
          <div
            className="transition-all duration-200 rounded-xl overflow-hidden border border-slate-300 bg-white shadow-sm"
            style={{
              width: viewport === 'mobile' ? '375px' : '640px',
              maxWidth: '100%',
            }}
          >
            <iframe
              title="CareerPath OTP Verification Email Preview"
              srcDoc={previewHtml}
              sandbox=""
              className="w-full h-[540px] border-0 bg-slate-100"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default OtpEmailTemplatePreviewModal;
