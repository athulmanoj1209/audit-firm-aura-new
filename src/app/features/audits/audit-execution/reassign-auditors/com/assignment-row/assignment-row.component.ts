import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';

import {
  AuditorOption, PendingMap, PendingReassign, ScopeGroup, SelectionToggle, StageEvent, UnstageEvent, WorkloadItem,
} from '../../models/auditor-reassignment.model';
import {
  AssignmentRole,
  AssignmentRoles,
  MS_PER_DAY,
  MS_PER_HOUR,
  MS_PER_MINUTE,
  REASSIGN_DATE_PICKER,
  SCOPE_PICKER_TARGET,
  STAGED_DATE_FORMAT_OPTIONS,
  type PickerTarget,
} from '../../constants/reassign-auditors.constants';
import { ASSIGNMENT_ROLE_LABELS, REASSIGN_JOB_TOGGLE_LABELS } from '../../constants/reassign-auditors-labels.constants';
import {
  OPEN_DATE_LABEL,
  REALLOCATE_LABELS,
  REASSIGN_DURATION_LABELS,
  REASSIGN_PICKER_HINTS,
  REASSIGN_PLACEHOLDERS,
  SOME_JOBS_STAGED,
  formatDurationShort,
  reallocateStagedSummary,
  reallocateTotal,
  reassignDaysLabel,
  reassignHoursLabel,
  reassignJobsCountLabel,
  reassignMinutesLabel,
  selectReassignJobAriaLabel,
  selectReassignScopeAriaLabel,
  stagedHint,
} from '../../constants/reassign-auditors-messages.constants';
import { formatMinutes, parseIsoDate } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import type { DayMinutes } from '@/app/features/audits/audit-execution/auditor-assignment/models/job-assignment.model';
import { ReallocateDialogComponent } from '../reallocate-dialog/reallocate-dialog.component';

/** Staged-chip date for a per-day plan (no time): "28 Nov 26". */
const DAY_ONLY_FORMAT: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: '2-digit' };

/** One scope group: scope header + expandable jobs. Picking a target + dates STAGES a
 *  reassignment (chip shown); the actual commit happens via the single footer button. */
@Component({
  selector: 'app-assignment-row',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectModule, DatePickerModule, ReallocateDialogComponent],
  templateUrl: './assignment-row.component.html',
  styleUrls: ['./assignment-row.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignmentRowComponent {
  scope         = input.required<ScopeGroup>();
  targetOptions = input.required<AuditorOption[]>();
  fromAuditor   = input<AuditorOption | null>(null);
  pending       = input<PendingMap>(new Map());        // assignmentId → staged plan
  bulkMode      = input(false);
  selectedIds   = input<Set<number>>(new Set());
  busyIds       = input<Set<number>>(new Set());

  stage    = output<StageEvent>();
  unstage  = output<UnstageEvent>();
  toggle   = output<SelectionToggle>();

  // ── Template constants ──────────────────────────────────────────────────────
  readonly AssignmentRoles   = AssignmentRoles;
  readonly SCOPE_TARGET      = SCOPE_PICKER_TARGET;
  readonly roleLabels        = ASSIGNMENT_ROLE_LABELS;
  readonly datePicker        = REASSIGN_DATE_PICKER;
  readonly placeholders      = REASSIGN_PLACEHOLDERS;
  readonly requiredHint      = REASSIGN_PICKER_HINTS.Required;
  readonly someJobsStaged    = SOME_JOBS_STAGED;
  readonly stagedMessage = stagedHint;
  readonly reallocateLabels  = REALLOCATE_LABELS;
  readonly toggleLabels = REASSIGN_JOB_TOGGLE_LABELS;
  readonly selectScopeAriaLabel = selectReassignScopeAriaLabel;
  readonly selectJobAriaLabel = selectReassignJobAriaLabel;
  readonly jobsCountLabel = reassignJobsCountLabel;

  expanded  = signal(false);
  /** which picker is open: 'scope', a jobId, or null */
  pickerFor = signal<PickerTarget | null>(null);
  // in-progress picker values
  pickValue = signal<string | null>(null);
  pickFrom  = signal<Date | null>(null);
  pickTo    = signal<Date | null>(null);
  /** Job whose Reallocate hours dialog is open (single-job reassign), or null. */
  reallocateJob = signal<WorkloadItem | null>(null);

  roleLabel(role: string): string {
    const normalized = role?.toLowerCase() as AssignmentRole;
    return ASSIGNMENT_ROLE_LABELS[normalized] ?? role;
  }

  periodDurationLabel(): string {
    const days = this.periodDays();
    const hours = this.periodHours();
    const minutes = this.periodMinutes();

    if (!days && !hours && !minutes) { return REASSIGN_DURATION_LABELS.LessThanMinute; }
    const parts: string[] = [];

    if (days) {
      parts.push(reassignDaysLabel(days));
    }

    if (hours) {
      parts.push(reassignHoursLabel(hours));
    }

    if (minutes && !days) {
      parts.push(reassignMinutesLabel(minutes));
    }

    return parts.join(' ');
  }

  // ── selection state ─────────────────────────────────────────────────────────
  scopeChecked = computed(() => this.scope().assignmentIds.every(id => this.selectedIds().has(id)));
  scopeIndeterminate = computed(() => {
    const ids = this.scope().assignmentIds;
    const n = ids.filter(id => this.selectedIds().has(id)).length;
    return n > 0 && n < ids.length;
  });
  isJobChecked = (id: number) => this.selectedIds().has(id);
  isBusy = (id: number) => this.busyIds().has(id);
  scopeBusy = computed(() => this.scope().assignmentIds.some(id => this.busyIds().has(id)));

  toggleScope(checked: boolean) { this.toggle.emit({ ids: this.scope().assignmentIds, checked }); }
  toggleJob(item: WorkloadItem, checked: boolean) { this.toggle.emit({ ids: [item.assignmentId], checked }); }

  // ── staged state ────────────────────────────────────────────────────────────
  optOf = (id: string | null | undefined) => (id == null ? undefined : this.targetOptions().find(o => o.value === id));

  /** the plan if the whole scope is staged to a single auditor, else null */
  scopePending = computed<PendingReassign | null>(() => {
    const p = this.pending();
    const ids = this.scope().assignmentIds;
    const plans = ids.map(id => p.get(id)).filter((v): v is PendingReassign => v != null);
    if (plans.length === ids.length && new Set(plans.map(pl => pl.toAuditorId)).size === 1) return plans[0];
    return null;
  });
  /** true when some (but not all/uniform) jobs of the scope are staged */
  scopePartial = computed(() => {
    const p = this.pending();
    const ids = this.scope().assignmentIds;
    const n = ids.filter(id => p.has(id)).length;
    return n > 0 && this.scopePending() == null;
  });
  jobStaged = (id: number): PendingReassign | null => this.pending().get(id) ?? null;

  /** short display for a Date */
  fmtDate = (d: Date | null): string =>
    !d ? OPEN_DATE_LABEL : d.toLocaleString(undefined, STAGED_DATE_FORMAT_OPTIONS);

  // ── Reassignment period duration (From ↔ To) ────────────────────────────────
  /** Raw ms between the chosen From/To, or null if either is unset */
  private periodMs = computed<number | null>(() => {
    const f = this.pickFrom();
    const t = this.pickTo();
    if (!f || !t) return null;
    return new Date(t).getTime() - new Date(f).getTime();
  });

  /** True once both dates are set and To is after From */
  periodValid = computed(() => {
    const ms = this.periodMs();
    return ms !== null && ms > 0;
  });

  periodDays = computed(() => {
    const ms = this.periodMs();
    return ms && ms > 0 ? Math.floor(ms / MS_PER_DAY) : 0;
  });

  periodHours = computed(() => {
    const ms = this.periodMs();
    return ms && ms > 0 ? Math.floor((ms % MS_PER_DAY) / MS_PER_HOUR) : 0;
  });

  periodMinutes = computed(() => {
    const ms = this.periodMs();
    return ms && ms > 0 ? Math.floor((ms % MS_PER_HOUR) / MS_PER_MINUTE) : 0;
  });

  /** Compact chip label, e.g. "1d 22h" or "3h 30m" */
  periodShort = computed(() => formatDurationShort(this.periodMs()));

  // ── picker ──────────────────────────────────────────────────────────────────
  openPicker(target: PickerTarget) {
    this.pickerFor.set(target);
    const cur = target === SCOPE_PICKER_TARGET ? this.scopePending() : this.jobStaged(target);
    this.pickValue.set(cur?.toAuditorId ?? null);
    this.pickFrom.set(cur?.fromDate ?? null);
    this.pickTo.set(cur?.toDate ?? null);
    if (target === SCOPE_PICKER_TARGET) this.expanded.set(true);
  }
  closePicker() { this.pickerFor.set(null); }

  // stage/update on any change (target is required before it stages)
  onPickTarget(target: PickerTarget, to: string | null) {
    this.pickValue.set(to);
    if (target === SCOPE_PICKER_TARGET) { this.emitStage(target); return; }
    // Single job: hours come from the Reallocate table, so a new target drops the staged per-day plan.
    if (this.jobStaged(target)?.toAuditorId !== to) this.unstage.emit({ assignmentIds: [target] });
  }
  onPickFrom(target: PickerTarget, v: Date | null)      { this.pickFrom.set(v ?? null); this.emitStage(target); }
  onPickTo(target: PickerTarget, v: Date | null)        { this.pickTo.set(v ?? null); this.emitStage(target); }

  /** true once auditor + both dates are chosen (period is mandatory) */
  pickComplete = computed(() => this.pickValue() != null && this.pickFrom() != null && this.pickTo() != null);

  private emitStage(target: PickerTarget) {
    const to = this.pickValue();
    const from = this.pickFrom();
    const till = this.pickTo();
    const ids = target === SCOPE_PICKER_TARGET ? this.scope().assignmentIds : [target];
    if (to != null && from != null && till != null) {
      // complete → stage
      this.stage.emit({ assignmentIds: ids, toAuditorId: to, fromDate: from, toDate: till });
    } else {
      // incomplete → make sure it isn't left staged
      this.unstage.emit({ assignmentIds: ids });
    }
  }

  // ── Reallocate (single job) ─────────────────────────────────────────────────
  /** Hint under a job picker: pick a target → Reallocate → staged summary. */
  jobPickerHint(target: PickerTarget): string {
    if (this.pickValue() == null) return REALLOCATE_LABELS.PickTargetHint;
    const staged = target === SCOPE_PICKER_TARGET ? null : this.jobStaged(target);
    return staged?.days?.length ? reallocateStagedSummary(...this.daysTotals(staged.days)) : REALLOCATE_LABELS.ReadyHint;
  }

  openReallocate(target: PickerTarget) {
    if (target === SCOPE_PICKER_TARGET || this.pickValue() == null || !this.fromAuditor()) return;
    const job = this.scope().jobs.find(j => j.assignmentId === target);
    if (job) this.reallocateJob.set(job);
  }

  /** Apply in the Reallocate table: stage the per-day plan (or unstage when nothing was entered). */
  onReallocateApply(job: WorkloadItem, days: DayMinutes[]) {
    this.reallocateJob.set(null);
    const to = this.pickValue();
    if (to == null || !days.length) {
      this.unstage.emit({ assignmentIds: [job.assignmentId] });
      return;
    }
    const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
    this.stage.emit({
      assignmentIds: [job.assignmentId],
      toAuditorId: to,
      fromDate: parseIsoDate(sorted[0].date),
      toDate: parseIsoDate(sorted[sorted.length - 1].date),
      days: sorted,
    });
  }

  /** "6 hrs over 2 days" for a staged per-day plan. */
  daysPlanLabel(days: DayMinutes[]): string {
    return reallocateTotal(...this.daysTotals(days));
  }

  private daysTotals(days: DayMinutes[]): [string, number] {
    const given = days.filter(d => d.minutes > 0);
    return [formatMinutes(given.reduce((sum, d) => sum + d.minutes, 0)), given.length];
  }

  /** Staged-chip date of a per-day plan: "28 Nov 26". */
  fmtDay = (d: Date | null): string =>
    !d ? OPEN_DATE_LABEL : d.toLocaleDateString(undefined, DAY_ONLY_FORMAT);

  clearScope() { this.unstage.emit({ assignmentIds: this.scope().assignmentIds }); this.pickerFor.set(null); }
  clearJob(id: number) { this.unstage.emit({ assignmentIds: [id] }); this.pickerFor.set(null); }

  trackByJob = (_: number, job: WorkloadItem) => job.assignmentId;
}