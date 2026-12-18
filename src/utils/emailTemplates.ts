export interface OtpVerificationEmailOptions {
  recipientName?: string;
  otpCode: string;
  expiryMinutes?: number;
  logoSrc?: string;
}

export const COMPANY_EMAIL_FOOTER = {
  companyName: 'TechnoKraft Training & Solution Pvt. Ltd.',
  addressLine1: "1st Floor, Kanchwala Avenue, Above Viju's Dabeli,",
  addressLine2: 'Thatte Nagar Marg, College Road,',
  addressLine3: 'Nashik, Maharashtra 422005, India',
  phoneDisplay: '+91 86456 28278',
  phoneHref: 'tel:+918645628278',
  email: 'info@tts.net.in',
  emailHref: 'mailto:info@tts.net.in',
  website: 'www.tts.net.in',
  websiteHref: 'https://www.tts.net.in',
  copyright: '© 2026 TechnoKraft Training & Solution Pvt. Ltd. All rights reserved.',
} as const;

export const DEFAULT_CAREERPATH_LOGO_SRC = '/assets/aistudio/app_iocn_light_7c595e2c.png';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOtpVerificationEmailHtml({
  recipientName = 'Candidate',
  otpCode,
  expiryMinutes = 10,
  logoSrc = DEFAULT_CAREERPATH_LOGO_SRC,
}: OtpVerificationEmailOptions): string {
  const safeName = escapeHtml(recipientName.trim() || 'Candidate');
  const safeOtp = escapeHtml(otpCode.trim());
  const safeLogo = escapeHtml(logoSrc.trim() || DEFAULT_CAREERPATH_LOGO_SRC);
  const safeMinutes = Number.isFinite(expiryMinutes) && expiryMinutes > 0
    ? Math.floor(expiryMinutes)
    : 10;

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>Verify Your CareerPath Account</title>
  <style>
    body { margin: 0; padding: 0; background-color: #F1F5F9; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table { border-collapse: collapse; mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    a { color: #2563EB; }
    @media only screen and (max-width: 600px) {
      .email-outer { padding: 14px 8px !important; }
      .email-card { border-radius: 14px !important; }
      .email-header { padding: 20px 18px !important; }
      .brand-title { font-size: 18px !important; }
      .email-body { padding: 24px 18px !important; }
      .otp-box { padding: 18px 12px !important; }
      .otp-code { font-size: 28px !important; letter-spacing: 6px !important; }
      .email-footer { padding: 22px 16px !important; }
      .contact-sep { display: none !important; }
      .contact-item { display: block !important; margin: 5px 0 !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F1F5F9;">
    <tr>
      <td class="email-outer" align="center" style="padding:28px 14px;">
        <table role="presentation" class="email-card" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 4px 16px rgba(15,23,42,0.06);">
          <!-- Software Brand Header -->
          <tr>
            <td class="email-header" style="background:linear-gradient(135deg,#172554 0%,#1E3A8A 65%,#2563EB 100%);background-color:#172554;padding:24px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="52" valign="middle" style="padding-right:14px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border-radius:12px;width:46px;height:46px;">
                      <tr>
                        <td align="center" valign="middle" style="padding:5px;">
                          <img src="${safeLogo}" width="36" height="36" alt="CareerPath Logo" style="display:block;width:36px;height:36px;border-radius:8px;object-fit:contain;" />
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" align="left">
                    <div class="brand-title" style="font-size:20px;font-weight:800;letter-spacing:0.06em;color:#FFFFFF;line-height:1.15;text-transform:uppercase;">
                      CareerPath
                    </div>
                    <div style="margin-top:4px;font-size:12px;font-weight:500;color:#BFDBFE;line-height:1.35;">
                      Career &amp; Placement Portal &middot; by TechnoKraft
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main OTP Content -->
          <tr>
            <td class="email-body" style="padding:32px 28px 26px 28px;">
              <h1 style="margin:0 0 12px 0;font-size:21px;font-weight:700;color:#0F172A;line-height:1.3;">
                Verify Your Email Address
              </h1>
              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#334155;">
                Hello <strong style="color:#0F172A;">${safeName}</strong>,
              </p>
              <p style="margin:0 0 22px 0;font-size:14px;line-height:1.65;color:#475569;">
                Thank you for registering on <strong style="color:#172554;">CareerPath by TechnoKraft</strong>. Enter the 6-digit verification code below to confirm your email address and activate your account:
              </p>

              <!-- OTP Card -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;">
                <tr>
                  <td class="otp-box" align="center" style="background-color:#EFF6FF;border:1.5px solid #BFDBFE;border-radius:14px;padding:22px 18px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#2563EB;margin-bottom:8px;">
                      One-Time Verification Code
                    </div>
                    <div class="otp-code" style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:34px;font-weight:800;letter-spacing:8px;color:#172554;line-height:1.2;">
                      ${safeOtp}
                    </div>
                    <div style="margin-top:10px;font-size:12px;font-weight:500;color:#475569;">
                      Valid for <strong>${safeMinutes} minutes</strong> &middot; Do not share this code with anyone
                    </div>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background-color:#F8FAFC;border-left:3px solid #2563EB;border-radius:0 10px 10px 0;padding:12px 14px;font-size:12.5px;line-height:1.55;color:#475569;">
                    If you did not initiate this account registration, you can safely ignore this email or reach us at <a href="${COMPANY_EMAIL_FOOTER.emailHref}" style="color:#2563EB;text-decoration:underline;font-weight:600;">${COMPANY_EMAIL_FOOTER.email}</a>.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Company Info Footer -->
          <tr>
            <td class="email-footer" align="center" style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:26px 24px 24px 24px;text-align:center;">
              <div style="font-size:15px;font-weight:700;color:#1E293B;line-height:1.4;margin-bottom:6px;">
                ${escapeHtml(COMPANY_EMAIL_FOOTER.companyName)}
              </div>
              <div style="font-size:13px;line-height:1.6;color:#64748B;margin-bottom:14px;">
                ${escapeHtml(COMPANY_EMAIL_FOOTER.addressLine1)}<br />
                ${escapeHtml(COMPANY_EMAIL_FOOTER.addressLine2)}<br />
                ${escapeHtml(COMPANY_EMAIL_FOOTER.addressLine3)}
              </div>

              <div style="font-size:13px;line-height:1.8;color:#475569;margin-bottom:14px;">
                <span class="contact-item" style="display:inline-block;">
                  <span aria-hidden="true">&#128222;</span>&nbsp;<a href="${COMPANY_EMAIL_FOOTER.phoneHref}" style="color:#2563EB;text-decoration:underline;font-weight:500;">${COMPANY_EMAIL_FOOTER.phoneDisplay}</a>
                </span>
                <span class="contact-sep" style="color:#CBD5E1;padding:0 8px;">|</span>
                <span class="contact-item" style="display:inline-block;">
                  <span aria-hidden="true">&#9993;</span>&nbsp;<a href="${COMPANY_EMAIL_FOOTER.emailHref}" style="color:#2563EB;text-decoration:underline;font-weight:500;">${COMPANY_EMAIL_FOOTER.email}</a>
                </span>
                <br />
                <span class="contact-item" style="display:inline-block;">
                  <span aria-hidden="true">&#127760;</span>&nbsp;<a href="${COMPANY_EMAIL_FOOTER.websiteHref}" style="color:#2563EB;text-decoration:underline;font-weight:500;">${COMPANY_EMAIL_FOOTER.website}</a>
                </span>
              </div>

              <div style="font-size:12px;color:#94A3B8;line-height:1.5;">
                &copy; 2026 TechnoKraft Training &amp; Solution Pvt. Ltd. All rights reserved.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildOtpVerificationText({
  recipientName = 'Candidate',
  otpCode,
  expiryMinutes = 10,
}: Omit<OtpVerificationEmailOptions, 'logoSrc'>): string {
  const safeName = recipientName.trim() || 'Candidate';
  const safeMinutes = Number.isFinite(expiryMinutes) && expiryMinutes > 0
    ? Math.floor(expiryMinutes)
    : 10;

  return [
    'CareerPath · Career & Placement Portal by TechnoKraft',
    '',
    `Hello ${safeName},`,
    '',
    `Your CareerPath account verification code is: ${otpCode.trim()}`,
    `This code is valid for ${safeMinutes} minutes. Do not share this code with anyone.`,
    '',
    '--',
    COMPANY_EMAIL_FOOTER.companyName,
    `${COMPANY_EMAIL_FOOTER.addressLine1} ${COMPANY_EMAIL_FOOTER.addressLine2} ${COMPANY_EMAIL_FOOTER.addressLine3}`,
    `Phone: ${COMPANY_EMAIL_FOOTER.phoneDisplay} | Email: ${COMPANY_EMAIL_FOOTER.email} | Website: ${COMPANY_EMAIL_FOOTER.website}`,
    COMPANY_EMAIL_FOOTER.copyright,
  ].join('\n');
}
