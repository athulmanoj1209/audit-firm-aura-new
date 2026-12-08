// Per-day capacity of one auditor on one job day — shared by Assign Auditors
// (Allocate hours table) and Reassign Auditors (Reallocate table) so both
// apply the same limits, status pills and Day details content.
import { CapacityStatuses } from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity.constants';
import {
  CAPACITY_DATE_LOCALE,
  CAPACITY_STATUS_LABELS,
  capacityEventLabel,
} from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity-labels.constants';
import { findAuditorCapacity } from '@/app/features/audits/audit-team/auditor-capacity/auditor-capacity-static-data';
import {
  availableMinutesOf,
  formatMinutes,
  isWeekendIso,
  overtimeMinutesOf,
  parseIsoDate,
} from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import type { AuditorCapacityRecord } from '@/app/features/audits/audit-team/auditor-capacity/models/auditor-capacity.model';
import { jobsOnDay } from '../services/job-assignment.service';
import { MINUTES_PER_HOUR } from '../constants/auditor-assignment.constants';
import { DAY_BLOCK_REASONS, availablePartTag } from '../constants/auditor-assignment-messages.constants';
import type { AllocationDayTone, DayBreakdown, DayInfoTag } from '../models/job-assignment.model';

/** Capacity record of an auditor for one month (month is 0-based), or null when none was added. */
export type CapacityLookup = (auditorId: string, month: number, year: number) => AuditorCapacityRecord | null;

/** A lookup that reads each auditor-month once (findAuditorCapacity copies the whole month each call). */
export function createCapacityLookup(): CapacityLookup {
  const cache = new Map<string, AuditorCapacityRecord | null>();
  return (auditorId, month, year) => {
    const key = `${auditorId}|${year}|${month}`;
    if (!cache.has(key)) cache.set(key, findAuditorCapacity(auditorId, month, year) ?? null);
    return cache.get(key)!;
  };
}

export interface DayBreakdownOptions {
  /** Job left out of "other jobs" (the job being edited); omit to count every job. */
  excludeJobKey?: string;
  /** Minutes currently entered for this day (shown in Day details). */
  enteredMinutes?: number;
}

/**
 * One auditor on one day: capacity (available + overtime) − hours on other
 * jobs = remaining; the most that can be entered is that, capped by the
 * job's own working time on the day (`jobWindowMinutes`).
 */
export function computeDayBreakdown(
  auditorId: string,
  isoDate: string,
  jobWindowMinutes: number,
  capacityOf: CapacityLookup,
  opts: DayBreakdownOptions = {},
): DayBreakdown {
  const date = parseIsoDate(isoDate);
  const record = capacityOf(auditorId, date.getMonth(), date.getFullYear());
  const row = record?.days.find(d => d.date === isoDate) ?? null;

  const availableMinutes = row ? availableMinutesOf(row) : 0;
  const overtimeMinutes = row ? overtimeMinutesOf(row) : 0;
  const capacityMinutes = availableMinutes + overtimeMinutes;
  const otherJobs = row ? jobsOnDay(auditorId, isoDate, opts.excludeJobKey) : [];
  const otherJobsMinutes = otherJobs.reduce((sum, j) => sum + j.minutes, 0);
  const remainingMinutes = Math.max(0, capacityMinutes - otherJobsMinutes);
  const maxMinutes = Math.min(remainingMinutes, jobWindowMinutes);

  let status = row?.status ?? null;
  if (!row && isWeekendIso(isoDate)) status = CapacityStatuses.Weekend;
  const blockReason: DayBreakdown['blockReason'] =
    status === CapacityStatuses.Weekend && capacityMinutes === 0 ? CapacityStatuses.Weekend
    : !row ? 'no-capacity'
    : capacityMinutes === 0 ? row.status
    : remainingMinutes === 0 ? 'fully-booked'
    : jobWindowMinutes === 0 ? 'outside-job-window'
    : null;

  return {
    date: isoDate,
    status,
    eventMinutes: row?.status === CapacityStatuses.OrganizationEvent ? row.eventHours * MINUTES_PER_HOUR + row.eventMinutes : 0,
    hasCapacity: !!row,
    availableMinutes,
    overtimeMinutes,
    capacityMinutes,
    otherJobs,
    otherJobsMinutes,
    remainingMinutes,
    jobWindowMinutes,
    maxMinutes,
    enteredMinutes: opts.enteredMinutes ?? 0,
    blockReason,
  };
}

/** Status / reason text of a day, e.g. "Full Day Leave", "Capacity not added", "Organization Event And Training - 1.30 hrs". */
export function dayNote(b: DayBreakdown): string {
  switch (b.blockReason) {
    case 'no-capacity': return DAY_BLOCK_REASONS.NoCapacity;
    case 'fully-booked': return DAY_BLOCK_REASONS.FullyBooked;
    case 'outside-job-window': return DAY_BLOCK_REASONS.OutsideJobWindow;
    case null: break;
    default: return CAPACITY_STATUS_LABELS[b.blockReason];
  }
  if (b.status === CapacityStatuses.OrganizationEvent) {
    return capacityEventLabel(Math.floor(b.eventMinutes / MINUTES_PER_HOUR), b.eventMinutes % MINUTES_PER_HOUR);
  }
  return b.status && b.status !== CapacityStatuses.Available ? CAPACITY_STATUS_LABELS[b.status] : '';
}

/** Colour of a day's status pill in the per-day tables. */
export function dayTone(b: DayBreakdown): AllocationDayTone {
  if (b.blockReason === 'no-capacity' || b.blockReason === 'fully-booked') return 'off';
  if (b.status === CapacityStatuses.Weekend || b.status === CapacityStatuses.PublicHoliday || b.blockReason === 'outside-job-window') return 'neutral';
  if (b.status === CapacityStatuses.Available && !b.blockReason) return 'ok';
  return 'warn';
}

/** Status tags of a day — two when the day is partly available (half-day leave / org event). */
export function dayTags(b: DayBreakdown): DayInfoTag[] {
  if (!b.hasCapacity) {
    return [{ label: b.status === CapacityStatuses.Weekend ? CAPACITY_STATUS_LABELS[CapacityStatuses.Weekend] : DAY_BLOCK_REASONS.NoCapacity, tone: 'off' }];
  }
  const status = b.status!;
  switch (status) {
    case CapacityStatuses.Available:
      return [{ label: CAPACITY_STATUS_LABELS[status], tone: 'ok' }];
    case CapacityStatuses.OrganizationEvent:
      return [
        { label: availablePartTag(formatMinutes(b.availableMinutes)), tone: 'ok' },
        { label: dayNote({ ...b, blockReason: null }), tone: 'warn' },
      ];
    case CapacityStatuses.FirstHalfLeave:
    case CapacityStatuses.SecondHalfLeave:
      return [
        { label: CAPACITY_STATUS_LABELS[status], tone: 'warn' },
        { label: availablePartTag(formatMinutes(b.availableMinutes)), tone: 'ok' },
      ];
    default:
      return [{ label: CAPACITY_STATUS_LABELS[status], tone: 'off' }];
  }
}

/** "Mon, 24 Nov 2026" */
export function dayDateLabel(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString(CAPACITY_DATE_LOCALE, {
    weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
  });
}

/** Date cell texts of a table row: full label, "Mon", "24 Nov 2026". */
export function dayRowLabels(isoDate: string): { label: string; weekday: string; dayMonth: string } {
  const date = parseIsoDate(isoDate);
  return {
    label: dayDateLabel(isoDate),
    weekday: date.toLocaleDateString(CAPACITY_DATE_LOCALE, { weekday: 'short' }),
    dayMonth: date.toLocaleDateString(CAPACITY_DATE_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' }),
  };
}
