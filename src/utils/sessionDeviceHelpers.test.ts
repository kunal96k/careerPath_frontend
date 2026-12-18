import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatSessionRelativeActivity,
  parseSessionDevice,
} from './sessionDeviceHelpers';

test('parseSessionDevice parses friendly labels and raw User-Agent strings cleanly', () => {
  assert.deepEqual(parseSessionDevice('Chrome on Windows'), {
    label: 'Chrome on Windows',
    category: 'desktop',
  });

  assert.deepEqual(
    parseSessionDevice(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
    ),
    {
      label: 'Safari on iPhone',
      category: 'mobile',
    }
  );

  assert.deepEqual(
    parseSessionDevice(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0'
    ),
    {
      label: 'Edge on Windows',
      category: 'desktop',
    }
  );

  assert.deepEqual(parseSessionDevice(''), {
    label: 'Web Browser',
    category: 'desktop',
  });
});

test('formatSessionRelativeActivity marks current device Active now and formats timestamps', () => {
  assert.equal(formatSessionRelativeActivity('2026-12-14T06:00:00Z', true), 'Active now');
  assert.equal(formatSessionRelativeActivity('', false), '—');
});
