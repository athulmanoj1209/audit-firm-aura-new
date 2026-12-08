import {
  CAPACITY_WEEKEND_DAYS,
  CAPACITY_WORKING_DAY_HOURS,
} from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity.constants';
import { parseIsoDate, toIsoDate } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { MS_PER_MINUTE, WORKING_DAY_START_HOUR } from '../constants/auditor-assignment.constants';
import type { DayMinutes, JobAuditorShare, MonthMinutes } from '../models/job-assignment.model';

/**
 * Working minutes of [start, end) per calendar day. Only time inside each
 * weekday's working window (WORKING_DAY_START_HOUR → + CAPACITY_WORKING_DAY_HOURS)
 * counts; weekends (CAPACITY_WEEKEND_DAYS) count as zero. Days with no
 * working time are left out.
 */
export function workingMinutesByDay(start: Date, end: Date): DayMinutes[] {
  const days: DayMinutes[] = [];
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (day < end) {
    if (!CAPACITY_WEEKEND_DAYS.includes(day.getDay())) {
      const windowStart = new Date(day);
      windowStart.setHours(WORKING_DAY_START_HOUR, 0, 0, 0);
      const windowEnd = new Date(day);
      windowEnd.setHours(WORKING_DAY_START_HOUR + CAPACITY_WORKING_DAY_HOURS, 0, 0, 0);
      const from = Math.max(start.getTime(), windowStart.getTime());
      const to = Math.min(end.getTime(), windowEnd.getTime());
      const minutes = Math.floor((to - from) / MS_PER_MINUTE);
      if (minutes > 0) days.push({ date: toIsoDate(day), minutes });
    }
    day.setDate(day.getDate() + 1);
  }
  return days;
}

/** Per-day minutes summed per calendar month (in date order). */
export function monthsOfDays(days: DayMinutes[]): MonthMinutes[] {
  const months = new Map<string, MonthMinutes>();
  for (const d of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    if (d.minutes <= 0) continue;
    const date = parseIsoDate(d.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const entry = months.get(key) ?? { month: date.getMonth(), year: date.getFullYear(), minutes: 0 };
    entry.minutes += d.minutes;
    months.set(key, entry);
  }
  return [...months.values()];
}

/** Working minutes of [start, end) per calendar month. Months with no working time are left out. */
export function workingMinutesByMonth(start: Date, end: Date): MonthMinutes[] {
  return monthsOfDays(workingMinutesByDay(start, end));
}

/** Total working minutes of [start, end). */
export function workingMinutesBetween(start: Date, end: Date): number {
  return workingMinutesByDay(start, end).reduce((sum, d) => sum + d.minutes, 0);
}

/** Every calendar date (ISO) touched by [start, end], weekends included. */
export function datesBetween(start: Date, end: Date): string[] {
  const dates: string[] = [];
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  while (day <= last) {
    dates.push(toIsoDate(day));
    day.setDate(day.getDate() + 1);
  }
  return dates;
}

/**
 * The job's working minutes per day that are still ahead of `now`: past days
 * drop out and today keeps only the working time after the current moment
 * (e.g. 14:00 on a 09:00–18:00 day → 4 hrs). Used when reallocating a job
 * that has already started.
 */
export function remainingJobWindow(start: Date, end: Date, now: Date = new Date()): DayMinutes[] {
  const from = new Date(Math.max(start.getTime(), now.getTime()));
  return from < end ? workingMinutesByDay(from, end) : [];
}

/** True when the ISO date is before today's date (local). */
export function isPastDay(isoDate: string, now: Date = new Date()): boolean {
  return isoDate < toIsoDate(now);
}

/**
 * The part of an auditor's job hours that falls inside a reassignment period:
 * the hours entered on each day the period's working time touches. Empty when
 * the period doesn't overlap any of those days.
 */
export function shareInsidePeriod(share: JobAuditorShare, from: Date, to: Date): DayMinutes[] {
  if (to <= from) return [];
  const inPeriod = new Set(workingMinutesByDay(from, to).map((d) => d.date));
  return share.byDay.filter((d) => d.minutes > 0 && inPeriod.has(d.date)).map((d) => ({ ...d }));
}
