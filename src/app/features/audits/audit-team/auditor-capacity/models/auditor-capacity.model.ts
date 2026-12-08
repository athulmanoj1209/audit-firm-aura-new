import type { CapacityBand, CapacityProfileActionKind, CapacityStatus } from '../constants/auditor-capacity.constants';

/** One day row of the capacity table. */
export interface CapacityDayRow {
  /** ISO date (yyyy-MM-dd). */
  date: string;
  status: CapacityStatus;
  /** Organization-event duration; only meaningful when status is Organization Event. */
  eventHours: number;
  eventMinutes: number;
  /** Overtime (max 4 h); only editable on Available / Public Holiday / Organization Event days. */
  overtimeHours: number;
  overtimeMinutes: number;
}

/** Saved capacity of one auditor for one month. */
export interface AuditorCapacityRecord {
  auditorId: string;
  /** 0-based month (0 = January). */
  month: number;
  year: number;
  days: CapacityDayRow[];
  savedAt: Date;
}

/** Month totals of a saved capacity (all hours in minutes). */
export interface CapacitySummary {
  /** Mon–Fri days of the month — the base of the capacity %. */
  weekdays: number;
  /** Days with any available time. */
  workingDays: number;
  /** weekdays × 9 h. */
  standardMinutes: number;
  availableMinutes: number;
  overtimeMinutes: number;
  totalMinutes: number;
  /** total ÷ standard × 100 (can exceed 100). */
  capacityPct: number;
  /** Full day = 1, half day = 0.5. */
  leaveDays: number;
  vacationDays: number;
  publicHolidays: number;
  weekendDays: number;
  eventDays: number;
  eventMinutes: number;
}

/** A saved capacity as the list view shows it. */
export interface CapacityListItem {
  record: AuditorCapacityRecord;
  auditorName: string;
  designation: string;
  avatarUrl: string;
  /** Auditor's org unit (from the audit-team member record). */
  company?: string;
  division?: string;
  subDivision?: string;
  periodLabel: string;
  summary: CapacitySummary;
  /** Minutes of this month already assigned to jobs (Auditor Assignment). */
  assignedMinutes: number;
  /** summary.totalMinutes − assignedMinutes (never below 0). */
  remainingMinutes: number;
  /** Under / on target / over — drives the Capacity Status filter. */
  band: CapacityBand;
}

/** Which record the modal opens on, and how. */
export interface CapacityModalTarget {
  auditorId: string;
  month: number;
  year: number;
}

/** What the profile drawer closes with (null = just closed). */
export interface CapacityProfileAction {
  kind: CapacityProfileActionKind;
  item: CapacityListItem;
}

/** One day as the profile drawer shows it (calendar cell + exceptions row). */
export interface CapacityDayView {
  date: string;
  /** Day of month (1–31). */
  day: number;
  status: CapacityStatus;
  availableMinutes: number;
  overtimeMinutes: number;
  /** Organization-event duration (0 for other statuses). */
  eventMinutes: number;
}

/** A calendar grid cell — null is a leading blank before day 1. */
export type CapacityCalendarCell = CapacityDayView | null;

/* ── Excel import ───────────────────────────────────────────────────────── */

/** One data row of the imported Excel exactly as read (nothing interpreted yet). */
export interface CapacityImportRawRow {
  /** Sheet row number, for error messages. */
  excelRow: number;
  /** yyyy-MM-dd from the hidden ISO column (fallback: parsed from the Date column); null if unreadable. */
  isoDate: string | null;
  /** Date column text, for error messages. */
  dateLabel: string;
  /** Status label as typed / picked in Excel. */
  status: string;
  eventHours: unknown;
  eventMinutes: unknown;
  /** Available Hours cell value (cached formula result). */
  available: unknown;
  overtimeHours: unknown;
  overtimeMinutes: unknown;
  /** Total Hours cell value (cached formula result). */
  total: unknown;
}

/** One reason the import was blocked (excelRow null = file-level problem). */
export interface CapacityImportError {
  excelRow: number | null;
  message: string;
}

/** Validated rows, ready to insert — only used when `errors` is empty. */
export interface CapacityImportResult {
  rows: CapacityDayRow[];
  errors: CapacityImportError[];
}

export interface CapacityAuditorOption {
  id: string;
  name: string;
  designation: string;
}
