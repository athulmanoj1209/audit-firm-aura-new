// Auditor-capacity seed used when CLIENT_MODE_VALUE is 'internal-audit' — the
// DAR Exchange records below, or the XYZ Broadcast / Lulu Exchange records,
// picked by INTERNAL_AUDIT_CLIENT_KEY_VALUE (same switch as
// member-static-indi-org.data.ts). DAR Exchange auditor ids refer to its audit
// team: manager Hamid Qureshi (1) → Divya Raman (2), Tariq Mahmood (3), Aisha Rahimi (9).
import { INTERNAL_AUDIT_CLIENT_KEY_VALUE } from '@/app/core/config/client-mode';
import type { AuditorCapacityRecord } from './models/auditor-capacity.model';
import { CapacityStatuses as S } from './constants/auditor-capacity.constants';
import { SEED_DEC, SEED_NOV, event, ot, seedExtraTeamMonths, seedMonth, status } from './helper/auditor-capacity-seed.helper';
import { XYZ_BROADCAST_CAPACITY_RECORDS } from './auditor-capacity-static-xyz-broadcast.data';
import { LULU_EXCHANGE_CAPACITY_RECORDS } from './auditor-capacity-lulu-exchange.data';

export const DAR_EXCHANGE_CAPACITY_RECORDS: AuditorCapacityRecord[] = [
  // Divya Raman — Nov 2026: leave, half day, a training event, some overtime.
  seedMonth('2', SEED_NOV, 2026, {
    12: status(S.FullDayLeave), 20: status(S.FirstHalfLeave), 18: event(2, 15),
    2: ot(2), 9: ot(1, 45), 23: ot(2, 30),
  }, '2026-10-28'),

  // Tariq Mahmood — Nov 2026: full month + heavy overtime (over 100%).
  seedMonth('3', SEED_NOV, 2026, {
    3: ot(3), 6: ot(3), 10: ot(2, 30), 13: ot(4), 17: ot(3, 15), 24: ot(2), 26: ot(2, 45),
    19: event(1, 20, ot(1)),
  }, '2026-10-30'),

  // Aisha Rahimi — Nov 2026: one-week vacation + a public holiday.
  seedMonth('9', SEED_NOV, 2026, {
    9: status(S.Vacation), 10: status(S.Vacation), 11: status(S.Vacation), 12: status(S.Vacation), 13: status(S.Vacation),
    30: status(S.PublicHoliday), 4: ot(1, 10),
  }, '2026-10-29'),

  // Divya Raman — Dec 2026: National Day holidays, two events, overtime.
  seedMonth('2', SEED_DEC, 2026, {
    2: status(S.PublicHoliday), 3: status(S.PublicHoliday), 9: status(S.FullDayLeave), 16: status(S.SecondHalfLeave),
    15: event(2), 22: event(1, 30), 7: ot(2), 10: ot(1, 40), 17: ot(2, 30),
  }, '2026-11-12'),

  // Part of the rest of the team — Nov / Dec 2026 (some auditors have none on purpose).
  ...seedExtraTeamMonths('2026-10-29', '2026-11-13'),
];

export const CAPACITY_INDI_ORG_RECORDS: AuditorCapacityRecord[] =
  INTERNAL_AUDIT_CLIENT_KEY_VALUE === 'xyz-broadcast' ? XYZ_BROADCAST_CAPACITY_RECORDS
  : INTERNAL_AUDIT_CLIENT_KEY_VALUE === 'lulu-exchange' ? LULU_EXCHANGE_CAPACITY_RECORDS
  : DAR_EXCHANGE_CAPACITY_RECORDS;
