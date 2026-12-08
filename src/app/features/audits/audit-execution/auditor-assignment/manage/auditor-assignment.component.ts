import { Component, OnInit, OnDestroy, inject, computed } from '@angular/core';
import {
  FormBuilder, FormGroup, FormArray,
  Validators, ReactiveFormsModule, FormsModule, AbstractControl, ValidationErrors
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { Subject, takeUntil, finalize, of } from 'rxjs';

import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { SharedModule } from 'primeng/api';
import { AuditorAssignmentService } from '@/app/features/audits/audit-execution/auditor-assignment/services/auditor-assignment.service';
import { ConfirmDialogService } from '@/app/shared/components/confirm-action-dialog/services/confirm-dialog.service';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { ORG_STATIC_DATA } from '@/app/features/audits/organization/company/company-org-data';
import { MEMBER_STATIC_DATA } from '@/app/features/audits/audit-team/audit-team-member/member-static-data';
import {
  CAPACITY_WORKING_DAY_HOURS,
  CapacityStatuses,
} from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity.constants';
import {
  CAPACITY_STATUS_LABELS,
  capacityPeriodShort,
} from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity-labels.constants';
import {
  formatMinutes,
  parseIsoDate,
} from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { findJobAssignment, upsertJobAssignment } from '../services/job-assignment.service';
import { datesBetween, monthsOfDays, workingMinutesByDay } from '../helper/job-capacity.helper';
import {
  computeDayBreakdown,
  createCapacityLookup,
  dayDateLabel,
  dayNote,
  dayRowLabels,
  dayTags,
  dayTone,
  type CapacityLookup,
} from '../helper/day-breakdown.helper';
import { DayDetailsDialogComponent } from '../com/day-details-dialog/day-details-dialog.component';
import type {
  AllocationDay,
  DayBreakdown,
  DayInfoView,
  DayMinutes,
  DayOverLimit,
  JobAuditorShare,
} from '../models/job-assignment.model';

// CLIENT_MODE-aware source swap ─────────────────────────────────────────────
// When CLIENT_MODE_VALUE is 'internal-audit', Company/Division/Subdivision/
// Scope come from division-static-indi-org.data.ts (single org, DAR
// Exchange, auditing itself) instead of the multi-company ORG_STATIC_DATA
// seed used in 'audit-firm' mode. Both files nest company → divisions →
// subDivisions → scopes in the SAME shape (see OrgCompanySource below), so
// the rest of the cascade logic is unchanged — only which array it reads
// from switches.
//
// The real field names are `divisions`/`divisionName`/`subDivisions`/
// `subDivisionName`, which this component's `division`/`subdivision` form
// controls and labels now mirror directly.
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import { DIVISION_INDI_ORG_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-indi-org.data';
import { SCOPE_INDI_ORG_COMPANIES } from '@/app/features/audits/audit-plan/scope/audit-scope-static-indi-org.data';
import { ScopeJobFrequencies, type ScopeJobFrequency } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import {
  ALLOCATION_DIALOG,
  ASSIGNMENT_CASCADE_CHAIN,
  ASSIGNMENT_ESTIMATION_CONTROLS,
  AUDITOR_INITIALS_WORD_COUNT,
  AssignmentFormControls,
  AssignmentTypes,
  DATE_RANGE_ERROR_KEY,
  DAY_HOURS_MINUTE_STEP,
  ESTIMATION_PICKER,
  JOB_PERIOD_CODES,
  JOB_VALUE_SEPARATOR,
  MINUTES_PER_HOUR,
  QUARTER_NUMBERS,
  type AssignmentFormControl,
  type AssignmentType,
} from '../constants/auditor-assignment.constants';
import {
  ASSIGNMENT_FIELD_LABELS,
  ASSIGNMENT_TYPE_LABELS,
  MONTH_FULL_LABELS,
} from '../constants/auditor-assignment-labels.constants';
import {
  ALLOCATION_LABELS,
  allocationMaxHint,
  AUDITOR_ASSIGNMENT_CONFIRM_DIALOG,
  AUDITOR_ASSIGNMENT_FORM_ERRORS,
  AUDITOR_ASSIGNMENT_TOAST_MESSAGES,
  AUDITOR_CAPACITY_MESSAGES,
  AUDITOR_DAY_MESSAGES,
  AUDITOR_PICKER_PLACEHOLDERS,
  DAY_INFO_LABELS,
  ESTIMATION_LOCK_MESSAGES,
  ESTIMATION_PICKER_PLACEHOLDER,
  dayAssignmentOverSummary,
  dayAssignmentSummary,
  dayOverLimitMessage,
  duplicateAuditor,
  noCapacityHint,
  noHoursMessage,
  overEstimateMessage,
  remainingInPeriodHint,
  rowDaysSummary,
  annualJobLabel,
  monthlyJobLabel,
  quarterlyJobLabel,
  requiredFieldMessage,
  durationDaysHoursMinutes,
  durationDaysHours,
  durationDaysMinutes,
  durationDays,
  durationHoursMinutes,
  durationHours,
  durationMinutes,
} from '../constants/auditor-assignment-messages.constants';


// Common Company -> Division -> Subdivision -> Scope static data — the same
// file the Companies/Members pages and the Add Evidence / Add Observation /
// Add Finding / Add Recommendation / Add Working Paper forms read from —
// instead of the previous id-based CompanyDataService lookup (for Company)
// plus a single division derived from the company's `city` field (for
// Division) and a static Internal Audit/... list (for Subdivision). Audit
// Scope now cascades from the selected Subdivision's own real scopes
// instead of the unrelated static "Financial Reporting"/"IT General
// Controls"/... list this used to have. Option *values* are the real
// company/division/subdivision/scope *names* (matching every other page
// wired this session), and each level cascades off whatever is currently
// selected upstream via the company/division/subdivision valueChanges
// subscriptions in ngOnInit below.



// ── Interfaces ────────────────────────────────────────────────────────────────
/** `id` is the audit-team member id from MEMBER_STATIC_DATA (string). */
export interface AuditorUser {
  id: string; name: string; email: string; role: string;
}

export interface AuditorAssignment {
  id: number;
  scope: string;
  type: AssignmentType;
  auditorId: string;
}

/** `value` is `string` for Company/Division/Subdivision/Scope (real names
 *  sourced from company-org-data.ts) and `number` for Job (still local
 *  mock data keyed by numeric id). */
export interface SelectOption  { label: string; value: number | string; }
export interface ScopeOption   { label: string; value: string; }
export interface AuditorOption {
  label: string; value: string; role: string; email: string; initials: string;
  /** Free time over the job's days, each day capped by the job's own hours (null until a job period is set). */
  remainingMinutes: number | null;
  /** "Free in job period: X hrs" (+ "No capacity for Dec 2026") — shown under the name. */
  capacityHint: string;
  /** Kept for the p-select optionDisabled binding — auditors are no longer disabled (only their days are). */
  disabled: boolean;
}

export interface RowMeta {
  dbId: number | null;   // null = unsaved
  saving: boolean;
  deleting: boolean;
}

/** Per-row state outside the form: hours allocated on every day. */
interface RowDayState {
  /** ISO date → minutes allocated to the row's auditor on that day (only > 0 kept). */
  dayMinutes: Map<string, number>;
}

/** The open Allocate hours dialog: one row's auditor + a draft of every day's hours. */
export interface AllocationView {
  ctrl: AbstractControl;
  type: AssignmentType;
  auditorId: string;
  auditorName: string;
  initials: string;
  /** Member designation, e.g. "Senior Auditor". */
  role: string;
  /** "Preparer" / "Reviewer". */
  typeLabel: string;
  /** "Mon, 23 Nov 2026 – Mon, 30 Nov 2026". */
  periodLabel: string;
  days: AllocationDay[];
}

/** Minimal shape the Company → Division → Subdivision → Scope cascade below
 *  needs. Both ORG_STATIC_DATA (audit-firm mode, from company-org-data.ts)
 *  and DIVISION_INDI_ORG_COMPANIES (internal-audit mode, from
 *  division-static-indi-org.data.ts) satisfy it, so the cascade code
 *  doesn't need to know or care which one is active.
 *
 *  This mirrors the real field names used by both seed files —
 *  `divisions` / `divisionName` / `subDivisions` / `subDivisionName` —
 *  which this component's `division`/`subdivision` form controls and
 *  labels now match directly. */
interface OrgCompanySource {
  companyName: string;
  divisions: {
    divisionName: string;
    hasSubDivision?: boolean;
    scopes?: {
      scopeName: string;
      parentScopeId?: string | null;
      auditFrequency?: ScopeJobFrequency;
    }[];
    subDivisions: {
      subDivisionName: string;
      /** `parentScopeId` only exists on the rich StaticScope records from
       *  audit-scope-static-indi-org.data.ts; the plain company-org-data
       *  scope shape simply omits it (so it's always falsy there, i.e.
       *  every entry counts as top-level). `auditFrequency` is common to
       *  both shapes. */
      scopes: {
        scopeName: string;
        parentScopeId?: string | null;
        auditFrequency?: ScopeJobFrequency;
      }[];
    }[];
  }[];
}

/** Cross-field validator: ensures estimatedEnd is strictly after estimatedStart. */
export function jobDateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get(AssignmentFormControls.EstimatedStart)?.value;
  const end   = group.get(AssignmentFormControls.EstimatedEnd)?.value;
  if (!start || !end) return null;                 // required-check handles empties
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (isNaN(s) || isNaN(e)) return null;
  return e > s ? null : { [DATE_RANGE_ERROR_KEY]: true };
}

@Component({
  selector: 'app-auditor-assignment',
  standalone: true,
  imports: [BackButtonComponent, CommonModule, ReactiveFormsModule, FormsModule, SelectModule, MultiSelectModule, DatePickerModule, ButtonModule, DialogModule, TooltipModule, SharedModule, DayDetailsDialogComponent],
  templateUrl: './auditor-assignment.component.html',
  styleUrls: ['./auditor-assignment.component.scss'],
})
export class AuditorAssignmentComponent implements OnInit, OnDestroy {
  form!: FormGroup;

  preparerMeta: RowMeta[] = [];
  reviewerMeta: RowMeta[]  = [];

  divisionOptions: SelectOption[]    = [];
  subdivisionOptions: SelectOption[] = [];
  isSubDivisionRequired = false;
  auditorOptions: AuditorOption[]    = [];
  jobOptions: SelectOption[]         = [];

  /** Minimum selectable end date, kept in sync with the chosen start (and today, once the job has started). */
  minEndDate: Date | null = null;

  /** True when editing a saved job whose start is already in the past — Estimated Start is then disabled. */
  startLocked = false;

  /** True when editing a saved job whose end is already in the past — the whole job is then read-only. */
  jobEnded = false;

  /** True when a started job's End is earlier than the current date & time (blocks Submit). */
  endInPast = false;

  loadingAssignments = false;
  loadingAuditors    = false;
  submitting         = false;
  submitSuccess      = false;
   private readonly confirmSvc = inject(ConfirmDialogService);

  /* ── Template constants ── */
  readonly AssignmentTypes             = AssignmentTypes;
  readonly typeLabels                  = ASSIGNMENT_TYPE_LABELS;
  readonly fieldLabels                 = ASSIGNMENT_FIELD_LABELS;
  readonly pickerPlaceholders          = AUDITOR_PICKER_PLACEHOLDERS;
  readonly estimationPicker            = ESTIMATION_PICKER;
  readonly estimationPickerPlaceholder = ESTIMATION_PICKER_PLACEHOLDER;
  readonly formErrors                  = AUDITOR_ASSIGNMENT_FORM_ERRORS;
  readonly estimationLockMessages      = ESTIMATION_LOCK_MESSAGES;
  readonly dayMessages                 = AUDITOR_DAY_MESSAGES;
  readonly dayInfoLabels               = DAY_INFO_LABELS;
  readonly formatMinutes               = formatMinutes;
  readonly allocationLabels            = ALLOCATION_LABELS;
  readonly allocationDialog            = ALLOCATION_DIALOG;
  readonly allocationMaxHint           = allocationMaxHint;
  readonly minuteStep                  = DAY_HOURS_MINUTE_STEP;

  /** Day details modal content (null = closed). */
  dayInfo: DayInfoView | null = null;

  /** Allocate hours dialog: every day of the job for one row's auditor (null = closed). */
  allocation: AllocationView | null = null;

  /**
   * Company → Division → Subdivision → Scope source data, picked once per
   * CLIENT_MODE_VALUE (see client-mode.ts):
   *  - 'internal-audit' → DIVISION_INDI_ORG_COMPANIES, the single-org
   *    (DAR Exchange) seed from division-static-indi-org.data.ts.
   *  - 'audit-firm'      → ORG_STATIC_DATA, the existing multi-company seed.
   */
  private readonly orgData: OrgCompanySource[] = (
    CLIENT_MODE_VALUE === 'internal-audit' ? DIVISION_INDI_ORG_COMPANIES : ORG_STATIC_DATA
  ) as unknown as OrgCompanySource[];

  /**
   * Audit Scope source, looked up by the same company/division/subdivision
   * names once a Subdivision is picked (see the `subdivision` valueChanges
   * subscription below):
   *  - 'internal-audit' → SCOPE_INDI_ORG_COMPANIES, the richer per-scope
   *    seed from audit-scope-static-indi-org.data.ts (real scope IDs,
   *    tasks, workflow status, etc.) — replaces the plain
   *    {scopeName, scopeType, auditFrequency, riskRating} entries that used
   *    to come from DIVISION_INDI_ORG_COMPANIES for this mode. NOTE: this
   *    file hasn't been checked against OrgCompanySource — if Scope/Job
   *    still comes up empty after this fix, verify its divisions/
   *    subDivisions field names the same way DIVISION_INDI_ORG_COMPANIES
   *    was verified above.
   *  - 'audit-firm' → the same this.orgData used for the cascade above,
   *    unchanged.
   */
  private readonly scopeData: OrgCompanySource[] = (
    CLIENT_MODE_VALUE === 'internal-audit' ? SCOPE_INDI_ORG_COMPANIES : this.orgData
  ) as unknown as OrgCompanySource[];

  /**
   * Sourced from this.orgData (company-org-data.ts in audit-firm mode,
   * division-static-indi-org.data.ts in internal-audit mode) — instead of the
   * hardcoded placeholder list this used to have ("Crowe UAE", "Crowe KSA",
   * "Crowe Bahrain").
   */
  readonly companyOptions = computed<SelectOption[]>(() =>
    this.orgData
      .map(c => ({ label: c.companyName, value: c.companyName }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  );

  /** Audit Scope options — populated once a Subdivision is chosen, from
   *  that subdivision's own real scopes (see the `subdivision` valueChanges
   *  subscription in ngOnInit). Replaces the old static, unrelated list
   *  ("Financial Reporting", "IT General Controls", ...). */
  scopeOptions: ScopeOption[] = [];

  /** `auditFrequency` for every scope currently offered in scopeOptions,
   *  keyed by scope name — repopulated alongside scopeOptions in the
   *  `subdivision` valueChanges subscription below. Drives the Job list
   *  build in buildJobsForScope(), since Job is no longer a static lookup
   *  table (see allScopeJobs' old TODO) but generated from how often each
   *  selected scope is actually audited. */
  private scopeFrequencyByName = new Map<string, 'quarterly' | 'annually' | 'monthly' | undefined>();

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private assignmentSvc: AuditorAssignmentService,
  ) {}

  // ── FormArray accessors ───────────────────────────────────────────────────
  get preparers(): FormArray { return this.form.get(AssignmentFormControls.Preparers) as FormArray; }
  get reviewers(): FormArray  { return this.form.get(AssignmentFormControls.Reviewers)  as FormArray; }
private readonly toast = inject(ToastService);

  asFormGroup(ctrl: AbstractControl): FormGroup { return ctrl as FormGroup; }

  readonly controls = AssignmentFormControls;

  /** Returns display label(s) for the selected scope(s) */
  get selectedScopeLabels(): string[] {
    const vals: string[] = this.form.get(AssignmentFormControls.Scope)?.value ?? [];
    return vals.map(v => this.scopeOptions.find(s => s.value === v)?.label ?? v);
  }

  get selectedScopesCount(): number {
    return (this.form.get(AssignmentFormControls.Scope)?.value ?? []).length;
  }

  isNew(meta: RowMeta[], i: number): boolean {
    return meta[i]?.dbId === null;
  }

  /** True when the job's estimated end is before/equal to the start. */
  get dateRangeInvalid(): boolean {
    const end = this.form.get(AssignmentFormControls.EstimatedEnd);
    return !!(this.form.errors?.[DATE_RANGE_ERROR_KEY] && end && (end.dirty || end.touched));
  }

  /**
   * Working time between start and end, e.g. "1d 4h 15m". Only time inside
   * the working window (09:00 + CAPACITY_WORKING_DAY_HOURS) on non-weekend
   * days counts, and 1d = one working day (9h) — the same day Auditor
   * Capacity uses. Null when incomplete/invalid.
   */
  get estimatedDurationLabel(): string | null {
    if (!this.jobPeriod) return null;
    const totalMin = this.jobTotalMinutes;
    const minutesPerWorkDay = CAPACITY_WORKING_DAY_HOURS * MINUTES_PER_HOUR;
    const days = Math.floor(totalMin / minutesPerWorkDay);
    const hours = Math.floor((totalMin % minutesPerWorkDay) / MINUTES_PER_HOUR);
    const minutes = totalMin % MINUTES_PER_HOUR;
    if (days && hours && minutes) return durationDaysHoursMinutes(days, hours, minutes);
    if (days && hours) return durationDaysHours(days, hours);
    if (days && minutes) return durationDaysMinutes(days, minutes);
    if (days) return durationDays(days);
    if (hours && minutes) return durationHoursMinutes(hours, minutes);
    if (hours) return durationHours(hours);
    return durationMinutes(minutes);
  }

  // ── Capacity-aware assignment ─────────────────────────────────────────────

  /** Valid [start, end] of the estimated period; null while incomplete/invalid. */
  private get jobPeriod(): { start: Date; end: Date } | null {
    const start = this.form?.get(AssignmentFormControls.EstimatedStart)?.value;
    const end   = this.form?.get(AssignmentFormControls.EstimatedEnd)?.value;
    if (!start || !end) return null;
    const s = new Date(start);
    const e = new Date(end);
    if (isNaN(s.getTime()) || isNaN(e.getTime()) || e <= s) return null;
    return { start: s, end: e };
  }

  /** ISO date → the job's working minutes that day (09:00–18:00 weekdays, clipped by start/end). Cached per period. */
  private jobDayWindow = new Map<string, number>();
  /** Every date of the period (weekends included) — what the Date dropdowns list. */
  private jobDates: string[] = [];

  get jobTotalMinutes(): number {
    let total = 0;
    this.jobDayWindow.forEach(m => (total += m));
    return total;
  }

  /** Recomputes the cached per-day job window + date list from the estimation pickers. */
  private recomputeJobDays(): void {
    const p = this.jobPeriod;
    this.jobDayWindow = new Map((p ? workingMinutesByDay(p.start, p.end) : []).map(d => [d.date, d.minutes]));
    this.jobDates = p ? datesBetween(p.start, p.end) : [];
  }

  /** Store key of the selected job — company|division|subDivision|jobValue. */
  private get currentJobKey(): string | null {
    const v = this.form?.getRawValue();
    if (!v || v[AssignmentFormControls.Job] == null) return null;
    return [
      v[AssignmentFormControls.Company],
      v[AssignmentFormControls.Division],
      v[AssignmentFormControls.Subdivision] ?? '',
      v[AssignmentFormControls.Job],
    ].join('|');
  }

  /** Auditors can only be added once a job and a period with working time are set. */
  get canAddAuditors(): boolean {
    return !this.jobEnded && this.form?.get(AssignmentFormControls.Job)?.value != null && this.jobTotalMinutes > 0;
  }

  /** Every row (preparers first, then reviewers) that has an auditor picked. */
  private get selectedRows(): { type: AssignmentType; ctrl: AbstractControl; auditorId: string }[] {
    const pick = (type: AssignmentType, arr: FormArray) =>
      arr.controls
        .map(ctrl => ({ type, ctrl, auditorId: ctrl.get(AssignmentFormControls.AuditorId)?.value as string | null }))
        .filter((r): r is { type: AssignmentType; ctrl: AbstractControl; auditorId: string } => !!r.auditorId);
    return [...pick(AssignmentTypes.Preparer, this.preparers), ...pick(AssignmentTypes.Reviewer, this.reviewers)];
  }

  readonly addAuditorsHint = AUDITOR_CAPACITY_MESSAGES.AddHint;

  // ── Per-day hours ─────────────────────────────────────────────────────────

  /** Row control → its per-day hours + cached pickers. */
  private rowState = new Map<AbstractControl, RowDayState>();

  /** Capacity records read during one refresh (recreated to clear — see clearCapacityCache). */
  private capacityOf: CapacityLookup = createCapacityLookup();

  private clearCapacityCache(): void { this.capacityOf = createCapacityLookup(); }

  private stateOf(ctrl: AbstractControl): RowDayState {
    let state = this.rowState.get(ctrl);
    if (!state) {
      state = { dayMinutes: new Map() };
      this.rowState.set(ctrl, state);
    }
    return state;
  }

  /**
   * One auditor on one day: capacity (available + overtime) − hours on other
   * saved jobs = remaining; the most that can be entered is that, capped by
   * the job's own working time on the day.
   */
  dayBreakdown(auditorId: string, isoDate: string, enteredMinutes = 0): DayBreakdown {
    return computeDayBreakdown(auditorId, isoDate, this.jobDayWindow.get(isoDate) ?? 0, this.capacityOf, {
      excludeJobKey: this.currentJobKey ?? undefined,
      enteredMinutes,
    });
  }

  /** "Mon, 24 Nov 2026" */
  private dateLabel(isoDate: string): string {
    return dayDateLabel(isoDate);
  }

  // ── Allocate hours dialog ─────────────────────────────────────────────────

  /** Opens the table of every job day for a row's auditor, prefilled with the hours already allocated. */
  openAllocation(ctrl: AbstractControl, type: AssignmentType): void {
    const auditorId = ctrl.get(AssignmentFormControls.AuditorId)?.value as string | null;
    if (this.jobEnded || !auditorId || !this.jobDates.length) return;
    this.clearCapacityCache();
    const allocated = this.stateOf(ctrl).dayMinutes;
    const days: AllocationDay[] = this.jobDates.map(iso => {
      const entered = allocated.get(iso) ?? 0;
      const b = this.dayBreakdown(auditorId, iso, entered);
      return {
        date: iso,
        ...dayRowLabels(iso),
        note: dayNote(b) || CAPACITY_STATUS_LABELS[CapacityStatuses.Available],
        tone: dayTone(b),
        maxMinutes: b.maxMinutes,
        hours: Math.floor(entered / MINUTES_PER_HOUR),
        minutes: entered % MINUTES_PER_HOUR,
        disabled: b.maxMinutes === 0 && entered === 0,
      };
    });
    const option = this.getAuditorOption(auditorId);
    this.allocation = {
      ctrl,
      type,
      auditorId,
      auditorName: option?.label ?? auditorId,
      initials: option?.initials ?? '',
      role: option?.role ?? '',
      typeLabel: ASSIGNMENT_TYPE_LABELS[type],
      periodLabel: `${this.dateLabel(this.jobDates[0])} – ${this.dateLabel(this.jobDates[this.jobDates.length - 1])}`,
      days,
    };
  }

  /** Typing in a day's hours / minutes box: keep whole, non-negative numbers (limits applied on blur / Apply). */
  onAllocationInput(day: AllocationDay, part: 'hours' | 'minutes', raw: unknown): void {
    const value = Math.max(0, Math.floor(Number(raw) || 0));
    day[part] = part === 'minutes' ? Math.min(value, MINUTES_PER_HOUR - DAY_HOURS_MINUTE_STEP) : value;
  }

  /** Leaving a day's time box: minutes snap to the 5-min step and the total is cut to the day's max. */
  normalizeAllocationDay(day: AllocationDay): void {
    day.minutes -= day.minutes % DAY_HOURS_MINUTE_STEP;
    let total = this.allocationDayMinutes(day);
    if (total > day.maxMinutes) total = day.maxMinutes - (day.maxMinutes % DAY_HOURS_MINUTE_STEP);
    day.hours = Math.floor(total / MINUTES_PER_HOUR);
    day.minutes = total % MINUTES_PER_HOUR;
  }

  /** True while the typed time is above the day's max (shown red until blur fixes it). */
  isAllocationOverMax(day: AllocationDay): boolean {
    return this.allocationDayMinutes(day) > day.maxMinutes;
  }

  /** Width (%) of a day's "allocated of available" bar. */
  allocationDayUsePct(day: AllocationDay): number {
    return day.maxMinutes > 0 ? Math.min(100, (this.allocationDayMinutes(day) / day.maxMinutes) * 100) : 0;
  }

  /** Whole hours a day can hold — the hours box's max. */
  allocationMaxHours(day: AllocationDay): number {
    return Math.floor(day.maxMinutes / MINUTES_PER_HOUR);
  }

  /** Minutes of one table day. */
  allocationDayMinutes(day: AllocationDay): number {
    return day.hours * MINUTES_PER_HOUR + day.minutes;
  }

  /** Draft total of the open dialog. */
  get allocationTotalMinutes(): number {
    return this.allocation?.days.reduce((sum, d) => sum + this.allocationDayMinutes(d), 0) ?? 0;
  }

  /** "14 hrs over 4 days" for the draft (null when nothing entered). */
  get allocationTotalLabel(): string | null {
    const days = this.allocation?.days.filter(d => this.allocationDayMinutes(d) > 0).length ?? 0;
    return days ? rowDaysSummary(formatMinutes(this.allocationTotalMinutes), days) : null;
  }

  /** Hours the job's other auditors already hold. */
  get allocationOthersMinutes(): number {
    if (!this.allocation) return 0;
    return this.assignedTotalMinutes - this.rowTotalMinutes(this.allocation.ctrl);
  }

  /** Job estimate − everyone (with this auditor's draft); negative when over. */
  get allocationLeftMinutes(): number {
    return this.jobTotalMinutes - this.allocationOthersMinutes - this.allocationTotalMinutes;
  }

  get allocationOverEstimate(): boolean {
    return this.allocationLeftMinutes < 0;
  }

  /** Stacked job bar: [others %, this auditor %] of the estimate (capped at 100 together). */
  get allocationJobBar(): { others: number; mine: number } {
    const job = this.jobTotalMinutes;
    if (job <= 0) return { others: 0, mine: 0 };
    const others = Math.min(100, (this.allocationOthersMinutes / job) * 100);
    const mine = Math.min(100 - others, (this.allocationTotalMinutes / job) * 100);
    return { others, mine };
  }

  /** Apply: the draft becomes the row's per-day hours. */
  applyAllocation(): void {
    if (!this.allocation) return;
    const state = this.stateOf(this.allocation.ctrl);
    state.dayMinutes.clear();
    this.allocation.days.forEach(d => {
      this.normalizeAllocationDay(d);
      const minutes = this.allocationDayMinutes(d);
      if (minutes > 0) state.dayMinutes.set(d.date, minutes);
    });
    this.allocation = null;
  }

  closeAllocation(): void { this.allocation = null; }

  trackAllocationDay = (_: number, day: AllocationDay): string => day.date;

  /** Total minutes a row's auditor has on this job. */
  private rowTotalMinutes(ctrl: AbstractControl): number {
    let total = 0;
    this.stateOf(ctrl).dayMinutes.forEach(m => (total += m));
    return total;
  }

  /** "14 hrs over 4 days" chip of a row (null when nothing entered). */
  rowDaysLabel(ctrl: AbstractControl): string | null {
    const days = this.stateOf(ctrl).dayMinutes;
    return days.size ? rowDaysSummary(formatMinutes(this.rowTotalMinutes(ctrl)), days.size) : null;
  }

  /** Sum of every selected auditor's hours on this job. */
  get assignedTotalMinutes(): number {
    return this.selectedRows.reduce((sum, r) => sum + this.rowTotalMinutes(r.ctrl), 0);
  }

  get isOverEstimate(): boolean {
    return this.assignedTotalMinutes > this.jobTotalMinutes;
  }

  /** "Job time: 45 hrs · Assigned: 38 hrs · Left: 7 hrs" (or "Over by …"). */
  get shareSummary(): string | null {
    const total = this.jobTotalMinutes;
    if (total <= 0) return null;
    const assigned = this.assignedTotalMinutes;
    return assigned > total
      ? dayAssignmentOverSummary(formatMinutes(total), formatMinutes(assigned), formatMinutes(assigned - total))
      : dayAssignmentSummary(formatMinutes(total), formatMinutes(assigned), formatMinutes(total - assigned));
  }

  /**
   * After the period changes: drop hours on days now outside it and reduce
   * any day above its new max. Returns true when something was changed.
   */
  private trimRowToPeriod(ctrl: AbstractControl): boolean {
    const state = this.stateOf(ctrl);
    const auditorId = ctrl.get(AssignmentFormControls.AuditorId)?.value as string | null;
    let changed = false;
    for (const [iso, minutes] of [...state.dayMinutes]) {
      const max = auditorId && this.jobDayWindow.has(iso) ? this.dayBreakdown(auditorId, iso).maxMinutes : 0;
      if (minutes > max) {
        changed = true;
        const fitted = max - (max % DAY_HOURS_MINUTE_STEP);
        if (fitted > 0) state.dayMinutes.set(iso, fitted);
        else state.dayMinutes.delete(iso);
      }
    }
    return changed;
  }

  /** Estimated start / end changed: new day list, new limits, trimmed hours. */
  private onPeriodChanged(): void {
    this.recomputeJobDays();
    this.clearCapacityCache();
    const rows =[...this.preparers.controls, ...this.reviewers.controls];
    const trimmed = rows.map(c => this.trimRowToPeriod(c)).some(Boolean);
    this.refreshAuditorOptions();
    if (trimmed) this.toast.info(AUDITOR_DAY_MESSAGES.PeriodTrimmed, AUDITOR_DAY_MESSAGES.PeriodTrimmedTitle);
  }

  /** Opens the Day details modal for a day of the Allocate hours table (with the draft hours as "entered"). */
  openDayInfo(day: AllocationDay): void {
    const a = this.allocation;
    if (!a) return;
    const b = this.dayBreakdown(a.auditorId, day.date, this.allocationDayMinutes(day));
    this.dayInfo = {
      auditorName: a.auditorName,
      typeLabel: ASSIGNMENT_TYPE_LABELS[a.type],
      dateLabel: day.label,
      tags: dayTags(b),
      breakdown: b,
    };
  }

  closeDayInfo(): void { this.dayInfo = null; }

  /** Every saved/new row's auditor hint: free time over the job's days (each capped by the job's own hours). */
  private refreshAuditorOptions(): void {
    const days = [...this.jobDayWindow.keys()];
    this.auditorOptions = this.auditorOptions.map(opt => {
      if (!days.length) return { ...opt, remainingMinutes: null, capacityHint: '', disabled: false };
      const missing = new Map<string, string>();
      let free = 0;
      for (const iso of days) {
        const b = this.dayBreakdown(opt.value, iso);
        if (!b.hasCapacity) {
          const d = parseIsoDate(iso);
          missing.set(`${d.getFullYear()}-${d.getMonth()}`, capacityPeriodShort(d.getMonth(), d.getFullYear()));
        }
        free += b.maxMinutes;
      }
      const hint = remainingInPeriodHint(formatMinutes(free)) + (missing.size ? ` · ${noCapacityHint([...missing.values()].join(', '))}` : '');
      return { ...opt, remainingMinutes: free, disabled: false, capacityHint: hint };
    });
  }

  /**
   * Runs when a row's auditor is picked: no duplicates; a new auditor starts
   * with no hours (given via the Allocate button).
   */
  private onAuditorPicked(ctrl: AbstractControl, auditorId: string | null): void {
    this.stateOf(ctrl).dayMinutes.clear();
    if (auditorId && this.selectedRows.filter(r => r.auditorId === auditorId).length > 1) {
      this.toast.warning(duplicateAuditor(this.getAuditorOption(auditorId)?.label ?? auditorId), AUDITOR_CAPACITY_MESSAGES.DuplicateTitle);
      ctrl.get(AssignmentFormControls.AuditorId)!.setValue(null, { emitEvent: false });
    }
  }

  /** Loads the saved team of the selected job (if any) as saved rows, with their per-day hours, and restores its period. */
  private loadJobAssignment(): void {
    this.clearAll();
    const key = this.currentJobKey;
    const saved = key ? findJobAssignment(key) : undefined;
    if (saved) {
      this.form.get(AssignmentFormControls.EstimatedStart)!.setValue(saved.estimatedStart, { emitEvent: false });
      this.form.get(AssignmentFormControls.EstimatedEnd)!.setValue(saved.estimatedEnd, { emitEvent: false });
      // A job whose start has passed has begun: its start can no longer move.
      // A job whose end has passed is over: the whole job becomes read-only.
      const now = Date.now();
      this.startLocked = new Date(saved.estimatedStart).getTime() < now;
      this.jobEnded = new Date(saved.estimatedEnd).getTime() < now;
      if (this.startLocked) {
        this.form.get(AssignmentFormControls.EstimatedStart)!.disable({ emitEvent: false });
      }
      if (this.jobEnded) {
        this.form.get(AssignmentFormControls.EstimatedEnd)!.disable({ emitEvent: false });
      }
      this.updateMinEndDate(saved.estimatedStart);
      this.checkEndNotPast();
    }
    this.recomputeJobDays();
    this.clearCapacityCache();
    saved?.auditors.forEach(a => this.pushRow(a.type, 1, a.auditorId, a.byDay));
    this.refreshAuditorOptions();
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.loadAuditors();

    this.form = this.fb.group({
      [AssignmentFormControls.Company]:        [null, Validators.required],
      [AssignmentFormControls.Division]:       [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.Subdivision]:    [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.Scope]:          [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.Job]:            [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.EstimatedStart]: [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.EstimatedEnd]:   [{ value: null, disabled: true }, Validators.required],
      [AssignmentFormControls.Preparers]:      this.fb.array([]),
      [AssignmentFormControls.Reviewers]:      this.fb.array([]),
    }, { validators: jobDateRangeValidator });

    this.form.get(AssignmentFormControls.Company)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((companyName: string | null) => {
        this.resetFrom(AssignmentFormControls.Division);
        this.divisionOptions = this.subdivisionOptions = [];
        if (companyName) {
          // Division narrows to the selected company's real divisions from
          // this.orgData, sourced directly from the seed data's own
          // "divisions" field (see OrgCompanySource above).
          const company = this.orgData.find(c => c.companyName === companyName);
          this.divisionOptions = (company?.divisions ?? [])
            .map(d => ({ label: d.divisionName, value: d.divisionName }))
            .sort((a, b) => a.label.localeCompare(b.label));
          this.form.get(AssignmentFormControls.Division)!.enable();
        }
      });

    this.form.get(AssignmentFormControls.Division)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((divisionName: string | null) => {
        this.resetFrom(AssignmentFormControls.Subdivision);
        this.subdivisionOptions = [];
        this.isSubDivisionRequired = false;
        if (divisionName) {
          // Subdivision narrows to the selected company + division's real
          // sub-divisions, sourced from the seed data's own "subDivisions"
          // field.
          const companyName = this.form.get(AssignmentFormControls.Company)!.value;
          const company = this.orgData.find(c => c.companyName === companyName);
          const division = company?.divisions.find(d => d.divisionName === divisionName);
          this.isSubDivisionRequired = division?.hasSubDivision !== false;
          if (division?.hasSubDivision === false) {
            // This division owns its scopes directly; sub-division is not
            // applicable and must remain empty.
            this.form.get(AssignmentFormControls.Subdivision)!.reset(null, { emitEvent: false });
            this.form.get(AssignmentFormControls.Subdivision)!.disable({ emitEvent: false });
            this.populateScopeOptions(division.scopes ?? []);
          } else {
            this.subdivisionOptions = (division?.subDivisions ?? [])
              .map(sd => ({ label: sd.subDivisionName, value: sd.subDivisionName }))
              .sort((a, b) => a.label.localeCompare(b.label));
            this.form.get(AssignmentFormControls.Subdivision)!.enable();
          }
        }
      });

    this.form.get(AssignmentFormControls.Subdivision)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((subdivisionName: string | null) => {
        this.resetFrom(AssignmentFormControls.Scope);
        this.scopeOptions = [];
        this.scopeFrequencyByName = new Map();
        if (subdivisionName) {
          // Audit Scope narrows to the selected subdivision's own real
          // scopes, sourced from this.scopeData. Sub-scopes — rich
          // StaticScope entries with a non-null parentScopeId, e.g. the 3
          // AML/CFT sub-scopes nested under "AML/CFT Compliance" — are
          // internal task groupings, not independently selectable audit
          // scopes, so they're filtered out; only top-level scopes are
          // offered.
          const companyName = this.form.get(AssignmentFormControls.Company)!.value;
          const divisionName = this.form.get(AssignmentFormControls.Division)!.value;
          const company = this.scopeData.find(c => c.companyName === companyName);
          const division = company?.divisions.find(d => d.divisionName === divisionName);
          const subdivision = division?.subDivisions.find(sd => sd.subDivisionName === subdivisionName);
          this.populateScopeOptions(subdivision?.scopes ?? []);
        } else {
          this.form.get(AssignmentFormControls.Scope)!.disable();
        }
      });

    this.form.get(AssignmentFormControls.Scope)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((scopes: string[] | null) => {
        this.clearAll();
        this.updateJobOptions(scopes);
      });

    // Enable the estimation pickers only once a job is chosen, and load that
    // job's saved team (if it was assigned before) — otherwise no rows.
    this.form.get(AssignmentFormControls.Job)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((jobId: number | string | null) => {
        if (jobId != null) {
          ASSIGNMENT_ESTIMATION_CONTROLS.forEach(c => this.form.get(c)!.enable({ emitEvent: false }));
          this.resetEstimationValues();
          this.loadJobAssignment();
        } else {
          this.resetEstimation();
          this.clearAll();
        }
      });

    // Keep the end picker's minimum in sync with the chosen start.
    this.form.get(AssignmentFormControls.EstimatedStart)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((start: Date | null) => {
        this.updateMinEndDate(start);
        this.onPeriodChanged();
      });

    // A new period changes the listed days and every day's limit.
    this.form.get(AssignmentFormControls.EstimatedEnd)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkEndNotPast();
        this.onPeriodChanged();
      });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  // ── DB operations ─────────────────────────────────────────────────────────

  /** Preparer / Reviewer pickers list the active client's whole audit team
   *  (MEMBER_STATIC_DATA — the same roster Auditor Capacity reads), minus
   *  blocked members. */
  private loadAuditors(): void {
    const users: AuditorUser[] = MEMBER_STATIC_DATA
      .filter(m => !m.blocked)
      .map(m => ({ id: m.id, name: m.name, email: m.email, role: m.designation }));
    this.loadingAuditors = true;
    // TODO: swap → this.assignmentSvc.getAuditors()
    of(users).pipe(finalize(() => (this.loadingAuditors = false))).subscribe({
      next: (list) => {
        this.auditorOptions = list
          .map(u => ({
            label: u.name, value: u.id, role: u.role, email: u.email,
            initials: u.name.split(' ').slice(0, AUDITOR_INITIALS_WORD_COUNT).map((w: string) => w[0]).join('').toUpperCase(),
            remainingMinutes: null, capacityHint: '', disabled: false,
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
      },
    });
  }

  /** Recomputes the Job dropdown options for the currently selected
   *  scope(s), generating them from each scope's own audit frequency
   *  (see buildJobsForScope) instead of matching against a static, mostly
   *  unrelated allScopeJobs list. */
  private updateJobOptions(scopes: string[] | null): void {
    const jobCtrl = this.form.get(AssignmentFormControls.Job)!;
    jobCtrl.reset(null);
    this.resetEstimation();
    if (scopes?.length) {
      // TODO: swap → this.assignmentSvc.getJobsByScope(scopes)
      this.jobOptions = scopes.flatMap(scopeName => this.buildJobsForScope(scopeName));
      jobCtrl.enable();
    } else {
      this.jobOptions = [];
      jobCtrl.disable();
    }
  }

  /**
   * One Job option per natural period implied by the scope's own
   * auditFrequency (from scopeFrequencyByName, stashed when the
   * Subdivision was chosen):
   *  - 'monthly'  → 12 jobs, one per calendar month (Jan–Dec)
   *  - 'quarterly' → 4 jobs, one per quarter (Q1–Q4)
   *  - 'annually'  → 1 job, the annual audit
   *  - unknown/missing frequency → 1 generic job, so Job stays usable
   *    even for a scope whose seed data doesn't set auditFrequency
   */
  private buildJobsForScope(scopeName: string): SelectOption[] {
    const frequency = this.scopeFrequencyByName.get(scopeName);

    if (frequency === 'monthly') {
      return MONTH_FULL_LABELS.map((month, i) => ({
        label: monthlyJobLabel(scopeName, month),
        value: `${scopeName}${JOB_VALUE_SEPARATOR}${JOB_PERIOD_CODES.MonthPrefix}${i + 1}`,
      }));
    }
    if (frequency === 'quarterly') {
      return QUARTER_NUMBERS.map(quarter => ({
        label: quarterlyJobLabel(scopeName, quarter),
        value: `${scopeName}${JOB_VALUE_SEPARATOR}${JOB_PERIOD_CODES.QuarterPrefix}${quarter}`,
      }));
    }
    if (frequency === 'annually') {
      return [{
        label: annualJobLabel(scopeName),
        value: `${scopeName}${JOB_VALUE_SEPARATOR}${JOB_PERIOD_CODES.Annual}`,
      }];
    }
    return [{ label: scopeName, value: scopeName }];
  }

  addRow(type: AssignmentType): void {
    if (!this.canAddAuditors) return; // also false once the job has ended
    this.submitSuccess = false;
    this.pushRow(type, null, null);
  }

  /**
   * Saves the job's whole team with each auditor's hours per day (and summed
   * per month, which Auditor Capacity subtracts). Re-submitting the same job
   * replaces its old hours.
   */
  async onSubmit():  Promise<void> {
    if (this.jobEnded) return;
    const scopes: string[] = this.form.get(AssignmentFormControls.Scope)?.value ?? [];
    if (!scopes.length) return;

    // Job is mandatory once scope(s) are chosen.
    const jobCtrl = this.form.get(AssignmentFormControls.Job)!;
    jobCtrl.markAsTouched();
    if (jobCtrl.enabled && jobCtrl.invalid) return;

    // Validate the job time-estimation before proceeding.
    const startCtrl = this.form.get(AssignmentFormControls.EstimatedStart)!;
    const endCtrl   = this.form.get(AssignmentFormControls.EstimatedEnd)!;
    startCtrl.markAsTouched();
    endCtrl.markAsTouched();
    // Start is disabled (but still set) once a saved job has started — End must still be checked then.
    if (startCtrl.enabled && startCtrl.invalid) return;
    if (endCtrl.enabled && (endCtrl.invalid || this.form.errors?.[DATE_RANGE_ERROR_KEY])) return;
    // Re-check against the time Submit is clicked — the form may have been open a while.
    this.checkEndNotPast();
    if (this.endInPast) return;

    // Every added row must have an auditor picked.
    const allRows = [...this.preparers.controls, ...this.reviewers.controls];
    allRows.forEach(c => c.markAllAsTouched());
    if (allRows.some(c => c.invalid)) return;

    const totalMinutes = this.jobTotalMinutes;
    if (totalMinutes <= 0) {
      this.toast.warning(AUDITOR_CAPACITY_MESSAGES.NoWorkingTime, AUDITOR_CAPACITY_MESSAGES.NoWorkingTimeTitle);
      return;
    }

    const rows = this.selectedRows;
    if (!rows.length) {
      this.toast.warning(AUDITOR_CAPACITY_MESSAGES.NoAuditors, AUDITOR_CAPACITY_MESSAGES.NoAuditorsTitle);
      return;
    }

    // Every auditor needs hours on at least one day.
    const empty = rows.filter(r => this.rowTotalMinutes(r.ctrl) === 0);
    if (empty.length) {
      empty.forEach(r => this.toast.warning(noHoursMessage(this.getAuditorOption(r.auditorId)?.label ?? r.auditorId), AUDITOR_DAY_MESSAGES.NoHoursTitle));
      return;
    }

    // The team's hours can't go above the job's estimated working time.
    const assigned = this.assignedTotalMinutes;
    if (assigned > totalMinutes) {
      this.toast.error(overEstimateMessage(formatMinutes(assigned), formatMinutes(totalMinutes)), AUDITOR_DAY_MESSAGES.OverEstimateTitle);
      return;
    }

    // Re-check every day against its limit (capacity / other jobs may have changed).
    this.clearCapacityCache();
    const overLimit: DayOverLimit[] = rows.flatMap(r =>
      [...this.stateOf(r.ctrl).dayMinutes]
        .map(([date, minutes]) => ({ auditorId: r.auditorId, date, enteredMinutes: minutes, maxMinutes: this.dayBreakdown(r.auditorId, date).maxMinutes }))
        .filter(d => d.enteredMinutes > d.maxMinutes));
    if (overLimit.length) {
      overLimit.forEach(d => this.toast.error(
        dayOverLimitMessage(this.getAuditorOption(d.auditorId)?.label ?? d.auditorId, this.dateLabel(d.date), formatMinutes(d.enteredMinutes), formatMinutes(d.maxMinutes)),
        AUDITOR_DAY_MESSAGES.DayOverLimitTitle));
      return;
    }

    const auditors: JobAuditorShare[] = rows.map(r => {
      const byDay: DayMinutes[] = [...this.stateOf(r.ctrl).dayMinutes]
        .map(([date, minutes]) => ({ date, minutes }))
        .sort((a, b) => a.date.localeCompare(b.date));
      return {
        auditorId: r.auditorId,
        type: r.type,
        minutes: byDay.reduce((sum, d) => sum + d.minutes, 0),
        byDay,
        byMonth: monthsOfDays(byDay),
      };
    });

    const confirmed = await this.confirmSvc.confirm({
      title: AUDITOR_ASSIGNMENT_CONFIRM_DIALOG.title,
      message: AUDITOR_ASSIGNMENT_CONFIRM_DIALOG.message,
      action: AUDITOR_ASSIGNMENT_CONFIRM_DIALOG.action,
      confirmLabel: AUDITOR_ASSIGNMENT_CONFIRM_DIALOG.confirmLabel,
    });
    if (!confirmed) return;

    const v = this.form.getRawValue();
    const jobValue = v[AssignmentFormControls.Job];
    // TODO: swap → this.assignmentSvc.create(...) once the API exists
    upsertJobAssignment({
      jobKey: this.currentJobKey!,
      jobLabel: String(this.jobOptions.find(j => j.value === jobValue)?.label ?? jobValue),
      company: v[AssignmentFormControls.Company],
      division: v[AssignmentFormControls.Division],
      subDivision: v[AssignmentFormControls.Subdivision] ?? null,
      scopes,
      estimatedStart: new Date(v[AssignmentFormControls.EstimatedStart]),
      estimatedEnd: new Date(v[AssignmentFormControls.EstimatedEnd]),
      totalMinutes,
      auditors,
      savedAt: new Date(),
    });

    this.toast.success(AUDITOR_ASSIGNMENT_TOAST_MESSAGES.Assigned);
    this.onReset();
  }

  /** Drops the row locally; the job's new split is saved on Submit. */
  removeRow(type: AssignmentType, index: number): void {
    if (this.jobEnded) return;
    this.spliceRow(type, index);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  /** Adds a row; `byDay` restores a saved auditor's per-day hours. */
  private pushRow(type: AssignmentType, dbId: number | null, auditorId: string | null, byDay: DayMinutes[] = []): void {
    const arr  = type === AssignmentTypes.Preparer ? this.preparers : this.reviewers;
    const meta = type === AssignmentTypes.Preparer ? this.preparerMeta : this.reviewerMeta;
    const group = this.fb.group({
      [AssignmentFormControls.AuditorId]: [auditorId, Validators.required],
    });
    const state = this.stateOf(group);
    byDay.filter(d => d.minutes > 0).forEach(d => state.dayMinutes.set(d.date, d.minutes));

    group.get(AssignmentFormControls.AuditorId)!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((id: string | null) => this.onAuditorPicked(group, id));

    arr.push(group);
    meta.push({ dbId, saving: false, deleting: false });
  }

  private spliceRow(type: AssignmentType, index: number): void {
    const arr  = type === AssignmentTypes.Preparer ? this.preparers : this.reviewers;
    const meta = type === AssignmentTypes.Preparer ? this.preparerMeta : this.reviewerMeta;
    this.rowState.delete(arr.at(index));
    arr.removeAt(index);
    meta.splice(index, 1);
  }

  private clearAll(): void {
    this.preparers.clear(); this.preparerMeta = [];
    this.reviewers.clear(); this.reviewerMeta  = [];
    this.rowState.clear();
    this.dayInfo = null;
    this.allocation = null;
  }

  /**
   * End picker minimum: the start, or — for a job that has already started —
   * the later of the start and the current date & time, so End can't be moved
   * back into the past.
   */
  private updateMinEndDate(start: Date | string | null): void {
    if (!start) { this.minEndDate = null; return; }
    const startDate = new Date(start);
    if (!this.startLocked) { this.minEndDate = startDate; return; }
    const now = new Date();
    this.minEndDate = startDate > now ? startDate : now;
  }

  /** For a started (not ended) job, flags an End earlier than the current date & time (typed or left stale). */
  private checkEndNotPast(): void {
    const end = this.form.get(AssignmentFormControls.EstimatedEnd)!.value;
    this.endInPast = this.startLocked && !this.jobEnded && !!end
      && new Date(end).getTime() < Date.now();
  }

  /** Clears the started / ended job flags. */
  private clearJobLocks(): void {
    this.startLocked = false;
    this.jobEnded = false;
    this.endInPast = false;
  }

  /** Clears the estimated start / end (kept enabled) when another job is picked. */
  private resetEstimationValues(): void {
    this.clearJobLocks();
    this.minEndDate = null;
    ASSIGNMENT_ESTIMATION_CONTROLS.forEach(c => this.form.get(c)!.reset(null, { emitEvent: false }));
    this.recomputeJobDays();
  }

  /** Resets and disables the job time-estimation fields. */
  private resetEstimation(): void {
    this.clearJobLocks();
    this.minEndDate = null;
    ASSIGNMENT_ESTIMATION_CONTROLS.forEach(c => {
      this.form.get(c)!.reset(null, { emitEvent: false });
      this.form.get(c)!.disable({ emitEvent: false });
    });
    this.recomputeJobDays();
  }

  private resetFrom(fromControl: AssignmentFormControl): void {
    const chain = ASSIGNMENT_CASCADE_CHAIN;
    chain.slice(chain.indexOf(fromControl)).forEach(c => {
      this.form.get(c)!.reset(null);
      if (c !== fromControl) this.form.get(c)!.disable();
    });
    this.jobOptions = [];
    this.resetEstimation();
    this.clearAll();
  }

  private populateScopeOptions(scopes: {
    scopeName: string;
    parentScopeId?: string | null;
    auditFrequency?: ScopeJobFrequency;
  }[]): void {
    const topLevelScopes = scopes.filter(s => !s.parentScopeId);
    this.scopeOptions = topLevelScopes
      .map(s => ({ label: s.scopeName, value: s.scopeName }))
      .sort((a, b) => a.label.localeCompare(b.label));
    this.scopeFrequencyByName = new Map(topLevelScopes.map(s => [s.scopeName, s.auditFrequency]));
    this.form.get(AssignmentFormControls.Scope)!.enable();
  }

  getAuditorOption(id: string | null): AuditorOption | undefined {
    return id != null ? this.auditorOptions.find(a => a.value === id) : undefined;
  }

  isInvalid(controlName: string, group?: FormGroup): boolean {
    const ctrl = group ? group.get(controlName) : this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getError(controlName: string, label: string, group?: FormGroup): string | null {
    const ctrl = group ? group.get(controlName) : this.form.get(controlName);
    if (!ctrl || !ctrl.invalid || !(ctrl.dirty || ctrl.touched)) return null;
    if (ctrl.errors?.['required']) return requiredFieldMessage(label);
    return null;
  }

  get hasScopeSelected(): boolean {
    return (this.form.get(AssignmentFormControls.Scope)?.value ?? []).length > 0;
  }

  onReset(): void {
    this.form.reset();
    this.clearAll();
    [...ASSIGNMENT_CASCADE_CHAIN, ...ASSIGNMENT_ESTIMATION_CONTROLS].forEach(c => this.form.get(c)!.disable());
    this.divisionOptions = this.subdivisionOptions = this.jobOptions = [];
    this.clearJobLocks();
    this.minEndDate = null;
    this.recomputeJobDays();
    this.refreshAuditorOptions();
    this.submitSuccess = false;
  }
}
