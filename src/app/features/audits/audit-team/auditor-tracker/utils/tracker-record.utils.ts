import type { DashboardTagSeverity } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard-labels.constants';
import {
  AUDITOR_TRACKER_DATE_FORMAT,
  AUDITOR_TRACKER_DATE_LOCALE,
  AUDITOR_TRACKER_EMPTY_VALUE,
  TRACKER_DEFAULT_SEVERITY,
  TRACKER_RECORD_STATUS_SEVERITY,
  TRACKER_RECORD_TYPE_ORDER,
  type TrackerRecordType,
} from '../constants/auditor-tracker.constants';
import type { TrackerRecord } from '../models/auditor-tracker.model';

/**
 * True when the record's date is within Date From / Date To (whole days,
 * both inclusive). Either bound may be empty: From only = "on or after",
 * To only = "on or before", neither = everything matches. Records without
 * a date never match once a bound is set.
 */
export function matchesDateRange(record: TrackerRecord, dateFrom: Date | null, dateTo: Date | null): boolean {
  if (!dateFrom && !dateTo) return true;
  if (!record.date) return false;
  if (dateFrom) {
    const from = new Date(dateFrom); from.setHours(0, 0, 0, 0);
    if (record.date < from) return false;
  }
  if (dateTo) {
    const to = new Date(dateTo); to.setHours(23, 59, 59, 999);
    if (record.date > to) return false;
  }
  return true;
}

export function formatTrackerDate(d: Date | null): string {
  return d ? d.toLocaleDateString(AUDITOR_TRACKER_DATE_LOCALE, AUDITOR_TRACKER_DATE_FORMAT) : AUDITOR_TRACKER_EMPTY_VALUE;
}

export function recordStatusSeverity(record: TrackerRecord): DashboardTagSeverity {
  return TRACKER_RECORD_STATUS_SEVERITY[record.type][record.status] ?? TRACKER_DEFAULT_SEVERITY;
}

/** Record count per type, in display order (types with no records included as 0). */
export function countByType(records: TrackerRecord[]): Record<TrackerRecordType, number> {
  const counts = Object.fromEntries(TRACKER_RECORD_TYPE_ORDER.map(t => [t, 0])) as Record<TrackerRecordType, number>;
  for (const r of records) counts[r.type]++;
  return counts;
}

/** Newest first; undated records last. */
export function byDateDesc(a: TrackerRecord, b: TrackerRecord): number {
  if (!a.date || !b.date) return Number(!a.date) - Number(!b.date);
  return b.date.getTime() - a.date.getTime();
}
