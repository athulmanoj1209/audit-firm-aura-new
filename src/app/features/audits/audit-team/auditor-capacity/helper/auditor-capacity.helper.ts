import type {
  AuditorCapacityRecord,
  CapacityCalendarCell,
  CapacityDayRow,
  CapacityDayView,
  CapacitySummary,
} from '../models/auditor-capacity.model';
import {
  CapacityBands,
  CapacityStatuses,
  type CapacityBand,
  CAPACITY_CALENDAR_COLUMN_OF_DAY,
  CAPACITY_HOURS_BY_STATUS,
  CAPACITY_OVER_THRESHOLD_PCT,
  CAPACITY_UNDER_THRESHOLD_PCT,
  CAPACITY_OVERTIME_STATUSES,
  CAPACITY_WEEKEND_DAYS,
  CAPACITY_WORKING_DAY_HOURS,
} from '../constants/auditor-capacity.constants';
import { formatEventTime } from '../constants/auditor-capacity-labels.constants';

/* ── Dates ──────────────────────────────────────────────────────────────── */

export function toIsoDate(date: Date): string {
  const mm = (date.getMonth() + 1).toString().padStart(2, '0');
  const dd = date.getDate().toString().padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function isWeekendIso(iso: string): boolean {
  return CAPACITY_WEEKEND_DAYS.includes(parseIsoDate(iso).getDay());
}

/** Every day of the month, prefilled: Sat/Sun = Weekend, others = Available, no event / overtime. */
export function buildDefaultMonthRows(month: number, year: number): CapacityDayRow[] {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rows: CapacityDayRow[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIsoDate(new Date(year, month, day));
    rows.push({
      date: iso,
      status: isWeekendIso(iso) ? CapacityStatuses.Weekend : CapacityStatuses.Available,
      eventHours: 0,
      eventMinutes: 0,
      overtimeHours: 0,
      overtimeMinutes: 0,
    });
  }
  return rows;
}

/* ── Per-day hours (all in minutes) ─────────────────────────────────────── */

/** Available time of a day (Organization Event = working day − event time). */
export function availableMinutesOf(row: CapacityDayRow): number {
  if (row.status === CapacityStatuses.OrganizationEvent) {
    const eventMinutes = row.eventHours * 60 + row.eventMinutes;
    return Math.max(0, CAPACITY_WORKING_DAY_HOURS * 60 - eventMinutes);
  }
  return CAPACITY_HOURS_BY_STATUS[row.status] * 60;
}

export function canAddOvertime(row: CapacityDayRow): boolean {
  return CAPACITY_OVERTIME_STATUSES.includes(row.status);
}

/** Overtime of a day (0 for statuses that can't have overtime). */
export function overtimeMinutesOf(row: CapacityDayRow): number {
  return canAddOvertime(row) ? (row.overtimeHours ?? 0) * 60 + (row.overtimeMinutes ?? 0) : 0;
}

/* ── Formatting ─────────────────────────────────────────────────────────── */

/** Minutes → hours.minutes ("6.50" = 6 h 50 min; whole hours stay "9"). */
export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? String(hours) : formatEventTime(hours, minutes);
}

/* ── Month summary (list view) ──────────────────────────────────────────── */

/**
 * Totals of one saved month.
 * Capacity % = (available + overtime) ÷ (weekdays × 9 h); can go above 100% with overtime.
 */
export function summarizeCapacity(record: AuditorCapacityRecord): CapacitySummary {
  let weekdays = 0;
  let workingDays = 0;
  let availableMinutes = 0;
  let overtimeMinutes = 0;
  let leaveDays = 0;
  let vacationDays = 0;
  let publicHolidays = 0;
  let weekendDays = 0;
  let eventDays = 0;
  let eventMinutes = 0;

  for (const row of record.days) {
    if (!isWeekendIso(row.date)) weekdays++;

    const available = availableMinutesOf(row);
    availableMinutes += available;
    overtimeMinutes += overtimeMinutesOf(row);
    if (available > 0) workingDays++;

    switch (row.status) {
      case CapacityStatuses.FullDayLeave: leaveDays += 1; break;
      case CapacityStatuses.FirstHalfLeave:
      case CapacityStatuses.SecondHalfLeave: leaveDays += 0.5; break;
      case CapacityStatuses.Vacation: vacationDays++; break;
      case CapacityStatuses.PublicHoliday: publicHolidays++; break;
      case CapacityStatuses.Weekend: weekendDays++; break;
      case CapacityStatuses.OrganizationEvent:
        eventDays++;
        eventMinutes += row.eventHours * 60 + row.eventMinutes;
        break;
    }
  }

  const standardMinutes = weekdays * CAPACITY_WORKING_DAY_HOURS * 60;
  const totalMinutes = availableMinutes + overtimeMinutes;

  return {
    weekdays,
    workingDays,
    standardMinutes,
    availableMinutes,
    overtimeMinutes,
    totalMinutes,
    capacityPct: standardMinutes > 0 ? Math.round((totalMinutes / standardMinutes) * 100) : 0,
    leaveDays,
    vacationDays,
    publicHolidays,
    weekendDays,
    eventDays,
    eventMinutes,
  };
}

/* ── Profile drawer ─────────────────────────────────────────────────────── */

/** Under / on target / over band of a capacity %. */
export function capacityBandOf(pct: number): CapacityBand {
  if (pct > CAPACITY_OVER_THRESHOLD_PCT) return CapacityBands.Over;
  if (pct < CAPACITY_UNDER_THRESHOLD_PCT) return CapacityBands.Under;
  return CapacityBands.OnTarget;
}

/** One saved day row → display values (all hours in minutes). */
export function toDayView(row: CapacityDayRow): CapacityDayView {
  return {
    date: row.date,
    day: parseIsoDate(row.date).getDate(),
    status: row.status,
    availableMinutes: availableMinutesOf(row),
    overtimeMinutes: overtimeMinutesOf(row),
    eventMinutes: row.status === CapacityStatuses.OrganizationEvent ? row.eventHours * 60 + row.eventMinutes : 0,
  };
}

/** Monday-first month grid: leading nulls up to the weekday of day 1, then every day in order. */
export function buildCalendarCells(record: AuditorCapacityRecord): CapacityCalendarCell[] {
  const days = [...record.days].sort((a, b) => a.date.localeCompare(b.date)).map(toDayView);
  const leading = CAPACITY_CALENDAR_COLUMN_OF_DAY[new Date(record.year, record.month, 1).getDay()];
  return [...Array<CapacityCalendarCell>(leading).fill(null), ...days];
}

/** Days that aren't a plain full Available day or a Weekend, plus any day with overtime. */
export function nonStandardDays(record: AuditorCapacityRecord): CapacityDayView[] {
  return [...record.days]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(toDayView)
    .filter((d) =>
      d.overtimeMinutes > 0 ||
      (d.status !== CapacityStatuses.Available && d.status !== CapacityStatuses.Weekend),
    );
}
