// Auditor-capacity seed used when CLIENT_MODE_VALUE is 'internal-audit' and
// INTERNAL_AUDIT_CLIENT_KEY_VALUE is 'xyz-broadcast'. Auditor ids refer to the
// XYZ Broadcast audit team (member-static-xyz-broadcast.data.ts): manager
// Karim Haddad (1) → Leena Mathew (2), Omar Siddiqui (3), Sneha Kulkarni (9).
import type { AuditorCapacityRecord } from './models/auditor-capacity.model';
import { CapacityStatuses as S } from './constants/auditor-capacity.constants';
import { SEED_DEC, SEED_NOV, event, ot, seedExtraTeamMonths, seedMonth, status } from './helper/auditor-capacity-seed.helper';

export const XYZ_BROADCAST_CAPACITY_RECORDS: AuditorCapacityRecord[] = [
  // Leena Mathew — Nov 2026: leave, half day, a training event, some overtime.
  seedMonth('2', SEED_NOV, 2026, {
    11: status(S.FullDayLeave), 19: status(S.SecondHalfLeave), 13: event(2, 30),
    3: ot(2), 6: ot(1, 15), 24: ot(2, 40),
  }, '2026-10-27'),

  // Omar Siddiqui — Nov 2026: full month + heavy overtime (over 100%).
  seedMonth('3', SEED_NOV, 2026, {
    2: ot(3), 4: ot(3, 30), 9: ot(2), 10: ot(4), 16: ot(3), 23: ot(2, 30), 27: ot(2),
    18: event(1, 30, ot(1)),
  }, '2026-10-30'),

  // Sneha Kulkarni — Nov 2026: one-week vacation + a public holiday.
  seedMonth('9', SEED_NOV, 2026, {
    16: status(S.Vacation), 17: status(S.Vacation), 18: status(S.Vacation), 19: status(S.Vacation), 20: status(S.Vacation),
    30: status(S.PublicHoliday), 5: ot(1),
  }, '2026-10-29'),

  // Leena Mathew — Dec 2026: National Day holidays, two events, overtime.
  seedMonth('2', SEED_DEC, 2026, {
    2: status(S.PublicHoliday), 3: status(S.PublicHoliday), 10: status(S.FullDayLeave), 16: status(S.FirstHalfLeave),
    14: event(2), 21: event(1, 20), 8: ot(2), 11: ot(1, 30), 17: ot(2, 10),
  }, '2026-11-11'),

  // Part of the rest of the team — Nov / Dec 2026 (some auditors have none on purpose).
  ...seedExtraTeamMonths('2026-10-28', '2026-11-12'),
];
