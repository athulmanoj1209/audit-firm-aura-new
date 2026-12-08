/* ── User-facing text for the auditor-assignment module ───────────────── */

import { AssignmentTypes, type AssignmentType } from './auditor-assignment.constants';

export const AUDITOR_ASSIGNMENT_TOAST_MESSAGES = {
  Assigned: $localize`:@@audit.auditorAssignment.assignedSuccess:Auditors assigned successfully.`,
} as const;

export const AUDITOR_ASSIGNMENT_CONFIRM_DIALOG = {
  title: $localize`:@@audit.auditorAssignment.confirmAssignment:Confirm Assignment`,
  message: $localize`:@@audit.auditorAssignment.confirmAssignmentMessage:Are you sure you want to save these assignments? The submitter will be notified.`,
  confirmLabel: $localize`:@@audit.auditorAssignment.yesProceed:Yes, Proceed`,
  action: 'approve',
} as const;

export const requiredFieldMessage = (label: string): string => $localize`:@@common.fieldRequired:${label}:field: is required`;

export const AUDITOR_ASSIGNMENT_FORM_ERRORS = {
  DateRange: $localize`:@@audit.auditorAssignment.dateRange:End must be after the start date & time`,
  EndInPast: $localize`:@@audit.auditorAssignment.endInPast:End can't be earlier than the current date & time`,
} as const;

/** Hints under the estimation pickers when editing a job that has already started / ended. */
export const ESTIMATION_LOCK_MESSAGES = {
  StartLocked: $localize`:@@audit.auditorAssignment.startLocked:This job has already started, so its start date can't be changed. The end date can't be earlier than the current date & time.`,
  JobEnded: $localize`:@@audit.auditorAssignment.jobEnded:This job's estimated period has ended, so it can't be edited.`,
} as const;

/** Placeholder of the auditor picker on a new row, by assignment type. */
export const AUDITOR_PICKER_PLACEHOLDERS: Record<AssignmentType, string> = {
  [AssignmentTypes.Preparer]: $localize`:@@audit.auditorAssignment.choosePreparer:Choose preparer...`,
  [AssignmentTypes.Reviewer]: $localize`:@@audit.auditorAssignment.chooseReviewer:Choose reviewer...`,
};

export const ESTIMATION_PICKER_PLACEHOLDER = 'dd/mm/yyyy hh:mm AM';

/* ── Capacity checks ──────────────────────────────────────────────────── */

export const AUDITOR_CAPACITY_MESSAGES = {
  FullTitle: $localize`:@@audit.auditorAssignment.capacityFullTitle:Capacity full`,
  NoAuditorsTitle: $localize`:@@audit.auditorAssignment.noAuditorsTitle:No auditors`,
  NoAuditors: $localize`:@@audit.auditorAssignment.noAuditors:Add at least one preparer or reviewer.`,
  NoWorkingTimeTitle: $localize`:@@audit.auditorAssignment.noWorkingTimeTitle:No working time`,
  NoWorkingTime: $localize`:@@audit.auditorAssignment.noWorkingTime:The estimated period has no working hours (09:00–18:00, Mon–Fri).`,
  DuplicateTitle: $localize`:@@audit.auditorAssignment.alreadyAssigned:Already assigned`,
  AddHint: $localize`:@@audit.auditorAssignment.addHint:Select a job and its estimated start / end to add preparers and reviewers.`,
} as const;

export const capacityFullyUtilized = (name: string, period: string): string => 
  $localize`:@@audit.auditorAssignment.capacityFullyUtilized:${name}:name:'s capacity for ${period}:period: is fully utilized.`;

export const capacityNotEnough = (name: string, period: string, left: string, needed: string): string => 
  $localize`:@@audit.auditorAssignment.capacityNotEnough:${name}:name: has only ${left}:left: hrs left in ${period}:period: (needs ${needed}:needed: hrs).`;

export const capacityNotAdded = (name: string, period: string): string => 
  $localize`:@@audit.auditorAssignment.capacityNotAdded:No capacity added for ${name}:name: in ${period}:period:.`;

export const duplicateAuditor = (name: string): string => 
  $localize`:@@audit.auditorAssignment.duplicateAuditor:${name}:name: is already on this job.`;

/** Dropdown hint under an auditor's name: free time over the job's days (each day capped by the job's own hours). */
export const remainingInPeriodHint = (hours: string): string =>
  $localize`:@@audit.auditorAssignment.remainingInPeriod:Free in job period: ${hours}:hours: hrs`;
export const noCapacityHint = (periods: string): string =>
  $localize`:@@audit.auditorAssignment.noCapacityFor:No capacity for ${periods}:periods:`;

/* ── Per-day hours ────────────────────────────────────────────────────── */

/** Summary line above the preparer / reviewer panels. */
export const dayAssignmentSummary = (jobHours: string, assignedHours: string, leftHours: string): string =>
  $localize`:@@audit.auditorAssignment.daySummary:Job time: ${jobHours}:job: hrs · Assigned: ${assignedHours}:assigned: hrs · Left: ${leftHours}:left: hrs`;

export const dayAssignmentOverSummary = (jobHours: string, assignedHours: string, overHours: string): string =>
  $localize`:@@audit.auditorAssignment.daySummaryOver:Job time: ${jobHours}:job: hrs · Assigned: ${assignedHours}:assigned: hrs · Over by ${overHours}:over: hrs`;

/** Chip under a row: "14 hrs over 4 days". */
export const rowDaysSummary = (hours: string, days: number): string =>
  days === 1
    ? $localize`:@@audit.auditorAssignment.rowOneDay:${hours}:hours: hrs on 1 day`
    : $localize`:@@audit.auditorAssignment.rowDays:${hours}:hours: hrs over ${days}:days: days`;

/** Why a day in the Allocate hours table has nothing left (capacity statuses use CAPACITY_STATUS_LABELS). */
export const DAY_BLOCK_REASONS = {
  NoCapacity: $localize`:@@audit.auditorAssignment.reasonNoCapacity:Capacity not added`,
  FullyBooked: $localize`:@@audit.auditorAssignment.reasonFullyBooked:Fully booked on other jobs`,
  OutsideJobWindow: $localize`:@@audit.auditorAssignment.reasonOutsideWindow:No job working time this day`,
} as const;

export const AUDITOR_DAY_MESSAGES = {
  ViewDay: $localize`:@@audit.auditorAssignment.viewDay:View day details`,
  OverEstimateTitle: $localize`:@@audit.auditorAssignment.overEstimateTitle:Over the job estimate`,
  NoHoursTitle: $localize`:@@audit.auditorAssignment.noHoursTitle:No hours entered`,
  DayOverLimitTitle: $localize`:@@audit.auditorAssignment.dayOverLimitTitle:Not enough time that day`,
  PeriodTrimmedTitle: $localize`:@@audit.auditorAssignment.periodTrimmedTitle:Hours adjusted`,
  PeriodTrimmed: $localize`:@@audit.auditorAssignment.periodTrimmed:Some entered hours were outside the new period or above a day's limit and were removed / reduced.`,
} as const;

export const overEstimateMessage = (assigned: string, job: string): string =>
  $localize`:@@audit.auditorAssignment.overEstimate:Assigned ${assigned}:assigned: hrs is more than the job's ${job}:job: hrs. Reduce some auditors' hours.`;

export const noHoursMessage = (name: string): string =>
  $localize`:@@audit.auditorAssignment.noHours:Enter hours on at least one date for ${name}:name:.`;

export const dayOverLimitMessage = (name: string, date: string, entered: string, max: string): string =>
  $localize`:@@audit.auditorAssignment.dayOverLimit:${name}:name: has only ${max}:max: hrs free on ${date}:date: (entered ${entered}:entered: hrs).`;

/* ── Day details modal ────────────────────────────────────────────────── */

export const DAY_INFO_LABELS = {
  Title: $localize`:@@audit.auditorAssignment.dayInfoTitle:Day details`,
  DayStatus: $localize`:@@audit.auditorAssignment.dayInfoStatus:Day status`,
  Capacity: $localize`:@@audit.auditorAssignment.dayInfoCapacity:Capacity`,
  Available: $localize`:@@audit.auditorAssignment.dayInfoAvailable:Available`,
  Overtime: $localize`:@@audit.auditorAssignment.dayInfoOvertime:Overtime`,
  Total: $localize`:@@audit.auditorAssignment.dayInfoTotal:Total`,
  OtherJobs: $localize`:@@audit.auditorAssignment.dayInfoOtherJobs:Other jobs this day`,
  NoOtherJobs: $localize`:@@audit.auditorAssignment.dayInfoNoOtherJobs:None`,
  ThisJob: $localize`:@@audit.auditorAssignment.dayInfoThisJob:This job`,
  JobWindow: $localize`:@@audit.auditorAssignment.dayInfoJobWindow:Job working time this day`,
  Entered: $localize`:@@audit.auditorAssignment.dayInfoEntered:Entered for this auditor`,
  Remaining: $localize`:@@audit.auditorAssignment.dayInfoRemaining:Remaining (capacity − other jobs)`,
  MaxAssignable: $localize`:@@audit.auditorAssignment.dayInfoMax:Max you can assign`,
  Hrs: $localize`:@@common.hoursShort:hrs`,
  Close: $localize`:@@common.close:Close`,
} as const;

/* ── Allocate hours dialog (every day of the job in a table) ──────────── */

export const ALLOCATION_LABELS = {
  Allocate: $localize`:@@audit.auditorAssignment.allocate:Allocate`,
  Title: $localize`:@@audit.auditorAssignment.allocateTitle:Allocate hours`,
  Hint: $localize`:@@audit.auditorAssignment.allocateHint:Available = the most this auditor can take that day (capacity − other jobs, within the job's working time).`,
  Date: $localize`:@@audit.auditorAssignment.allocateColDate:Date`,
  Status: $localize`:@@audit.auditorAssignment.allocateColStatus:Status`,
  Available: $localize`:@@audit.auditorAssignment.allocateColAvailable:Available hrs`,
  Time: $localize`:@@audit.auditorAssignment.allocateColTime:Allocated time`,
  Hours: $localize`:@@audit.auditorAssignment.allocateColHours:Hours`,
  Minutes: $localize`:@@audit.auditorAssignment.allocateColMinutes:Minutes`,
  HourSuffix: $localize`:@@audit.auditorAssignment.allocateHourSuffix:h`,
  MinuteSuffix: $localize`:@@audit.auditorAssignment.allocateMinuteSuffix:m`,
  JobEstimate: $localize`:@@audit.auditorAssignment.allocateStatJob:Job estimate`,
  OtherAuditors: $localize`:@@audit.auditorAssignment.allocateStatOthers:Other auditors`,
  ThisAuditor: $localize`:@@audit.auditorAssignment.allocateStatThis:This auditor`,
  Left: $localize`:@@audit.auditorAssignment.allocateStatLeft:Left to assign`,
  Over: $localize`:@@audit.auditorAssignment.allocateStatOver:Over estimate`,
  NotAllocated: $localize`:@@audit.auditorAssignment.notAllocated:No hours allocated`,
  NoHoursYet: $localize`:@@audit.auditorAssignment.allocateNoHours:No hours entered yet`,
  Apply: $localize`:@@common.apply:Apply`,
  Cancel: $localize`:@@common.cancel:Cancel`,
} as const;

/** Under a time box typed above the day's limit: "Max 9 hrs". */
export const allocationMaxHint = (max: string): string =>
  $localize`:@@audit.auditorAssignment.allocateMax:Max ${max}:max: hrs`;

/** "Available 4.30 hrs" tag next to a half-day leave / org event. */
export const availablePartTag = (hours: string): string =>
  $localize`:@@audit.auditorAssignment.availablePart:Available ${hours}:hours: hrs`;

/* ── Generated job labels ─────────────────────────────────────────────── */

export const monthlyJobLabel = (scopeName: string, month: string): string => $localize`:@@audit.auditorAssignment.monthlyReview:${scopeName}:scope: – ${month}:month: Review`;

export const quarterlyJobLabel = (scopeName: string, quarter: number): string => $localize`:@@audit.auditorAssignment.quarterlyReview:${scopeName}:scope: – Q${quarter}:quarter: Review`;

export const annualJobLabel = (scopeName: string): string => $localize`:@@audit.auditorAssignment.annualAudit:${scopeName}:scope: – Annual Audit`;

export const durationDaysHoursMinutes = (days: number, hours: number, minutes: number): string => $localize`:@@audit.auditorAssignment.durationDaysHoursMinutes:${days}:days:d ${hours}:hours:h ${minutes}:minutes:m`;
export const durationDaysHours = (days: number, hours: number): string => $localize`:@@audit.auditorAssignment.durationDaysHours:${days}:days:d ${hours}:hours:h`;
export const durationDaysMinutes = (days: number, minutes: number): string => $localize`:@@audit.auditorAssignment.durationDaysMinutes:${days}:days:d ${minutes}:minutes:m`;
export const durationDays = (days: number): string => $localize`:@@audit.auditorAssignment.durationDays:${days}:days:d`;
export const durationHoursMinutes = (hours: number, minutes: number): string => $localize`:@@audit.auditorAssignment.durationHoursMinutes:${hours}:hours:h ${minutes}:minutes:m`;
export const durationHours = (hours: number): string => $localize`:@@audit.auditorAssignment.durationHours:${hours}:hours:h`;
export const durationMinutes = (minutes: number): string => $localize`:@@audit.auditorAssignment.durationMinutes:${minutes}:minutes:m`;
