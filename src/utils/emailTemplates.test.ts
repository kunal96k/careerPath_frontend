import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOtpVerificationEmailHtml,
  buildOtpVerificationText,
  COMPANY_EMAIL_FOOTER,
} from './emailTemplates.ts';

test('OTP email template builds mobile-responsive HTML with CareerPath header and TechnoKraft footer', () => {
  const html = buildOtpVerificationEmailHtml({
    recipientName: 'Aarav <Sharma>',
    otpCode: '482915',
    expiryMinutes: 10,
  });

  // Mobile responsiveness & software header
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1\.0" \/>/);
  assert.match(html, /@media only screen and \(max-width: 600px\)/);
  assert.match(html, /max-width:600px/);
  assert.match(html, /alt="CareerPath Logo"/);
  assert.match(html, /CareerPath/);

  // XSS-escaped name and exact 6-digit OTP
  assert.match(html, /Aarav &lt;Sharma&gt;/);
  assert.match(html, /482915/);
  assert.match(html, /10 minutes/);

  // Updated TechnoKraft company footer with info@tts.net.in
  assert.match(html, /TechnoKraft Training &amp; Solution Pvt\. Ltd\./);
  assert.match(html, /1st Floor, Kanchwala Avenue, Above Viju&#39;s Dabeli,/);
  assert.match(html, /Thatte Nagar Marg, College Road,/);
  assert.match(html, /Nashik, Maharashtra 422005, India/);
  assert.match(html, /\+91 86456 28278/);
  assert.match(html, /info@tts\.net\.in/);
  assert.match(html, /www\.tts\.net\.in/);
  assert.match(html, /&copy; 2026 TechnoKraft Training &amp; Solution Pvt\. Ltd\. All rights reserved\./);

  // Old template artifacts must never appear
  assert.doesNotMatch(html, /support@tts\.net\.in/);
  assert.doesNotMatch(html, /Mahindra/);
});

test('OTP plain-text template contains company footer and info@tts.net.in', () => {
  const text = buildOtpVerificationText({
    recipientName: 'Priya Nair',
    otpCode: '123456',
    expiryMinutes: 15,
  });

  assert.match(text, /Hello Priya Nair,/);
  assert.match(text, /123456/);
  assert.match(text, /15 minutes/);
  assert.match(text, new RegExp(COMPANY_EMAIL_FOOTER.email.replace('.', '\\.')));
  assert.match(text, /TechnoKraft Training & Solution Pvt\. Ltd\./);
  assert.doesNotMatch(text, /support@tts\.net\.in/);
});
