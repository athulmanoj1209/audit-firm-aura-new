import type { AuditorCapacityRecord, CapacityDayRow } from '../models/auditor-capacity.model';
import { CapacityStatuses } from '../constants/auditor-capacity.constants';
import { buildDefaultMonthRows } from './auditor-capacity.helper';

/* Builders shared by the per-client capacity seed files. */

/** 0-based months used by the seeds. */
export const SEED_NOV = 10;
export const SEED_DEC = 11;

/** Default month (weekends + Available) with the given day-of-month overrides applied. */
export function seedMonth(
  auditorId: string,
  month: number,
  year: number,
  overrides: Record<number, Partial<CapacityDayRow>>,
  savedAt: string,
): AuditorCapacityRecord {
  const days = buildDefaultMonthRows(month, year).map((row, i) => ({ ...row, ...(overrides[i + 1] ?? {}) }));
  return { auditorId, month, year, days, savedAt: new Date(savedAt) };
}

/** Overtime on a day. */
export const ot = (overtimeHours: number, overtimeMinutes = 0): Partial<CapacityDayRow> =>
  ({ overtimeHours, overtimeMinutes });

/** Organization Event And Training day (optionally with overtime via `extra`). */
export const event = (eventHours: number, eventMinutes = 0, extra: Partial<CapacityDayRow> = {}): Partial<CapacityDayRow> =>
  ({ status: CapacityStatuses.OrganizationEvent, eventHours, eventMinutes, ...extra });

export const status = (s: CapacityDayRow['status']): Partial<CapacityDayRow> => ({ status: s });

/* ── Extra Nov / Dec 2026 capacity for part of the team ─────────────────── */
// Member ids are the same in every client, so each client seed applies these
// patterns to its own team (same pattern per client, like the original
// records). Weekends: Nov 2026 = 1, 7–8, 14–15, 21–22, 28–29;
// Dec 2026 = 5–6, 12–13, 19–20, 26–27 — overrides only touch weekdays.

type DayOverrides = Record<number, Partial<CapacityDayRow>>;
const S = CapacityStatuses;
const days = (from: number, to: number, row: Partial<CapacityDayRow>): DayOverrides =>
  Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [from + i, row]));

// Not every auditor has capacity — on purpose, so Assign / Reassign show
// some people as "No capacity". Together with each client's own records
// (Nov: 2, 3, 9; Dec: 2) the result is, in every client:
//   both months: 1, 2, 8 · Nov only: 3, 5, 9, 10, 15 · Dec only: 4, 13
//   no capacity: 6, 11, 12, 14, 16 (7 is blocked)

/** Nov 2026 extras. */
const EXTRA_NOV_2026: Record<string, DayOverrides> = {
  '1':  { 30: status(S.PublicHoliday), 11: event(3), 4: ot(1, 30), 18: ot(2) },
  '5':  { ...days(16, 20, status(S.Vacation)), 30: status(S.PublicHoliday) },
  '8':  { 2: ot(3), 9: ot(3), 16: ot(2, 30), 23: ot(3), 25: ot(2), 30: status(S.PublicHoliday) },
  '10': { 12: status(S.FirstHalfLeave), 13: status(S.FullDayLeave), 30: status(S.PublicHoliday), 20: ot(1, 30) },
  '15': { 12: event(2), 5: ot(1), 19: ot(1, 30), 26: ot(2), 30: status(S.PublicHoliday) },
};

/** Dec 2026 extras — National Day (2–3) is a public holiday for everyone. */
const EXTRA_DEC_2026: Record<string, DayOverrides> = {
  '1':  { 9: event(2), 24: status(S.FullDayLeave), 8: ot(1) },
  '4':  { ...days(28, 31, status(S.Vacation)), 16: event(1, 30) },
  '8':  { ...days(21, 25, status(S.Vacation)), 1: ot(2), 4: ot(2) },
  '13': { 8: ot(2), 22: status(S.SecondHalfLeave) },
};

const NATIONAL_DAY_DEC_2026: DayOverrides = { 2: status(S.PublicHoliday), 3: status(S.PublicHoliday) };

/** The extra Nov + Dec 2026 records for a client's team (saved-at dates per month). */
export function seedExtraTeamMonths(savedNov: string, savedDec: string): AuditorCapacityRecord[] {
  return [
    ...Object.entries(EXTRA_NOV_2026).map(([id, o]) => seedMonth(id, SEED_NOV, 2026, o, savedNov)),
    ...Object.entries(EXTRA_DEC_2026).map(([id, o]) =>
      seedMonth(id, SEED_DEC, 2026, { ...NATIONAL_DAY_DEC_2026, ...o }, savedDec)),
  ];
}
