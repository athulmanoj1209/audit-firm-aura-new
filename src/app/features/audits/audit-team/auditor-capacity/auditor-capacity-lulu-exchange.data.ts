// Auditor-capacity seed used when CLIENT_MODE_VALUE is 'internal-audit' and
// INTERNAL_AUDIT_CLIENT_KEY_VALUE is 'lulu-exchange'. Auditor ids refer to the
// Lulu Exchange audit team (member-lulu-exchange.data.ts): manager
// Rajesh Nair (1) → Priya Varghese (2), Mohammed Al Shamsi (3), Nikhil Joseph (9).
import type { AuditorCapacityRecord } from './models/auditor-capacity.model';
import { CapacityStatuses as S } from './constants/auditor-capacity.constants';
import { SEED_DEC, SEED_NOV, event, ot, seedExtraTeamMonths, seedMonth, status } from './helper/auditor-capacity-seed.helper';

export const LULU_EXCHANGE_CAPACITY_RECORDS: AuditorCapacityRecord[] = [
  // Priya Varghese — Nov 2026: leave, half day, a training event, some overtime.
  seedMonth('2', SEED_NOV, 2026, {
    9: status(S.FullDayLeave), 17: status(S.FirstHalfLeave), 12: event(2),
    5: ot(2, 20), 10: ot(1), 26: ot(3),
  }, '2026-10-26'),

  // Mohammed Al Shamsi — Nov 2026: full month + heavy overtime (over 100%).
  seedMonth('3', SEED_NOV, 2026, {
    3: ot(3, 15), 5: ot(3), 11: ot(4), 12: ot(2, 45), 17: ot(3), 24: ot(2, 30), 25: ot(2),
    19: event(1, 10, ot(1, 30)),
  }, '2026-10-31'),

  // Nikhil Joseph — Nov 2026: one-week vacation + a public holiday.
  seedMonth('9', SEED_NOV, 2026, {
    23: status(S.Vacation), 24: status(S.Vacation), 25: status(S.Vacation), 26: status(S.Vacation), 27: status(S.Vacation),
    30: status(S.PublicHoliday), 4: ot(1, 40),
  }, '2026-10-28'),

  // Priya Varghese — Dec 2026: National Day holidays, two events, overtime.
  seedMonth('2', SEED_DEC, 2026, {
    2: status(S.PublicHoliday), 3: status(S.PublicHoliday), 8: status(S.FullDayLeave), 15: status(S.SecondHalfLeave),
    17: event(1, 45), 23: event(1), 9: ot(2), 14: ot(1, 50), 18: ot(2, 20),
  }, '2026-11-10'),

  // Part of the rest of the team — Nov / Dec 2026 (some auditors have none on purpose).
  ...seedExtraTeamMonths('2026-10-27', '2026-11-11'),
];
