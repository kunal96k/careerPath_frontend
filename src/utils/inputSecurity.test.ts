import test from 'node:test';
import assert from 'node:assert/strict';
import {
  containsUnsafeHtmlOrScript,
  countLines,
  countWords,
  filterDecimalOnly,
  filterDigitsOnly,
  getSafeExternalUrl,
  sanitizeCsvCell,
  sanitizePlainText,
  validateNumericMobile,
  validateNumericScore,
  validateSafeTextField,
} from './inputSecurity';

test('countWords and countLines accurately measure multi-line text', () => {
  assert.equal(countWords(''), 0);
  assert.equal(countWords('   '), 0);
  assert.equal(countWords('Built Spring Boot REST APIs'), 5);
  assert.equal(countLines('Line 1\nLine 2\nLine 3'), 3);
  assert.equal(countLines('Single line'), 1);
});

test('containsUnsafeHtmlOrScript flags XSS payloads while allowing clean normal text', () => {
  assert.equal(containsUnsafeHtmlOrScript('<script>alert(1)</script>'), true);
  assert.equal(containsUnsafeHtmlOrScript('<img src=x onerror=alert(1)>'), true);
  assert.equal(containsUnsafeHtmlOrScript('javascript:alert(document.cookie)'), true);
  assert.equal(containsUnsafeHtmlOrScript('<svg onload=alert(1)>'), true);
  assert.equal(containsUnsafeHtmlOrScript('hello onmouseover=evil()'), true);
  assert.equal(containsUnsafeHtmlOrScript('data:text/html,<script>alert(1)</script>'), true);

  // Clean legitimate inputs must pass
  assert.equal(
    containsUnsafeHtmlOrScript(
      'Built REST APIs in Java Spring Boot, improved P95 latency by 28% & wrote unit tests.'
    ),
    false
  );
  assert.equal(containsUnsafeHtmlOrScript('C++, Node.js, React (TypeScript)'), false);
});

test('sanitizePlainText removes HTML tags and dangerous protocols cleanly', () => {
  assert.equal(sanitizePlainText('<b>Hello</b> <script>alert(1)</script> World'), 'Hello alert(1) World');
  assert.equal(sanitizePlainText('javascript:alert(1)'), 'alert(1)');
  assert.equal(
    sanitizePlainText('Line 1\nLine 2\n<b>Line 3</b>', { multiline: true }),
    'Line 1\nLine 2\nLine 3'
  );
});

test('filterDigitsOnly and filterDecimalOnly enforce strictly numeric inputs', () => {
  assert.equal(filterDigitsOnly('abc98765def43210!@#', 10), '9876543210');
  assert.equal(filterDigitsOnly('20ab26', 4), '2026');
  assert.equal(filterDecimalOnly('92.45.8%abc', 5), '92.45');
  assert.equal(filterDecimalOnly('.5', 5), '0.5');
});

test('validateSafeTextField enforces max words, max lines, and blocks XSS', () => {
  const fiftyOneWords = Array.from({ length: 51 }, (_, i) => `word${i}`).join(' ');
  const wordError = validateSafeTextField(fiftyOneWords, {
    label: 'Role summary',
    required: true,
    maxWords: 50,
  });
  assert.ok(wordError?.includes('50 words'));

  const elevenLines = Array.from({ length: 11 }, (_, i) => `Line ${i + 1}`).join('\n');
  const lineError = validateSafeTextField(elevenLines, {
    label: 'Responsibilities',
    maxLines: 10,
  });
  assert.ok(lineError?.includes('10 lines'));

  const xssError = validateSafeTextField('<img src=x onerror=alert(1)>', {
    label: 'Description',
    required: true,
  });
  assert.ok(xssError?.includes('HTML tags'));

  const valid = validateSafeTextField('Shipped microservices and reduced latency by 30%.', {
    label: 'Role summary',
    required: true,
    minLength: 15,
    maxWords: 80,
    maxLines: 10,
  });
  assert.equal(valid, undefined);
});

test('validateNumericMobile and validateNumericScore reject letters and invalid ranges', () => {
  assert.equal(validateNumericMobile('9876543210'), undefined);
  assert.equal(validateNumericMobile('+91 98765 43210'), undefined);
  assert.ok(validateNumericMobile('98765abcde'));
  assert.ok(validateNumericMobile('12345'));

  assert.equal(validateNumericScore('8.6 CGPA'), undefined);
  assert.equal(validateNumericScore('92.4%'), undefined);
  assert.equal(validateNumericScore('88'), undefined);
  assert.ok(validateNumericScore('11.5 CGPA'));
  assert.ok(validateNumericScore('105%'));
  assert.ok(validateNumericScore('excellent'));
});

test('getSafeExternalUrl permits only http/https URLs without credentials and blocks xss/data schemes', () => {
  assert.equal(getSafeExternalUrl('https://github.com/kunal-patil/repo'), 'https://github.com/kunal-patil/repo');
  assert.equal(getSafeExternalUrl('http://example.com/demo'), 'http://example.com/demo');
  assert.equal(getSafeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(getSafeExternalUrl('data:text/html,<script>alert(1)</script>'), undefined);
  assert.equal(getSafeExternalUrl('ftp://files.example.com'), undefined);
  assert.equal(getSafeExternalUrl('https://admin:secret@phish.example.com/login'), undefined);
});

test('containsUnsafeHtmlOrScript and sanitizeCsvCell defend against encoded XSS and formula injection', () => {
  assert.equal(containsUnsafeHtmlOrScript('&lt;script&gt;alert(1)'), true);
  assert.equal(containsUnsafeHtmlOrScript('&#x3C;img src=x>'), true);
  assert.equal(containsUnsafeHtmlOrScript('<iframe srcdoc="<script>alert(1)</script>">'), true);
  assert.equal(containsUnsafeHtmlOrScript('data:image/svg+xml,<svg/>'), true);

  assert.equal(sanitizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(sanitizeCsvCell('+SUM(A1:A2)'), "'+SUM(A1:A2)");
  assert.equal(sanitizeCsvCell('@HYPERLINK("http://evil")'), `"'@HYPERLINK(""http://evil"")"`);
  assert.equal(sanitizeCsvCell('-CMD|calc!A0'), "'-CMD|calc!A0");
  assert.equal(sanitizeCsvCell('-12.5'), '-12.5');
  assert.equal(sanitizeCsvCell('Pune, Maharashtra'), '"Pune, Maharashtra"');
});
