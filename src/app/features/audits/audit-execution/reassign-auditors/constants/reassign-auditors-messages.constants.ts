/* ── User-facing text for the reassign-auditors module ────────────────── */

import { MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE } from './reassign-auditors.constants';

export const reassignmentSuccessLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.oneReassignmentSuccess:Successfully reassigned 1 task`
    : $localize`:@@audit.assignment.reassignmentsSuccess:Successfully reassigned ${count}:count: tasks`;

export const reassignConfirmDialog = (count: number, fromAuditor: string) => ({
  title: $localize`:@@audit.assignment.confirmReassignmentsTitle:Confirm Reassignments`,
  message: $localize`:@@audit.assignment.confirmReassignmentsMessage:Apply ${count}:count: reassignment(s) from ${fromAuditor}:auditor:? Affected auditors will be notified.`,
  action: 'approve' as const,
  confirmLabel: $localize`:@@audit.assignment.yesApply:Yes, Apply`,
});

export const REASSIGN_PLACEHOLDERS = {
  Auditor: $localize`:@@audit.assignment.selectAuditor:Select an auditor…`,
  SearchAuditor: $localize`:@@audit.assignment.searchAuditor:Search auditor…`,
  Search: $localize`:@@common.searchPlaceholder:Search…`,
  SearchWorkload: $localize`:@@audit.assignment.searchScopeJob:Search scope or job…`,
  BulkTarget: $localize`:@@audit.assignment.reassignToPlaceholder:Reassign to…`,
  BulkFrom: $localize`:@@audit.assignment.bulkFrom:From *`,
  BulkTo: $localize`:@@audit.assignment.bulkTo:To *`,
  PickTarget: $localize`:@@audit.assignment.chooseAuditor:Choose auditor…`,
  PickDate: $localize`:@@audit.assignment.selectDateTime:Select date & time`,
  Reason: $localize`:@@audit.assignment.reasonPlaceholder:Add a reason for all (optional)`,
} as const;

export const REASSIGN_PICKER_HINTS = {
  Required: $localize`:@@audit.assignment.auditorPeriodRequired:Auditor and full period (from & to) are required`,
} as const;

export const stagedHint = (count: number): string =>
  count > 1
    ? $localize`:@@audit.assignment.jobsStaged:${count}:count: jobs staged · applied on Confirm`
    : $localize`:@@audit.assignment.jobStaged:This job is staged · applied on Confirm`;

export const APPLYING_LABEL = $localize`:@@audit.assignment.applying:Applying…`;

export const confirmReassignmentsLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.confirmReassignment:Confirm reassignment`
    : $localize`:@@audit.assignment.confirmReassignments:Confirm reassignments`;

export const SOME_JOBS_STAGED = $localize`:@@audit.assignment.someJobsStaged:Some jobs staged`;

/* ── Capacity checks (same rules as Assign Auditors) ──────────────────── */

export const REASSIGN_CAPACITY_MESSAGES = {
  FullTitle: $localize`:@@audit.assignment.capacityFull:Capacity full`,
  NoOverlapTitle: $localize`:@@audit.assignment.outsideJobPeriod:Outside the job period`,
  AlreadyOnJobTitle: $localize`:@@audit.assignment.alreadyOnJob:Already on this job`,
} as const;

export const reassignNoOverlap = (jobName: string): string =>
  $localize`:@@audit.assignment.noOverlap:The reassignment period doesn't overlap the working hours of "${jobName}:jobName:".`;

export const reassignAlreadyOnJob = (name: string, jobName: string): string =>
  $localize`:@@audit.assignment.auditorAlreadyOnJob:${name}:name: already has another role on "${jobName}:jobName:".`;

/* ── Reallocate (single-job reassign: per-day table over the job period) ── */

export const REALLOCATE_LABELS = {
  Button: $localize`:@@audit.assignment.reallocate:Reallocate`,
  Title: $localize`:@@audit.assignment.reallocateHours:Reallocate hours`,
  PickTargetHint: $localize`:@@audit.assignment.reallocatePickTargetHint:Choose the auditor to reassign to, then click Reallocate`,
  ReadyHint: $localize`:@@audit.assignment.reallocateReadyHint:Click Reallocate to enter the new auditor's hours per day`,
  AssignHours: $localize`:@@audit.assignment.assignHours:Assign hrs`,
  AvailableHint: $localize`:@@audit.assignment.availableHoursHint:Available = the most the new auditor can take that day (capacity − other jobs, within the job's remaining working time).`,
  FromHint: $localize`:@@audit.assignment.currentAuditorHoursHint:Hours the current auditor has that day. They become 0 as soon as hours are assigned to the new auditor on that day.`,
  DayPassed: $localize`:@@audit.assignment.dayPassed:Day passed`,
  NothingToReassign: $localize`:@@audit.assignment.noHoursToReassign:No hours to reassign`,
  StatFromRemaining: $localize`:@@audit.assignment.currentAuditorOpenDays:Current auditor (open days)`,
  StatReleased: $localize`:@@audit.assignment.released:Released`,
  StatAssigned: $localize`:@@audit.assignment.assignedToNewAuditor:Assigned to new auditor`,
  StatJob: $localize`:@@audit.assignment.jobPeriod:Job period`,
  EnteredForNew: $localize`:@@audit.assignment.enteredForNewAuditor:Entered for the new auditor`,
  DayOverLimitTitle: $localize`:@@audit.assignment.notEnoughTimeThatDay:Not enough time that day`,
} as const;

/** "Lucas Pereira hrs" — header of the read-only current-auditor column. */
export const reallocateFromColumn = (name: string): string =>
  $localize`:@@audit.assignment.reallocateFromColumn:${name}:name: hrs`;

/** "Assign hrs · Maya Chen" — header of the editable new-auditor column. */
export const reallocateToColumn = (name: string): string =>
  $localize`:@@audit.assignment.reallocateToColumn:Assign hrs · ${name}:name:`;

/** Footer total: "6 hrs over 2 days". */
export const reallocateTotal = (hours: string, days: number): string =>
  days === 1
    ? $localize`:@@audit.assignment.reallocateOneDay:${hours}:hours: hrs on 1 day`
    : $localize`:@@audit.assignment.reallocateDays:${hours}:hours: hrs over ${days}:days: days`;

/** Staged-chip line for a per-day plan. */
export const reallocateStagedSummary = (hours: string, days: number): string =>
  days === 1
    ? $localize`:@@audit.assignment.reallocateStagedOneDay:${hours}:hours: hrs on 1 day · applied on Confirm`
    : $localize`:@@audit.assignment.reallocateStagedDays:${hours}:hours: hrs over ${days}:days: days · applied on Confirm`;

export const reassignDayOverLimit = (name: string, date: string, entered: string, max: string): string =>
  $localize`:@@audit.assignment.dayOverLimit:${name}:name: has only ${max}:max: hrs free on ${date}:date: (staged ${entered}:entered: hrs).`;

/** Job row hint: the auditor's share and the job's period. */
export const jobShareLabel = (hours: string, from: string, to: string): string => `${hours} hrs · ${from} → ${to}`;

/** Shown when a staged date is open-ended. */
export const OPEN_DATE_LABEL = '—';

/** Fallback names for seed records missing one. */
export const companyFallbackName = (id: number): string => $localize`:@@audit.assignment.companyFallback:Company ${id}:id:`;
export const divisionFallbackName = (id: number): string => $localize`:@@audit.assignment.divisionFallback:Division ${id}:id:`;
export const subDivisionFallbackName = (divisionCode: string): string => $localize`:@@audit.assignment.subDivisionFallback:Sub-division (${divisionCode}:divisionCode:)`;

/** Developer console warning (not user-facing, so not localized): a scope's divisionCode has no match in the division seed. */
export const missingDivisionCodeWarning = (scopeId: string, divisionCode: string, fallbackName: string): string =>
  `[auditor-reassignment-indi-org.service] scope "${scopeId}" has divisionCode "${divisionCode}", ` +
  `which was not found in DIVISION_INDI_ORG_COMPANIES — falling back to "${fallbackName}". Check for a ` +
  `divisionCode mismatch between audit-scope-static-indi-org.data.ts and division-static-indi-org.data.ts.`;

/** Audit-firm mock job name: `<scope> – <sub-division>`. */
export const mockJobName = (scopeLabel: string, subDivisionName: string): string => `${scopeLabel} – ${subDivisionName}`;

/** Internal-audit job name suffix for a frequency occurrence, e.g. " – Q2". */
export const jobOccurrenceSuffix = (label: string): string => ` – ${label}`;

/**
 * Compact period label, e.g. "1d 22h" or "3h 30m" — minutes only for
 * sub-day spans; "0h" when the span is empty or negative.
 */
export function formatDurationShort(ms: number | null): string {
  if (ms == null || ms <= 0) return '0h';
  const d = Math.floor(ms / MS_PER_DAY);
  const h = Math.floor((ms % MS_PER_DAY) / MS_PER_HOUR);
  const m = Math.floor((ms % MS_PER_HOUR) / MS_PER_MINUTE);
  const parts: string[] = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m && !d) parts.push(`${m}m`);
  return parts.length ? parts.join(' ') : '0h';
}

export const selectReassignScopeAriaLabel = (scope: string): string =>
  $localize`:@@audit.assignment.selectScope:Select ${scope}:scope:`;

export const selectReassignJobAriaLabel = (jobName: string): string =>
  $localize`:@@audit.assignment.selectJob:Select ${jobName}:jobName:`;

export const reassignJobsCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.oneJob:${count}:count: job`
    : $localize`:@@audit.assignment.jobsCount:${count}:count: jobs`;

export const REASSIGN_DURATION_LABELS = {
  LessThanMinute: $localize`:@@audit.assignment.lessThanMinute:Less than a minute`,
} as const;

export const reassignDaysLabel = (days: number): string =>
  days === 1
    ? $localize`:@@audit.assignment.oneDay:${days}:count: day`
    : $localize`:@@audit.assignment.days:${days}:count: days`;

export const reassignHoursLabel = (hours: number): string =>
  hours === 1
    ? $localize`:@@audit.assignment.oneHour:${hours}:count: hour`
    : $localize`:@@audit.assignment.hours:${hours}:count: hours`;

export const reassignMinutesLabel = (minutes: number): string =>
  $localize`:@@audit.assignment.minutes:${minutes}:count: min`;

export const REASSIGN_COMPANY_TOGGLE_LABELS = {
  Collapse: $localize`:@@audit.assignment.collapseCompany:Collapse company`,
  Expand: $localize`:@@audit.assignment.expandCompany:Expand company`,
} as const;

export const companyDivisionCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.oneDivision:${count}:count: division`
    : $localize`:@@audit.assignment.divisionsCount:${count}:count: divisions`;

export const companyItemCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.oneItem:${count}:count: item`
    : $localize`:@@audit.assignment.itemsCount:${count}:count: items`;

export const companyWorkloadCountLabel = (divisionCount: number, itemCount: number): string => {
  const divisions = companyDivisionCountLabel(divisionCount);
  const items = companyItemCountLabel(itemCount);
  return $localize`:@@audit.assignment.companyCounts:${divisions}:divisions: · ${items}:items:`;
};

export const reallocateHoursAriaLabel = (date: string): string =>
  $localize`:@@audit.assignment.reallocateHoursAria:${date}:date: · Hours`;

export const reallocateMinutesAriaLabel = (date: string): string =>
  $localize`:@@audit.assignment.reallocateMinutesAria:${date}:date: · Minutes`;

export const selectedCountLabel = (count: number): string =>
  $localize`:@@audit.assignment.selectedCount:${count}:count: selected`;

export const reassignmentsStagedLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.assignment.reassignmentStaged:reassignment staged`
    : $localize`:@@audit.assignment.reassignmentsStaged:reassignments staged`;

