// Auditor-capacity seeds + in-memory store. The audit-firm records live here;
// the internal-audit records (DAR Exchange / XYZ Broadcast / Lulu Exchange)
// live in auditor-capacity-static-indi-org.data.ts and its siblings. Auditor
// ids refer to the active client's audit team (MEMBER_STATIC_DATA).
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import type { AuditorCapacityRecord } from './models/auditor-capacity.model';
import { CapacityStatuses } from './constants/auditor-capacity.constants';
import { SEED_DEC as DEC, SEED_NOV as NOV, event, ot, seedExtraTeamMonths, seedMonth } from './helper/auditor-capacity-seed.helper';
import { CAPACITY_INDI_ORG_RECORDS } from './auditor-capacity-static-indi-org.data';

/* ── Audit-firm seed (manager Michael Chen's team: Amy 2, Asiya 3, Elwin 9) ── */

const AUDIT_FIRM_CAPACITY_RECORDS: AuditorCapacityRecord[] = [
  // Amy Elsner — Nov 2026: 1 leave day, a half day, one training event, some overtime.
  seedMonth('2', NOV, 2026, {
    10: { status: CapacityStatuses.FullDayLeave },
    18: { status: CapacityStatuses.FirstHalfLeave },
    12: event(2),
    4: ot(2), 5: ot(1, 30), 25: ot(2, 50),
  }, '2026-10-28'),

  // Asiya Javayant — Nov 2026: full month + heavy overtime (over 100%).
  seedMonth('3', NOV, 2026, {
    3: ot(3), 4: ot(3), 5: ot(2, 30), 11: ot(4), 12: ot(3, 15), 19: ot(2), 26: ot(2, 45),
    20: event(1, 10, ot(1)),
  }, '2026-10-30'),

  // Elwin Sharvill — Nov 2026: one-week vacation + a public holiday.
  seedMonth('9', NOV, 2026, {
    23: { status: CapacityStatuses.Vacation },
    24: { status: CapacityStatuses.Vacation },
    25: { status: CapacityStatuses.Vacation },
    26: { status: CapacityStatuses.Vacation },
    27: { status: CapacityStatuses.Vacation },
    30: { status: CapacityStatuses.PublicHoliday },
    6: ot(1, 20),
  }, '2026-10-29'),

  // Amy Elsner — Dec 2026: UAE National Day holidays, two events, overtime.
  seedMonth('2', DEC, 2026, {
    2: { status: CapacityStatuses.PublicHoliday },
    3: { status: CapacityStatuses.PublicHoliday },
    9: { status: CapacityStatuses.FullDayLeave },
    15: { status: CapacityStatuses.SecondHalfLeave },
    17: event(2, 10),
    22: event(1),
    8: ot(2), 10: ot(1, 50), 16: ot(2, 30),
  }, '2026-11-12'),

  // Part of the rest of the team — Nov / Dec 2026 (some auditors have none on purpose).
  ...seedExtraTeamMonths('2026-10-30', '2026-11-14'),
];

/**
 * The live capacity store (until the API is wired in), picked by
 * CLIENT_MODE_VALUE like MEMBER_STATIC_DATA. It IS the active client's seed
 * array (same reference, like DIVISION_STATIC_COMPANIES), so a capacity added /
 * edited / deleted from the modal is written straight into that client's
 * static data and shows up on the listing page.
 */
const AUDITOR_CAPACITY_RECORDS: AuditorCapacityRecord[] =
  CLIENT_MODE_VALUE === 'internal-audit' ? CAPACITY_INDI_ORG_RECORDS : AUDIT_FIRM_CAPACITY_RECORDS;

/* ── Store API ──────────────────────────────────────────────────────────── */

function sameKey(r: AuditorCapacityRecord, auditorId: string, month: number, year: number): boolean {
  return r.auditorId === auditorId && r.month === month && r.year === year;
}

function cloneRecord(record: AuditorCapacityRecord): AuditorCapacityRecord {
  return { ...record, days: record.days.map((d) => ({ ...d })) };
}

/** All saved capacities, newest period first. */
export function listAuditorCapacities(): AuditorCapacityRecord[] {
  return AUDITOR_CAPACITY_RECORDS
    .map(cloneRecord)
    .sort((a, b) => b.year - a.year || b.month - a.month || b.savedAt.getTime() - a.savedAt.getTime());
}

export function findAuditorCapacity(auditorId: string, month: number, year: number): AuditorCapacityRecord | undefined {
  const found = AUDITOR_CAPACITY_RECORDS.find((r) => sameKey(r, auditorId, month, year));
  return found ? cloneRecord(found) : undefined;
}

/** Insert or replace the record for the same auditor + month + year. */
export function upsertAuditorCapacity(record: AuditorCapacityRecord): void {
  const copy = cloneRecord(record);
  const idx = AUDITOR_CAPACITY_RECORDS.findIndex((r) => sameKey(r, record.auditorId, record.month, record.year));
  if (idx >= 0) {
    AUDITOR_CAPACITY_RECORDS[idx] = copy;
  } else {
    AUDITOR_CAPACITY_RECORDS.push(copy);
  }
}

export function deleteAuditorCapacity(auditorId: string, month: number, year: number): void {
  const idx = AUDITOR_CAPACITY_RECORDS.findIndex((r) => sameKey(r, auditorId, month, year));
  if (idx >= 0) AUDITOR_CAPACITY_RECORDS.splice(idx, 1);
}
