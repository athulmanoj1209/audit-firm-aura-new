import { ChangeDetectionStrategy, Component, OnInit, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { SharedModule } from 'primeng/api';

import { CapacityStatuses } from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity.constants';
import { CAPACITY_STATUS_LABELS } from '@/app/features/audits/audit-team/auditor-capacity/constants/auditor-capacity-labels.constants';
import { formatMinutes } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { findJobAssignment } from '@/app/features/audits/audit-execution/auditor-assignment/services/job-assignment.service';
import { DayDetailsDialogComponent } from '@/app/features/audits/audit-execution/auditor-assignment/com/day-details-dialog/day-details-dialog.component';
import { DAY_HOURS_MINUTE_STEP, MINUTES_PER_HOUR } from '@/app/features/audits/audit-execution/auditor-assignment/constants/auditor-assignment.constants';
import { ASSIGNMENT_TYPE_LABELS } from '@/app/features/audits/audit-execution/auditor-assignment/constants/auditor-assignment-labels.constants';
import {
  ALLOCATION_LABELS,
  AUDITOR_DAY_MESSAGES,
  DAY_INFO_LABELS,
  allocationMaxHint,
} from '@/app/features/audits/audit-execution/auditor-assignment/constants/auditor-assignment-messages.constants';
import {
  computeDayBreakdown,
  createCapacityLookup,
  dayDateLabel,
  dayNote,
  dayRowLabels,
  dayTags,
  dayTone,
} from '@/app/features/audits/audit-execution/auditor-assignment/helper/day-breakdown.helper';
import { datesBetween, isPastDay, remainingJobWindow } from '@/app/features/audits/audit-execution/auditor-assignment/helper/job-capacity.helper';
import type { DayBreakdown, DayInfoView, DayMinutes } from '@/app/features/audits/audit-execution/auditor-assignment/models/job-assignment.model';

import { AssignmentRoles, REALLOCATE_DIALOG } from '../../constants/reassign-auditors.constants';
import {
  REALLOCATE_LABELS,
  reallocateFromColumn,
  reallocateHoursAriaLabel,
  reallocateMinutesAriaLabel,
  reallocateToColumn,
  reallocateTotal,
} from '../../constants/reassign-auditors-messages.constants';
import type { AuditorOption, ReallocateDay, WorkloadItem } from '../../models/auditor-reassignment.model';

/**
 * Reallocate hours (single-job Reassign): every day of the job's estimation
 * period, with the current auditor's hours (read-only) next to the hours
 * given to the new auditor. Entering any hours on a day releases the current
 * auditor's whole day (fresh allocation). Past days are locked; today only
 * allows the job's working time left after now.
 */
@Component({
  selector: 'app-reallocate-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, TooltipModule, SharedModule, DayDetailsDialogComponent],
  templateUrl: './reallocate-dialog.component.html',
  styleUrls: ['./reallocate-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReallocateDialogComponent implements OnInit {
  job         = input.required<WorkloadItem>();
  fromAuditor = input.required<AuditorOption>();
  toAuditor   = input.required<AuditorOption>();
  /** Per-day plan already staged for this job (edit). */
  initialDays = input<DayMinutes[]>([]);

  apply  = output<DayMinutes[]>();
  closed = output<void>();

  readonly labels          = REALLOCATE_LABELS;
  readonly allocLabels     = ALLOCATION_LABELS;
  readonly dayInfoLabels   = DAY_INFO_LABELS;
  readonly dayMessages     = AUDITOR_DAY_MESSAGES;
  readonly dialog          = REALLOCATE_DIALOG;
  readonly minuteStep      = DAY_HOURS_MINUTE_STEP;
  readonly AssignmentRoles = AssignmentRoles;
  readonly formatMinutes   = formatMinutes;
  readonly allocationMaxHint = allocationMaxHint;
  readonly fromColumn      = reallocateFromColumn;
  readonly toColumn        = reallocateToColumn;
  readonly hoursAriaLabel = reallocateHoursAriaLabel;
  readonly minutesAriaLabel = reallocateMinutesAriaLabel;

  visible = true;
  rows: ReallocateDay[] = [];
  periodLabel = '';
  dayInfo: DayInfoView | null = null;

  /** ISO date → the job's working minutes still ahead of now that day. */
  private windowByDay = new Map<string, number>();
  private capacityOf = createCapacityLookup();

  get roleLabel(): string {
    return ASSIGNMENT_TYPE_LABELS[this.job().role];
  }

  roleName(role: string): string {
    return ASSIGNMENT_TYPE_LABELS[role as keyof typeof ASSIGNMENT_TYPE_LABELS] ?? role;
  }

  ngOnInit(): void {
    const job = this.job();
    const record = job.jobKey ? findJobAssignment(job.jobKey) : undefined;
    if (!record) return;

    const now = new Date();
    this.windowByDay = new Map(remainingJobWindow(record.estimatedStart, record.estimatedEnd, now).map(d => [d.date, d.minutes]));
    const fromShare = record.auditors.find(a => a.auditorId === this.fromAuditor().value && a.type === job.role);
    const fromByDay = new Map((fromShare?.byDay ?? []).map(d => [d.date, d.minutes]));
    const initial = new Map(this.initialDays().map(d => [d.date, d.minutes]));

    const dates = datesBetween(record.estimatedStart, record.estimatedEnd);
    if (!dates.length) return;
    this.periodLabel = `${dayDateLabel(dates[0])} – ${dayDateLabel(dates[dates.length - 1])}`;

    this.rows = dates.map(iso => {
      const past = isPastDay(iso, now);
      const b = this.breakdown(iso);
      const fromMinutes = fromByDay.get(iso) ?? 0;
      const locked = past || b.maxMinutes === 0;
      const entered = locked ? 0 : (initial.get(iso) ?? 0);
      return {
        date: iso,
        ...dayRowLabels(iso),
        note: past ? REALLOCATE_LABELS.DayPassed : (dayNote(b) || CAPACITY_STATUS_LABELS[CapacityStatuses.Available]),
        tone: past ? 'neutral' : dayTone(b),
        maxMinutes: past ? 0 : b.maxMinutes,
        fromMinutes,
        hours: Math.floor(entered / MINUTES_PER_HOUR),
        minutes: entered % MINUTES_PER_HOUR,
        past,
        locked,
      };
    });
  }

  /** The new auditor on one day (every job counted, incl. hours they may already hold on this job). */
  private breakdown(iso: string, enteredMinutes = 0): DayBreakdown {
    return computeDayBreakdown(this.toAuditor().value, iso, this.windowByDay.get(iso) ?? 0, this.capacityOf, { enteredMinutes });
  }

  // ── Row values ─────────────────────────────────────────────────────────────

  minutesOf(row: ReallocateDay): number {
    return row.hours * MINUTES_PER_HOUR + row.minutes;
  }

  /** Current auditor's cell: 0 once the new auditor has hours that day. */
  fromShown(row: ReallocateDay): number {
    return this.minutesOf(row) > 0 ? 0 : row.fromMinutes;
  }

  isReleased(row: ReallocateDay): boolean {
    return row.fromMinutes > 0 && this.minutesOf(row) > 0;
  }

  isOverMax(row: ReallocateDay): boolean {
    return this.minutesOf(row) > row.maxMinutes;
  }

  maxHours(row: ReallocateDay): number {
    return Math.floor(row.maxMinutes / MINUTES_PER_HOUR);
  }

  usePct(row: ReallocateDay): number {
    return row.maxMinutes > 0 ? Math.min(100, (this.minutesOf(row) / row.maxMinutes) * 100) : 0;
  }

  /** Typing: keep whole, non-negative numbers (limits applied on blur / Apply). */
  onInput(row: ReallocateDay, part: 'hours' | 'minutes', raw: unknown): void {
    const value = Math.max(0, Math.floor(Number(raw) || 0));
    row[part] = part === 'minutes' ? Math.min(value, MINUTES_PER_HOUR - DAY_HOURS_MINUTE_STEP) : value;
  }

  /** Leaving a time box: minutes snap to the 5-min step and the total is cut to the day's max. */
  normalize(row: ReallocateDay): void {
    row.minutes -= row.minutes % DAY_HOURS_MINUTE_STEP;
    let total = this.minutesOf(row);
    if (total > row.maxMinutes) total = row.maxMinutes - (row.maxMinutes % DAY_HOURS_MINUTE_STEP);
    row.hours = Math.floor(total / MINUTES_PER_HOUR);
    row.minutes = total % MINUTES_PER_HOUR;
  }

  // ── Totals ─────────────────────────────────────────────────────────────────

  /** Current auditor's hours on days that can still be reallocated. */
  get fromOpenMinutes(): number {
    return this.rows.filter(r => !r.past).reduce((sum, r) => sum + r.fromMinutes, 0);
  }

  /** Current auditor's hours released (days with new hours). */
  get releasedMinutes(): number {
    return this.rows.filter(r => this.isReleased(r)).reduce((sum, r) => sum + r.fromMinutes, 0);
  }

  get assignedMinutes(): number {
    return this.rows.reduce((sum, r) => sum + this.minutesOf(r), 0);
  }

  get totalLabel(): string | null {
    const days = this.rows.filter(r => this.minutesOf(r) > 0).length;
    return days ? reallocateTotal(formatMinutes(this.assignedMinutes), days) : null;
  }

  trackRow = (_: number, row: ReallocateDay): string => row.date;

  // ── Day details ────────────────────────────────────────────────────────────

  openDayInfo(row: ReallocateDay): void {
    const b = this.breakdown(row.date, this.minutesOf(row));
    this.dayInfo = {
      auditorName: this.toAuditor().label,
      typeLabel: this.roleLabel,
      dateLabel: row.label,
      tags: row.past ? [{ label: REALLOCATE_LABELS.DayPassed, tone: 'off' }, ...dayTags(b)] : dayTags(b),
      breakdown: row.past ? { ...b, maxMinutes: 0 } : b,
    };
  }

  closeDayInfo(): void { this.dayInfo = null; }

  // ── Actions ────────────────────────────────────────────────────────────────

  onApply(): void {
    const days: DayMinutes[] = [];
    for (const row of this.rows) {
      if (row.locked) continue;
      this.normalize(row);
      const minutes = this.minutesOf(row);
      if (minutes > 0) days.push({ date: row.date, minutes });
    }
    this.apply.emit(days);
  }

  onClose(): void { this.closed.emit(); }
}
