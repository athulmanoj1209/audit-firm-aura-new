// Reads and updates the job-assignment in-memory store (JOB_ASSIGNMENT_RECORDS
// in ../auditor-assignment-static-data.ts) until the API is wired in. Auditor
// Capacity reads assignedMinutesFor() to show how much of a month's capacity is
// used; Assign Auditors reads the per-day functions to limit each day's hours.
import type { AssignmentType } from '../constants/auditor-assignment.constants';
import { monthsOfDays } from '../helper/job-capacity.helper';
import type { DayJobUsage, DayMinutes, JobAssignmentRecord } from '../models/job-assignment.model';
import { JOB_ASSIGNMENT_RECORDS } from '../auditor-assignment-static-data';

function cloneRecord(record: JobAssignmentRecord): JobAssignmentRecord {
  return {
    ...record,
    scopes: [...record.scopes],
    estimatedStart: new Date(record.estimatedStart),
    estimatedEnd: new Date(record.estimatedEnd),
    auditors: record.auditors.map((a) => ({
      ...a,
      byDay: a.byDay.map((d) => ({ ...d })),
      byMonth: a.byMonth.map((m) => ({ ...m })),
    })),
  };
}

/** Every saved job assignment (copies). */
export function listJobAssignments(): JobAssignmentRecord[] {
  return JOB_ASSIGNMENT_RECORDS.map(cloneRecord);
}

/**
 * Moves part of one auditor's hours on a job to another auditor (Reassign
 * Auditors). `moved` is the minutes per day taken off `fromAuditorId` and
 * added to `toAuditorId` in the same role; a share that drops to 0 minutes is
 * removed from the job.
 */
export function reassignJobShare(
  jobKey: string, type: AssignmentType, fromAuditorId: string, toAuditorId: string, moved: DayMinutes[],
): void {
  const job = JOB_ASSIGNMENT_RECORDS.find((r) => r.jobKey === jobKey);
  const from = job?.auditors.find((a) => a.auditorId === fromAuditorId && a.type === type);
  if (!job || !from) return;

  const movedOn = (date: string) => moved.find((x) => x.date === date)?.minutes ?? 0;

  from.byDay = from.byDay
    .map((d) => ({ ...d, minutes: Math.max(0, d.minutes - movedOn(d.date)) }))
    .filter((d) => d.minutes > 0);
  from.minutes = from.byDay.reduce((sum, d) => sum + d.minutes, 0);
  from.byMonth = monthsOfDays(from.byDay);
  if (from.minutes === 0) job.auditors = job.auditors.filter((a) => a !== from);

  let to = job.auditors.find((a) => a.auditorId === toAuditorId && a.type === type);
  if (!to) {
    to = { auditorId: toAuditorId, type, minutes: 0, byDay: [], byMonth: [] };
    job.auditors.push(to);
  }
  for (const d of moved.filter((x) => x.minutes > 0)) {
    const existing = to.byDay.find((x) => x.date === d.date);
    if (existing) existing.minutes += d.minutes;
    else to.byDay.push({ ...d });
  }
  to.byDay.sort((a, b) => a.date.localeCompare(b.date));
  to.minutes = to.byDay.reduce((sum, d) => sum + d.minutes, 0);
  to.byMonth = monthsOfDays(to.byDay);
}

/**
 * Per-day reallocation (single-job Reassign → Reallocate table). On every day
 * in `days` with minutes > 0 the old auditor's hours that day are removed in
 * full (not reduced) and the new auditor gets exactly the entered minutes in
 * the same role — a fresh allocation. A share that drops to 0 is removed.
 */
export function reallocateJobDays(
  jobKey: string, type: AssignmentType, fromAuditorId: string, toAuditorId: string, days: DayMinutes[],
): void {
  const job = JOB_ASSIGNMENT_RECORDS.find((r) => r.jobKey === jobKey);
  const from = job?.auditors.find((a) => a.auditorId === fromAuditorId && a.type === type);
  const given = days.filter((d) => d.minutes > 0);
  if (!job || !from || !given.length) return;

  const releasedDates = new Set(given.map((d) => d.date));
  from.byDay = from.byDay.filter((d) => !releasedDates.has(d.date));
  from.minutes = from.byDay.reduce((sum, d) => sum + d.minutes, 0);
  from.byMonth = monthsOfDays(from.byDay);
  if (from.minutes === 0) job.auditors = job.auditors.filter((a) => a !== from);

  let to = job.auditors.find((a) => a.auditorId === toAuditorId && a.type === type);
  if (!to) {
    to = { auditorId: toAuditorId, type, minutes: 0, byDay: [], byMonth: [] };
    job.auditors.push(to);
  }
  for (const d of given) {
    const existing = to.byDay.find((x) => x.date === d.date);
    if (existing) existing.minutes += d.minutes;
    else to.byDay.push({ ...d });
  }
  to.byDay.sort((a, b) => a.date.localeCompare(b.date));
  to.minutes = to.byDay.reduce((sum, d) => sum + d.minutes, 0);
  to.byMonth = monthsOfDays(to.byDay);
}

export function findJobAssignment(jobKey: string): JobAssignmentRecord | undefined {
  const found = JOB_ASSIGNMENT_RECORDS.find((r) => r.jobKey === jobKey);
  return found ? cloneRecord(found) : undefined;
}

/** Insert, or replace the whole team of the same job. */
export function upsertJobAssignment(record: JobAssignmentRecord): void {
  const copy = cloneRecord(record);
  const idx = JOB_ASSIGNMENT_RECORDS.findIndex((r) => r.jobKey === record.jobKey);
  if (idx >= 0) {
    JOB_ASSIGNMENT_RECORDS[idx] = copy;
  } else {
    JOB_ASSIGNMENT_RECORDS.push(copy);
  }
}

/**
 * Minutes of an auditor's capacity already assigned to jobs in one month
 * (month is 0-based). `excludeJobKey` leaves out the job being edited so its
 * old hours aren't counted twice.
 */
export function assignedMinutesFor(auditorId: string, month: number, year: number, excludeJobKey?: string): number {
  return JOB_ASSIGNMENT_RECORDS
    .filter((r) => r.jobKey !== excludeJobKey)
    .flatMap((r) => r.auditors)
    .filter((a) => a.auditorId === auditorId)
    .flatMap((a) => a.byMonth)
    .filter((m) => m.month === month && m.year === year)
    .reduce((sum, m) => sum + m.minutes, 0);
}

/** Other jobs an auditor works on that day (ISO date), with their hours. */
export function jobsOnDay(auditorId: string, isoDate: string, excludeJobKey?: string): DayJobUsage[] {
  return JOB_ASSIGNMENT_RECORDS
    .filter((r) => r.jobKey !== excludeJobKey)
    .flatMap((r) => r.auditors
      .filter((a) => a.auditorId === auditorId)
      .map((a) => ({ jobLabel: r.jobLabel, type: a.type, minutes: a.byDay.find((d) => d.date === isoDate)?.minutes ?? 0 })))
    .filter((u) => u.minutes > 0);
}

/** Minutes of an auditor's day already assigned to other jobs. */
export function assignedMinutesOnDay(auditorId: string, isoDate: string, excludeJobKey?: string): number {
  return jobsOnDay(auditorId, isoDate, excludeJobKey).reduce((sum, u) => sum + u.minutes, 0);
}
