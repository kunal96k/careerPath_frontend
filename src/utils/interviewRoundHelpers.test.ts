import assert from 'node:assert/strict';
import test from 'node:test';
import { SEEDED_ADMIN_COMPANIES } from '../data/adminCompaniesMockData';
import type { ApplicationInterviewRound } from '../data/adminApplicationsMockData';
import {
  DEFAULT_VIRTUAL_PLATFORM,
  TECHNOKRAFT_OFFICE_ADDRESS,
  TECHNOKRAFT_OFFICE_VENUE_NAME,
  buildModeLogisticsDefaults,
  isInterviewRoundPastDue,
  summarizeApplicationInterviewRounds,
  validateShortcutInterviewInput,
} from './interviewRoundHelpers';

test('buildModeLogisticsDefaults prefills Microsoft Teams, Company DB address, and TechnoKraft Nashik address', () => {
  const company = SEEDED_ADMIN_COMPANIES[0];

  const virtualDefaults = buildModeLogisticsDefaults('Virtual', company);
  assert.equal(virtualDefaults.platformName, DEFAULT_VIRTUAL_PLATFORM);
  assert.equal(virtualDefaults.meetingLink, '');

  const onCampusDefaults = buildModeLogisticsDefaults('On-Campus (Company)', company);
  assert.equal(onCampusDefaults.venueName, company.name);
  assert.ok(onCampusDefaults.venueAddress.includes(company.address.city));

  const tkDefaults = buildModeLogisticsDefaults('On Technokraft Office', company);
  assert.equal(tkDefaults.venueName, TECHNOKRAFT_OFFICE_VENUE_NAME);
  assert.equal(tkDefaults.venueAddress, TECHNOKRAFT_OFFICE_ADDRESS);

  const otherDefaults = buildModeLogisticsDefaults('Other Venue', company);
  assert.equal(otherDefaults.venueName, '');
  assert.equal(otherDefaults.venueAddress, '');
});

test('validateShortcutInterviewInput keeps Virtual platform and link optional while validating Other Venue and safe URLs', () => {
  assert.equal(
    validateShortcutInterviewInput({
      roundName: 'Technical Round 1',
      scheduledDate: '2026-12-18',
      startTime: '10:30',
      endTime: '11:15',
      mode: 'Virtual',
      meetingLink: '',
    }),
    null
  );

  assert.ok(
    validateShortcutInterviewInput({
      roundName: 'Technical Round 1',
      scheduledDate: '2026-12-18',
      startTime: '10:30',
      mode: 'Virtual',
      meetingLink: 'javascript:alert(1)',
    })
  );

  assert.ok(
    validateShortcutInterviewInput({
      roundName: 'Round 2',
      scheduledDate: '2026-12-18',
      startTime: '11:00',
      mode: 'Other Venue',
      venueName: '',
      venueAddress: '',
    })
  );
});

test('summarizeApplicationInterviewRounds and isInterviewRoundPastDue track postponed, missing-link, and all-cancelled cases', () => {
  const rounds: ApplicationInterviewRound[] = [
    {
      id: '1',
      roundNumber: 1,
      roundName: 'Screening',
      scheduledDate: '2026-12-10',
      startTime: '10:00',
      endTime: '10:45',
      mode: 'Virtual',
      platformName: 'Microsoft Teams',
      meetingLink: '',
      status: 'Completed',
      outcome: 'Cleared',
      rescheduleCount: 0,
    },
    {
      id: '2',
      roundNumber: 2,
      roundName: 'Final Technical',
      scheduledDate: '2026-12-11',
      startTime: '15:00',
      endTime: '15:45',
      mode: 'Virtual',
      platformName: 'Microsoft Teams',
      meetingLink: '',
      status: 'Rescheduled',
      outcome: 'Pending',
      previousDate: '2026-12-09',
      previousStartTime: '11:00',
      rescheduleCount: 1,
    },
  ];

  const summary = summarizeApplicationInterviewRounds(rounds);
  assert.equal(summary.total, 2);
  assert.equal(summary.activeCount, 1);
  assert.equal(summary.postponedCount, 1);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.hasMissingVirtualLink, true);
  assert.equal(summary.allCancelled, false);
  assert.equal(isInterviewRoundPastDue(rounds[1], '2026-12-14'), true);

  const cancelledSummary = summarizeApplicationInterviewRounds([
    { ...rounds[0], status: 'Cancelled', outcome: 'Cancelled' },
  ]);
  assert.equal(cancelledSummary.allCancelled, true);
});
