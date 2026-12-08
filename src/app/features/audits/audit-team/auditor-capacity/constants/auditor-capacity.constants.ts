/* ── Value sets ───────────────────────────────────────────────────────────
 * `as const` objects instead of TS `enum`s so plain string literals stay
 * assignable to the derived types below.
 */

/** Day-level availability status of an auditor. */
export const CapacityStatuses = {
  Available: 'available',
  FullDayLeave: 'full-day-leave',
  FirstHalfLeave: 'first-half-leave',
  SecondHalfLeave: 'second-half-leave',
  Vacation: 'vacation',
  PublicHoliday: 'public-holiday',
  OrganizationEvent: 'organization-event',
  Weekend: 'weekend',
} as const;
export type CapacityStatus = typeof CapacityStatuses[keyof typeof CapacityStatuses];

/** Grid / list toggle on the capacity listing page. */
export const CapacityViewModes = {
  List: 'list',
  Grid: 'grid',
} as const;
export type CapacityViewMode = typeof CapacityViewModes[keyof typeof CapacityViewModes];

/** How the capacity modal is opened. */
export const CapacityModalModes = {
  Add: 'add',
  Edit: 'edit',
  View: 'view',
} as const;
export type CapacityModalMode = typeof CapacityModalModes[keyof typeof CapacityModalModes];

/** Keys of the active-filter chips on the listing page. */
export const CapacityFilterKeys = {
  Auditors: 'auditors',
  Companies: 'companies',
  Divisions: 'divisions',
  SubDivisions: 'subDivisions',
  Designations: 'designations',
  Bands: 'bands',
  Months: 'months',
  Years: 'years',
} as const;
export type CapacityFilterKey = typeof CapacityFilterKeys[keyof typeof CapacityFilterKeys];

/** Result the profile drawer closes with (footer actions). */
export const CapacityProfileActions = {
  Edit: 'edit',
  Delete: 'delete',
} as const;
export type CapacityProfileActionKind = typeof CapacityProfileActions[keyof typeof CapacityProfileActions];

/** Capacity band of a month, shown as a tag in the profile drawer. */
export const CapacityBands = {
  Under: 'under',
  OnTarget: 'on-target',
  Over: 'over',
} as const;
export type CapacityBand = typeof CapacityBands[keyof typeof CapacityBands];

/* ── Configuration ────────────────────────────────────────────────────── */

/** Working hours in a full available day. */
export const CAPACITY_WORKING_DAY_HOURS = 9;

/** Preset available hours per status (Organization Event = working day − event time). */
export const CAPACITY_HOURS_BY_STATUS: Record<CapacityStatus, number> = {
  [CapacityStatuses.Available]: CAPACITY_WORKING_DAY_HOURS,
  [CapacityStatuses.FullDayLeave]: 0,
  [CapacityStatuses.FirstHalfLeave]: 4.5,
  [CapacityStatuses.SecondHalfLeave]: 4.5,
  [CapacityStatuses.Vacation]: 0,
  [CapacityStatuses.PublicHoliday]: 0,
  [CapacityStatuses.OrganizationEvent]: CAPACITY_WORKING_DAY_HOURS,
  [CapacityStatuses.Weekend]: 0,
};

/** Weekend days (Date.getDay(): 0 = Sunday, 6 = Saturday). */
export const CAPACITY_WEEKEND_DAYS: readonly number[] = [0, 6];

/** Organization-event duration pickers. */
export const CAPACITY_EVENT_MAX_HOURS = CAPACITY_WORKING_DAY_HOURS;
export const CAPACITY_EVENT_MINUTE_STEP = 5;

/** Overtime can only be added on these statuses (all others stay 0, not editable). */
export const CAPACITY_OVERTIME_STATUSES: readonly CapacityStatus[] = [
  CapacityStatuses.Available,
  CapacityStatuses.PublicHoliday,
  CapacityStatuses.OrganizationEvent,
];

/** Maximum overtime per day. */
export const CAPACITY_OVERTIME_MAX_HOURS = 4;

/** Audit manager whose direct reports can be given capacity (until auth is wired in). */
export const CAPACITY_MANAGER_ID = '1';

/** Capacity % above which the bar turns amber (overtime beyond the standard month). */
export const CAPACITY_OVER_THRESHOLD_PCT = 100;

/** Capacity % below which the month is flagged "Under capacity" in the profile drawer. */
export const CAPACITY_UNDER_THRESHOLD_PCT = 80;

export const CAPACITY_LIST_PAGE_SIZE = 6;
export const CAPACITY_PAGE_SIZE_OPTIONS: number[] = [6, 12, 18, 24];

/** Fallback avatar for auditors. */
export const CAPACITY_DEFAULT_AVATAR_URL = 'images/avatars/default-avatar.jpg';

/** Width of the Auditor Capacity modal. */
export const CAPACITY_DIALOG = {
  Width: '90vw',
  MaxWidth: '1200px',
} as const;

/** Width of the profile (view) right drawer. */
export const CAPACITY_DRAWER = {
  ProfileWidth: '760px',
} as const;

/** Non-standard-days table in the profile drawer: paginated once it has more rows than this. */
export const CAPACITY_EXCEPTIONS_PAGE_SIZE = 5;
export const CAPACITY_EXCEPTIONS_PAGE_SIZE_OPTIONS: number[] = [5, 10, 15];

/**
 * Excel template layout (download now, import next). Column letters are the
 * contract the import will read back, so change them only together.
 */
export const CAPACITY_EXCEL = {
  SheetCapacity: 'Capacity',
  SheetLists: 'Lists',
  SheetInstructions: 'Instructions',
  /** Shown (and the only dropdown choice) where a field doesn't apply. */
  NotApplicable: '__',
  /** Light sheet protection — stops accidental edits, not a security control. */
  ProtectPassword: 'capacity',
  HeaderRow: 1,
  FirstDataRow: 2,
  Columns: {
    Date: 'A',
    Status: 'B',
    EventHours: 'C',
    EventMinutes: 'D',
    Available: 'E',
    OvertimeHours: 'F',
    OvertimeMinutes: 'G',
    Total: 'H',
    /** Hidden numeric helpers (minutes) behind the H.MM display + totals. */
    AvailableMinutes: 'J',
    OvertimeMinutesCalc: 'K',
    /** Hidden yyyy-MM-dd of the row — lets the import match rows exactly. */
    IsoDate: 'L',
  },
  MimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
} as const;

/** Monday-first calendar:Date.getDay() → column index (Mon = 0 … Sun = 6). */
export const CAPACITY_CALENDAR_COLUMN_OF_DAY: readonly number[] = [6, 0, 1, 2, 3, 4, 5];
