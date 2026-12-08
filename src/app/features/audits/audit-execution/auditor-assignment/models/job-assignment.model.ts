import type { AssignmentType } from '../constants/auditor-assignment.constants';
import type { CapacityStatus } from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity.constants';

/** Working minutes of one calendar month (month is 0-based, like the capacity records). */
export interface MonthMinutes {
  month: number;
  year: number;
  minutes: number;
}

/** Minutes on one calendar day (date is ISO yyyy-MM-dd). */
export interface DayMinutes {
  date: string;
  minutes: number;
}

/** One auditor's hours on a job, entered per day. */
export interface JobAuditorShare {
  /** MEMBER_STATIC_DATA id. */
  auditorId: string;
  type: AssignmentType;
  /** Total of `byDay`. */
  minutes: number;
  /** Hours given on each day of the job period (only days with minutes > 0). */
  byDay: DayMinutes[];
  /** `byDay` summed per month — what Auditor Capacity subtracts from each month. */
  byMonth: MonthMinutes[];
}

/** A saved job assignment — the whole preparer + reviewer team of one job. */
export interface JobAssignmentRecord {
  /** `company|division|subDivision|jobValue` — job values alone (e.g. `Scope::Q1`) aren't unique. */
  jobKey: string;
  jobLabel: string;
  company: string;
  division: string;
  subDivision: string | null;
  scopes: string[];
  estimatedStart: Date;
  estimatedEnd: Date;
  /** Working minutes between start and end (09:00–18:00, weekdays). */
  totalMinutes: number;
  auditors: JobAuditorShare[];
  savedAt: Date;
}

/** Another job an auditor already works on that day. */
export interface DayJobUsage {
  jobLabel: string;
  type: AssignmentType;
  minutes: number;
}

/** Why a day can't take any hours (null = it can). */
export type DayBlockReason = CapacityStatus | 'no-capacity' | 'fully-booked' | 'outside-job-window' | null;

/** Everything about one auditor on one day — drives the date list, the hours limit and the Day details modal. */
export interface DayBreakdown {
  date: string;
  /** Capacity day status; null when no capacity record exists for that month. */
  status: CapacityStatus | null;
  /** Organization-event duration (0 for other statuses). */
  eventMinutes: number;
  hasCapacity: boolean;
  availableMinutes: number;
  overtimeMinutes: number;
  /** available + overtime. */
  capacityMinutes: number;
  otherJobs: DayJobUsage[];
  otherJobsMinutes: number;
  /** capacity − other jobs (never below 0). */
  remainingMinutes: number;
  /** The job's own working time on that day (start/end times + 09:00–18:00 window). */
  jobWindowMinutes: number;
  /** min(remaining, job window) — the most that can be entered. */
  maxMinutes: number;
  /** Minutes currently entered for this day in the row. */
  enteredMinutes: number;
  blockReason: DayBlockReason;
}

/** Colour of a day's status pill: ok = available, warn = partly off (half leave / event / vacation), neutral = weekend / holiday, off = can't be used. */
export type AllocationDayTone = 'ok' | 'warn' | 'neutral' | 'off';

/** One day (table row) of the Allocate hours dialog — edited as a draft until Apply. */
export interface AllocationDay {
  /** ISO yyyy-MM-dd. */
  date: string;
  /** "Mon, 23 Nov 2026" (Day details title). */
  label: string;
  /** "Mon". */
  weekday: string;
  /** "23 Nov 2026". */
  dayMonth: string;
  /** Status pill text, e.g. "Available", "Full Day Leave", "Capacity not added". */
  note: string;
  tone: AllocationDayTone;
  /** Most that can be allocated that day (DayBreakdown.maxMinutes). */
  maxMinutes: number;
  hours: number;
  minutes: number;
  /** Nothing can be allocated and nothing is allocated yet. */
  disabled: boolean;
}

/** One status tag in the Day details modal. */
export interface DayInfoTag {
  label: string;
  tone: 'ok' | 'warn' | 'off';
}

/** What the Day details modal shows. */
export interface DayInfoView {
  auditorName: string;
  typeLabel: string;
  dateLabel: string;
  /** Day status tags, e.g. ["Available 7.30 hrs", "Organization Event And Training - 1.30 hrs"]. */
  tags: DayInfoTag[];
  breakdown: DayBreakdown;
}

/** A day where the entered hours are above what's allowed. */
export interface DayOverLimit {
  auditorId: string;
  date: string;
  enteredMinutes: number;
  maxMinutes: number;
}
