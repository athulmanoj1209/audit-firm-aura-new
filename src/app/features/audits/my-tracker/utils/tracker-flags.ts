import { MS_PER_DAY } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { TRACKER_DUE_SOON_DAYS, TrackerView, TrackerViews } from '../constants/my-tracker.constants';
import type { TrackerCounts, TrackerRowFlags } from '../models/my-tracker.model';

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/**
 * Derives the due-date state of a tracker row.
 * @param flaggedOverdue the workflow already marked it overdue/escalated.
 */
export function trackerFlags(due: Date, isClosed: boolean, flaggedOverdue: boolean, now = new Date()): TrackerRowFlags {
  const daysToDue = Math.round((startOfDay(due) - startOfDay(now)) / MS_PER_DAY);
  const isOverdue = !isClosed && (flaggedOverdue || daysToDue < 0);
  const isDueSoon = !isClosed && !isOverdue && daysToDue <= TRACKER_DUE_SOON_DAYS;
  return { isClosed, isOverdue, isDueSoon, daysToDue };
}

export function matchesTrackerView(row: TrackerRowFlags, view: TrackerView): boolean {
  switch (view) {
    case TrackerViews.Active:  return !row.isClosed;
    case TrackerViews.Overdue: return row.isOverdue;
    case TrackerViews.DueSoon: return row.isDueSoon;
    case TrackerViews.Closed:  return row.isClosed;
    case TrackerViews.All:     return true;
  }
}

export function countTrackerRows(rows: readonly TrackerRowFlags[]): TrackerCounts {
  return {
    active:  rows.filter(r => !r.isClosed).length,
    overdue: rows.filter(r => r.isOverdue).length,
    dueSoon: rows.filter(r => r.isDueSoon).length,
    closed:  rows.filter(r => r.isClosed).length,
    total:   rows.length,
  };
}

/** Sorted, de-duplicated dropdown options from the given values (blanks dropped). */
export function distinctOptions(values: readonly (string | null | undefined)[]): { label: string; value: string }[] {
  return Array.from(new Set(values.filter((v): v is string => !!v)))
    .sort((a, b) => a.localeCompare(b))
    .map(v => ({ label: v, value: v }));
}

/** True when `date` falls inside the (possibly half-open) picker range; an empty range matches everything. */
export function inDateRange(date: Date, range: (Date | null)[] | null): boolean {
  const from = range?.[0];
  const to = range?.[1] ?? from;
  if (!from) return true;
  const t = startOfDay(date);
  return t >= startOfDay(from) && t <= startOfDay(to!);
}

/** Count shown on a view chip. */
export function countForView(counts: TrackerCounts, view: TrackerView): number {
  switch (view) {
    case TrackerViews.Active:  return counts.active;
    case TrackerViews.Overdue: return counts.overdue;
    case TrackerViews.DueSoon: return counts.dueSoon;
    case TrackerViews.Closed:  return counts.closed;
    case TrackerViews.All:     return counts.total;
  }
}
