import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { FormsModule } from '@angular/forms';

import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';

import { ConfirmDialogService } from '@/app/shared/components/confirm-action-dialog/services/confirm-dialog.service';

import {
  AuditorOption, CompanyGroup, PendingMap, SelectionToggle, StageEvent, UnstageEvent,
  WorkloadItem, WorkloadSummary, buildCompanyGroups,
} from '../models/auditor-reassignment.model';
import { CompanyWorkloadPanelComponent } from '../com/company-workload-panel/company-workload-panel.component';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';

// Same data as Assign Auditors / Auditor Capacity: the auditor list is the
// active client's team (MEMBER_STATIC_DATA) and the workload is the jobs saved
// on Assign Auditors. Reassigning moves the part of the auditor's job hours
// inside the reassignment period to the new auditor's capacity.
import { buildJobWorkload, buildMemberAuditorOptions, workloadRefOf } from '../helper/reassign-workload.helper';
import { findAuditorCapacity } from '@/app/features/audits/audit-team/auditor-capacity/auditor-capacity-static-data';
import { formatMinutes, summarizeCapacity } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { capacityPeriodShort } from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity-labels.constants';
import {
  assignedMinutesFor, findJobAssignment, reallocateJobDays, reassignJobShare,
} from '@/app/features/audits/audit-execution/auditor-assignment/services/job-assignment.service';
import { monthsOfDays, remainingJobWindow, shareInsidePeriod } from '@/app/features/audits/audit-execution/auditor-assignment/helper/job-capacity.helper';
import { computeDayBreakdown, createCapacityLookup, dayDateLabel } from '@/app/features/audits/audit-execution/auditor-assignment/helper/day-breakdown.helper';
import type { DayMinutes } from '@/app/features/audits/audit-execution/auditor-assignment/models/job-assignment.model';
import {
  capacityFullyUtilized,
  capacityNotAdded,
  capacityNotEnough,
} from '@/app/features/audits/audit-execution/auditor-assignment/constants/auditor-assignment-messages.constants';
import {
  AssignmentRole,
  AssignmentRoles,
  REASSIGN_DATE_PICKER,
  ROLE_FILTER_ALL,
  SKELETON_BAR_COUNT,
  UNDO_TOAST_DURATION_MS,
  type RoleFilter,
} from '../constants/reassign-auditors.constants';
import { ASSIGNMENT_ROLE_LABELS, ROLE_FILTER_OPTIONS } from '../constants/reassign-auditors-labels.constants';
import {
  APPLYING_LABEL,
  REASSIGN_CAPACITY_MESSAGES,
  REASSIGN_PLACEHOLDERS,
  REALLOCATE_LABELS,
  confirmReassignmentsLabel,
  formatDurationShort,
  reassignAlreadyOnJob,
  reassignDayOverLimit,
  reassignNoOverlap,
  selectedCountLabel,
  reassignmentsStagedLabel,
  reassignmentSuccessLabel,
  reassignConfirmDialog,
} from '../constants/reassign-auditors-messages.constants';

@Component({
  selector: 'app-auditor-reassignment',
  standalone: true,
  imports: [BackButtonComponent, CommonModule, FormsModule, SelectModule, DatePickerModule, CompanyWorkloadPanelComponent],
  templateUrl: './reassign-auditors.component.html',
  styleUrls: ['./reassign-auditors.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditorReassignmentComponent implements OnInit {
  private confirmSvc = inject(ConfirmDialogService);

  auditorOptions    = signal<AuditorOption[]>([]);
  selectedAuditorId = signal<string | null>(null);

  private workload = signal<WorkloadItem[]>([]);
  loading  = signal(false);
  busyIds  = signal<Set<number>>(new Set());

  readonly skeletonBars = Array.from({ length: SKELETON_BAR_COUNT }, (_, i) => i + 1);   // stable ref for the loading *ngFor

  // ── Template constants ────────────────────────────────────────────────────────
  readonly datePicker   = REASSIGN_DATE_PICKER;
  readonly placeholders = REASSIGN_PLACEHOLDERS;
  readonly applyingLabel = APPLYING_LABEL;
  readonly confirmLabel  = confirmReassignmentsLabel;
  readonly selectedCountLabel = selectedCountLabel;
  readonly reassignmentsStagedLabel = reassignmentsStagedLabel;
  readonly roleFilterOptions = ROLE_FILTER_OPTIONS;
  readonly reassignmentSuccessLabel = reassignmentSuccessLabel;

  // ── Filters / view ────────────────────────────────────────────────────────────
  search      = signal('');
  roleFilter  = signal<RoleFilter>(ROLE_FILTER_ALL);
  bulkMode    = signal(false);
  selectedIds = signal<Set<number>>(new Set());

  roleLabel(role: string): string {
    const normalizedRole = role?.toLowerCase() as AssignmentRole;
    return ASSIGNMENT_ROLE_LABELS[normalizedRole] ?? role;
  }

  // ── Staging (single-commit model) ──────────────────────────────────────────────
  pending      = signal<PendingMap>(new Map());   // assignmentId → { toAuditorId, fromDate, toDate }
  globalReason = signal('');
  applying     = signal(false);

  // bulk stage target + shared reassignment period
  bulkTargetId = signal<string | null>(null);
  bulkFrom     = signal<Date | null>(null);
  bulkTo       = signal<Date | null>(null);

  // ── Bulk reassignment period duration (From ↔ To) ───────────────────────────────
  private bulkPeriodMs = computed<number | null>(() => {
    const f = this.bulkFrom();
    const t = this.bulkTo();
    if (!f || !t) return null;
    return new Date(t).getTime() - new Date(f).getTime();
  });

  /** True once both bulk dates are set and To is after From */
  bulkPeriodValid = computed(() => {
    const ms = this.bulkPeriodMs();
    return ms !== null && ms > 0;
  });

  /** Compact label, e.g. "1d 22h" or "3h 30m" */
  bulkPeriodShort = computed(() => formatDurationShort(this.bulkPeriodMs()));

  // ── Undo toast ──────────────────────────────────────────────────────────────
  toast = signal<{ msg: string; undo?: () => void } | null>(null);
  private toastTimer: any;

  // ── Derived ─────────────────────────────────────────────────────────────────
  selectedAuditor = computed(() => this.auditorOptions().find(a => a.value === this.selectedAuditorId()) ?? null);

  /** Can't reassign to the current auditor. */
  targetOptions = computed(() => this.auditorOptions().filter(a => a.value !== this.selectedAuditorId()));

  private filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const role = this.roleFilter();
    return this.workload().filter(w => {
      if (role !== ROLE_FILTER_ALL && w.role !== role) return false;
      if (q && !`${w.scopeLabel} ${w.jobName}`.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  companyGroups = computed(() => buildCompanyGroups(this.filtered()));

  summary = computed<WorkloadSummary>(() => {
    const items = this.workload();
    return {
      companies:  new Set(items.map(i => i.companyId)).size,
      scopes:     new Set(items.map(i => `${i.companyId}:${i.divisionId}:${i.subDivisionId}:${i.scopeValue}:${i.role}`)).size,
      jobs:       items.length,
      asPreparer: items.filter(i => i.role === AssignmentRoles.Preparer).length,
      asReviewer: items.filter(i => i.role === AssignmentRoles.Reviewer).length,
    };
  });
private readonly toastModal = inject(ToastService);

  selectedCount = computed(() => this.selectedIds().size);
  pendingCount  = computed(() => this.pending().size);
  hasWorkload   = computed(() => this.workload().length > 0);

  // ── Lifecycle ─────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    // TODO: swap → API roster once available.
    this.auditorOptions.set(buildMemberAuditorOptions());
  }

  onAuditorChange(id: string | null): void {
    this.selectedAuditorId.set(id);
    this.resetSelection();
    this.clearPending();
    this.workload.set([]);
    if (id == null) return;
    // TODO: swap → API workload once available.
    this.workload.set(buildJobWorkload(id));
  }

  // ── Capacity rules (same as Assign Auditors) ────────────────────────────────

  /**
   * Per-day minutes of a staged row that go to the new auditor: the
   * Reallocate table's own per-day plan (single job), else the from-auditor's
   * hours on days inside the period (scope / bulk).
   */
  private movedMinutes(assignmentId: number, from: Date | null, to: Date | null, days?: DayMinutes[]): DayMinutes[] {
    if (days) return days.filter(d => d.minutes > 0);
    const fromAuditor = this.selectedAuditorId();
    const ref = workloadRefOf(assignmentId);
    const job = ref ? findJobAssignment(ref.jobKey) : undefined;
    const share = job?.auditors.find(a => a.auditorId === fromAuditor && a.type === ref!.type);
    if (!job || !share || !from || !to) return [];
    return shareInsidePeriod(share, new Date(from), new Date(to));
  }

  /** Capacity left for an auditor in one month (Total hrs − hours on jobs); null = no capacity added. */
  private remainingFor(auditorId: string, month: number, year: number): number | null {
    const record = findAuditorCapacity(auditorId, month, year);
    if (!record) return null;
    return Math.max(0, summarizeCapacity(record).totalMinutes - assignedMinutesFor(auditorId, month, year));
  }

  private nameOf(auditorId: string): string {
    return this.auditorOptions().find(a => a.value === auditorId)?.label ?? auditorId;
  }

  private jobNameOf(assignmentId: number): string {
    return this.workload().find(w => w.assignmentId === assignmentId)?.jobName ?? '';
  }

  /**
   * Checks a whole staging map: every row must overlap its job's working
   * hours, the target can't hold the other role on that job, and each target
   * must have capacity in every month for everything staged to them.
   * Toasts each problem; true when all fits.
   */
  private validatePlans(plans: PendingMap): boolean {
    let ok = true;
    const demand = new Map<string, { auditorId: string; month: number; year: number; minutes: number }>();
    /** Per-day demand of Reallocate plans: auditor|date → minutes + the job's remaining window that day. */
    const dayDemand = new Map<string, { auditorId: string; date: string; minutes: number; windowMinutes: number }>();

    for (const [assignmentId, plan] of plans) {
      const jobName = this.jobNameOf(assignmentId);
      const ref = workloadRefOf(assignmentId);
      const job = ref ? findJobAssignment(ref.jobKey) : undefined;
      if (job?.auditors.some(a => a.auditorId === plan.toAuditorId && a.type !== ref!.type)) {
        this.toastModal.warning(reassignAlreadyOnJob(this.nameOf(plan.toAuditorId), jobName), REASSIGN_CAPACITY_MESSAGES.AlreadyOnJobTitle);
        ok = false;
        continue;
      }
      const moved = this.movedMinutes(assignmentId, plan.fromDate, plan.toDate, plan.days);
      if (!moved.length) {
        this.toastModal.warning(reassignNoOverlap(jobName), REASSIGN_CAPACITY_MESSAGES.NoOverlapTitle);
        ok = false;
        continue;
      }
      if (plan.days && job) {
        const window = new Map(remainingJobWindow(job.estimatedStart, job.estimatedEnd).map(d => [d.date, d.minutes]));
        for (const d of moved) {
          const key = `${plan.toAuditorId}|${d.date}`;
          const cur = dayDemand.get(key) ?? { auditorId: plan.toAuditorId, date: d.date, minutes: 0, windowMinutes: 0 };
          cur.minutes += d.minutes;
          cur.windowMinutes = Math.max(cur.windowMinutes, window.get(d.date) ?? 0);
          dayDemand.set(key, cur);
        }
      }
      for (const m of monthsOfDays(moved)) {
        const key = `${plan.toAuditorId}|${m.year}|${m.month}`;
        const d = demand.get(key) ?? { auditorId: plan.toAuditorId, month: m.month, year: m.year, minutes: 0 };
        d.minutes += m.minutes;
        demand.set(key, d);
      }
    }

    for (const d of demand.values()) {
      const remaining = this.remainingFor(d.auditorId, d.month, d.year);
      if (remaining !== null && d.minutes <= remaining) continue;
      const name = this.nameOf(d.auditorId);
      const period = capacityPeriodShort(d.month, d.year);
      const message =
        remaining === null ? capacityNotAdded(name, period)
        : remaining === 0  ? capacityFullyUtilized(name, period)
        : capacityNotEnough(name, period, formatMinutes(remaining), formatMinutes(d.minutes));
      this.toastModal.error(message, REASSIGN_CAPACITY_MESSAGES.FullTitle);
      ok = false;
    }

    // Reallocate plans: each day must fit the new auditor's free time that day
    // (same rule as Assign Auditors — leave, holidays, other jobs, job's remaining hours).
    const capacityOf = createCapacityLookup();
    for (const d of dayDemand.values()) {
      const max = computeDayBreakdown(d.auditorId, d.date, d.windowMinutes, capacityOf).maxMinutes;
      if (d.minutes <= max) continue;
      this.toastModal.error(
        reassignDayOverLimit(this.nameOf(d.auditorId), dayDateLabel(d.date), formatMinutes(d.minutes), formatMinutes(max)),
        REALLOCATE_LABELS.DayOverLimitTitle,
      );
      ok = false;
    }
    return ok;
  }

  // ── Filter / view ───────────────────────────────────────────────────────────
  toggleBulk(): void {
    this.bulkMode.update(b => !b);
    if (!this.bulkMode()) this.resetSelection();
  }

  // ── Selection ─────────────────────────────────────────────────────────────────
  onToggle(ev: SelectionToggle): void {
    this.selectedIds.update(set => {
      const next = new Set(set);
      ev.ids.forEach(id => ev.checked ? next.add(id) : next.delete(id));
      return next;
    });
  }

  private resetSelection(): void {
    this.selectedIds.set(new Set());
    this.bulkTargetId.set(null);
    this.bulkFrom.set(null);
    this.bulkTo.set(null);
  }

  /** "Reassign all to…" — flips into bulk mode with everything selected. */
  selectAllForHandover(): void {
    this.bulkMode.set(true);
    this.selectedIds.set(new Set(this.filtered().map(w => w.assignmentId)));
  }

  // ── Staging ─────────────────────────────────────────────────────────────────
  /** Stages only when the target has capacity for everything staged to them (else toast + left unstaged). */
  onStage(ev: StageEvent): void {
    const next = new Map(this.pending());
    ev.assignmentIds.forEach(id =>
      next.set(id, { toAuditorId: ev.toAuditorId, fromDate: ev.fromDate, toDate: ev.toDate, ...(ev.days ? { days: ev.days } : {}) }));
    if (this.validatePlans(next)) {
      this.pending.set(next);
    } else {
      this.onUnstage({ assignmentIds: ev.assignmentIds });
    }
  }

  onUnstage(ev: UnstageEvent): void {
    this.pending.update(m => {
      const next = new Map(m);
      ev.assignmentIds.forEach(id => next.delete(id));
      return next;
    });
  }

  /** True once a bulk target + full period are chosen (period is mandatory). */
  bulkComplete = computed(() =>
    this.bulkTargetId() != null && this.bulkFrom() != null && this.bulkTo() != null && this.selectedCount() > 0);

  /** Bulk-select → stage all selected rows to the chosen target + shared date range. */
  onBulkStage(): void {
    const to = this.bulkTargetId();
    const from = this.bulkFrom();
    const till = this.bulkTo();
    if (to == null || from == null || till == null || this.selectedCount() === 0) return;
    const ids = [...this.selectedIds()];
    const next = new Map(this.pending());
    ids.forEach(id => next.set(id, { toAuditorId: to, fromDate: from, toDate: till }));
    if (!this.validatePlans(next)) return;
    this.pending.set(next);
    this.resetSelection();
  }

  clearPending(): void {
    this.pending.set(new Map());
    this.globalReason.set('');
  }

  // ── Single commit ─────────────────────────────────────────────────────────────
  async confirmAll(): Promise<void> {
    const from = this.selectedAuditorId();
    if (from == null || this.pendingCount() === 0) return;

    const count = this.pendingCount();
    const auditor = this.selectedAuditor()?.label ?? '';
    const confirmed = await this.confirmSvc.confirm(
      reassignConfirmDialog(count, auditor)
    );
    if (!confirmed) return;

    // Capacity may have changed since staging (e.g. another tab / earlier commit).
    if (!this.validatePlans(this.pending())) return;

    // Move each row's in-period hours to the new auditor in the job store —
    // Auditor Capacity reads the same store, so both auditors' used / remaining
    // hours update. TODO: swap → AuditorReassignmentService.reassign(...) once the API exists.
    const committed = this.pendingCount();
    for (const [assignmentId, plan] of this.pending()) {
      const ref = workloadRefOf(assignmentId);
      if (!ref) continue;
      if (plan.days) {
        // Single job (Reallocate table): fresh per-day allocation — the old auditor's day is released in full.
        reallocateJobDays(ref.jobKey, ref.type, from, plan.toAuditorId, plan.days);
      } else {
        const moved = this.movedMinutes(assignmentId, plan.fromDate, plan.toDate);
        reassignJobShare(ref.jobKey, ref.type, from, plan.toAuditorId, moved);
      }
    }

    this.toastModal.success(this.reassignmentSuccessLabel(committed));
    this.clearPending();
    this.resetSelection();
    this.workload.set(buildJobWorkload(from));
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────
  private setBusy(ids: number[], busy: boolean): void {
    this.busyIds.update(set => {
      const next = new Set(set);
      ids.forEach(id => busy ? next.add(id) : next.delete(id));
      return next;
    });
  }

  private showToast(msg: string, undo?: () => void): void {
    clearTimeout(this.toastTimer);
    this.toast.set({ msg, undo });
    this.toastTimer = setTimeout(() => this.toast.set(null), UNDO_TOAST_DURATION_MS);
  }

  dismissToast(): void { clearTimeout(this.toastTimer); this.toast.set(null); }

  trackByCompany = (_: number, c: CompanyGroup) => c.companyId;
}
