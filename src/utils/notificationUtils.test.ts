import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_TOAST_DURATIONS,
  MAX_VISIBLE_TOASTS,
  enqueueToast,
  markAllToastsExiting,
  markToastExiting,
  normalizeToastInput,
  removeToastAndPromote,
  updateToastInState,
  type FloatingToastQueueState,
} from '../components/notifications/notificationUtils';

const EMPTY_STATE: FloatingToastQueueState = { visible: [], queued: [] };

test('normalizeToastInput applies CareerPath default durations and titles per variant', () => {
  const s = normalizeToastInput('success', 'Student saved.', 't-1', 1000);
  assert.equal(s.title, 'Success');
  assert.equal(s.duration, DEFAULT_TOAST_DURATIONS.success);
  assert.equal(s.persistent, false);

  const e = normalizeToastInput('error', 'Failed to save.', 't-2', 1000);
  assert.equal(e.title, 'Something went wrong');
  assert.equal(e.duration, DEFAULT_TOAST_DURATIONS.error);

  const w = normalizeToastInput('warning', 'Check fields.', 't-3', 1000);
  assert.equal(w.duration, DEFAULT_TOAST_DURATIONS.warning);

  const l = normalizeToastInput('loading', 'Uploading resume...', 't-4', 1000);
  assert.equal(l.title, 'Please wait');
  assert.equal(l.duration, 0);
  assert.equal(l.persistent, true);

  const p = normalizeToastInput(
    'info',
    { title: 'Pinned Notice', message: 'Manual close required', persistent: true },
    't-5',
    1000
  );
  assert.equal(p.title, 'Pinned Notice');
  assert.equal(p.duration, 0);
  assert.equal(p.persistent, true);
});

test('enqueueToast caps visible stack at 3, queues overflow, and promotes FIFO on removal', () => {
  let state = EMPTY_STATE;
  for (let i = 1; i <= 5; i += 1) {
    const item = normalizeToastInput('info', `Notice ${i}`, `t-${i}`, 1000 + i);
    state = enqueueToast(state, item, MAX_VISIBLE_TOASTS).state;
  }

  assert.equal(state.visible.length, 3);
  assert.equal(state.queued.length, 2);
  assert.equal(state.visible[0].id, 't-3'); // newest first in visible stack
  assert.equal(state.queued[0].id, 't-4'); // FIFO queue

  // Dismissing t-2 and removing promotes t-4 into visible
  state = markToastExiting(state, 't-2');
  assert.equal(state.visible.find((t) => t.id === 't-2')?.isExiting, true);

  state = removeToastAndPromote(state, 't-2', MAX_VISIBLE_TOASTS);
  assert.equal(state.visible.length, 3);
  assert.equal(state.queued.length, 1);
  assert.equal(state.visible[0].id, 't-4');
  assert.equal(state.queued[0].id, 't-5');
});

test('enqueueToast deduplicates identical active notifications and matching dedupeKey', () => {
  const first = normalizeToastInput('success', 'Profile saved.', 't-1', 1000);
  const dup = normalizeToastInput('success', 'Profile saved.', 't-2', 1050);

  let res = enqueueToast(EMPTY_STATE, first);
  assert.equal(res.deduplicated, false);
  res = enqueueToast(res.state, dup);
  assert.equal(res.deduplicated, true);
  assert.equal(res.id, 't-1');
  assert.equal(res.state.visible.length, 1);

  const keyed1 = normalizeToastInput(
    'warning',
    { message: 'Unsaved draft A', dedupeKey: 'draft-warn' },
    't-3',
    1100
  );
  const keyed2 = normalizeToastInput(
    'warning',
    { message: 'Unsaved draft B', dedupeKey: 'draft-warn' },
    't-4',
    1150
  );
  res = enqueueToast(res.state, keyed1);
  res = enqueueToast(res.state, keyed2);
  assert.equal(res.deduplicated, true);
  assert.equal(res.id, 't-3');
  assert.equal(res.state.visible.length, 2);
});

test('updateToastInState converts loading toast into success or error in place with updated duration', () => {
  const loading = normalizeToastInput('loading', 'Saving student details...', 'op-1', 1000);
  let state = enqueueToast(EMPTY_STATE, loading).state;
  assert.equal(state.visible[0].persistent, true);
  assert.equal(state.visible[0].duration, 0);

  state = updateToastInState(
    state,
    'op-1',
    {
      type: 'success',
      message: 'Student saved successfully.',
    },
    2500
  );

  assert.equal(state.visible.length, 1);
  assert.equal(state.visible[0].id, 'op-1');
  assert.equal(state.visible[0].type, 'success');
  assert.equal(state.visible[0].title, 'Success');
  assert.equal(state.visible[0].message, 'Student saved successfully.');
  assert.equal(state.visible[0].persistent, false);
  assert.equal(state.visible[0].duration, DEFAULT_TOAST_DURATIONS.success);
  assert.equal(state.visible[0].version, 2);
});

test('markAllToastsExiting marks visible toasts exiting and empties queued notifications', () => {
  let state = EMPTY_STATE;
  for (let i = 1; i <= 4; i += 1) {
    state = enqueueToast(state, normalizeToastInput('info', `Msg ${i}`, `id-${i}`)).state;
  }
  const cleared = markAllToastsExiting(state);
  assert.equal(cleared.queued.length, 0);
  assert.equal(cleared.visible.every((t) => t.isExiting), true);
});
