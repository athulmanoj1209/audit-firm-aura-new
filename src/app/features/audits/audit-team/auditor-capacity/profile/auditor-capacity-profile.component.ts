import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';

import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import type {
  CapacityDayView,
  CapacityListItem,
  CapacityProfileAction,
} from '../models/auditor-capacity.model';
import {
  buildCalendarCells,
  capacityBandOf,
  formatMinutes,
  nonStandardDays,
  parseIsoDate,
} from '../helper/auditor-capacity.helper';
import {
  CapacityProfileActions,
  CapacityStatuses,
  type CapacityStatus,
  CAPACITY_DEFAULT_AVATAR_URL,
  CAPACITY_EXCEPTIONS_PAGE_SIZE,
  CAPACITY_EXCEPTIONS_PAGE_SIZE_OPTIONS,
  CAPACITY_OVER_THRESHOLD_PCT,
  CAPACITY_WORKING_DAY_HOURS,
} from '../constants/auditor-capacity.constants';
import {
  CAPACITY_BAND_LABELS,
  CAPACITY_DATE_LOCALE,
  CAPACITY_PROFILE_LABELS,
  CAPACITY_STATUS_LABELS,
  CAPACITY_STATUS_OPTIONS,
  CAPACITY_WEEKDAY_SHORT_LABELS,
  capacityPeriodLong,
  capacityStandardLine,
} from '../constants/auditor-capacity-labels.constants';

/**
 * Read-only profile of one saved capacity (one auditor × one month),
 * opened in the global right drawer:
 *
 *   drawer.open<CapacityProfileAction, CapacityListItem>(AuditorCapacityProfileComponent, { width, data: item })
 *
 * Closes with { kind: 'edit' | 'delete', item } from the footer, or null.
 */
@Component({
  selector: 'app-auditor-capacity-profile',
  standalone: true,
  imports: [CommonModule, TooltipModule, DrawIconComponent, PaginationBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auditor-capacity-profile.component.html',
  styleUrls: ['./auditor-capacity-profile.component.scss'],
})
export class AuditorCapacityProfileComponent {
  private readonly drawerRef = inject(DrawerRef, { optional: true }) as
    | DrawerRef<CapacityProfileAction | null, CapacityListItem>
    | null;
  private readonly data = inject(DRAWER_DATA, { optional: true }) as CapacityListItem | null;

  readonly labels = CAPACITY_PROFILE_LABELS;
  readonly weekdayLabels = CAPACITY_WEEKDAY_SHORT_LABELS;
  readonly legend = CAPACITY_STATUS_OPTIONS;
  readonly OrganizationEvent = CapacityStatuses.OrganizationEvent;

  readonly item = computed<CapacityListItem | null>(() => this.data);

  readonly avatarUrl = computed(() => this.data?.avatarUrl || CAPACITY_DEFAULT_AVATAR_URL);
  readonly periodLabel = computed(() => (this.data ? capacityPeriodLong(this.data.record.month, this.data.record.year) : ''));

  readonly savedOn = computed(() =>
    this.data
      ? new Date(this.data.record.savedAt).toLocaleDateString(CAPACITY_DATE_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' })
      : '',
  );

  // ── Capacity hero ──────────────────────────────────────────────────────────

  readonly band = computed(() => capacityBandOf(this.data?.summary.capacityPct ?? 0));
  readonly bandLabel = computed(() => CAPACITY_BAND_LABELS[this.band()]);
  readonly isOver = computed(() => (this.data?.summary.capacityPct ?? 0) > CAPACITY_OVER_THRESHOLD_PCT);
  /**
   * Blue part of the bar. Up to 100% it is simply the capacity %.
   * Above 100% the track stands for the total hours, so blue = the standard share (100 ÷ pct).
   */
  readonly barWidth = computed(() => {
    const pct = this.data?.summary.capacityPct ?? 0;
    return this.isOver() ? (CAPACITY_OVER_THRESHOLD_PCT / pct) * 100 : pct;
  });

  /** Orange part of the bar: the hours beyond the standard month (0 when not over). */
  readonly extraBarWidth = computed(() => (this.isOver() ? 100 - this.barWidth() : 0));

  readonly standardLine = computed(() => {
    const s = this.data?.summary;
    return s
      ? capacityStandardLine(formatMinutes(s.totalMinutes), formatMinutes(s.standardMinutes), s.weekdays, CAPACITY_WORKING_DAY_HOURS)
      : '';
  });

  // ── Day breakdown: stacked bar of the month by status ─────────────────────

  readonly statusSegments = computed(() => {
    const days = this.data?.record.days ?? [];
    if (!days.length) return [];
    const counts = new Map<CapacityStatus, number>();
    days.forEach((d) => counts.set(d.status, (counts.get(d.status) ?? 0) + 1));
    return CAPACITY_STATUS_OPTIONS
      .filter((o) => counts.has(o.value))
      .map((o) => ({
        status: o.value,
        label: o.label,
        count: counts.get(o.value)!,
        pct: (counts.get(o.value)! / days.length) * 100,
      }));
  });

  // ── Calendar + exceptions ─────────────────────────────────────────────────

  readonly calendarCells = computed(() => (this.data ? buildCalendarCells(this.data.record) : []));
  readonly exceptions = computed(() => (this.data ? nonStandardDays(this.data.record) : []));

  // ── Exceptions pagination (only shown when rows exceed the page size) ─────

  readonly exceptionsPageSizeOptions = CAPACITY_EXCEPTIONS_PAGE_SIZE_OPTIONS;
  readonly exceptionsPageSize = signal(CAPACITY_EXCEPTIONS_PAGE_SIZE);
  readonly exceptionsPage = signal(0);

  readonly showExceptionsPagination = computed(() => this.exceptions().length > CAPACITY_EXCEPTIONS_PAGE_SIZE);

  readonly pagedExceptions = computed(() => {
    const start = this.exceptionsPage() * this.exceptionsPageSize();
    return this.exceptions().slice(start, start + this.exceptionsPageSize());
  });

  onExceptionsPageChange(page: number): void {
    this.exceptionsPage.set(page);
  }

  onExceptionsRowsChange(rows: number): void {
    this.exceptionsPageSize.set(rows);
    this.exceptionsPage.set(0);
  }

  // ── Display helpers ────────────────────────────────────────────────────────

  hours(minutes: number): string {
    return formatMinutes(minutes);
  }

  statusLabel(status: CapacityStatus): string {
    return CAPACITY_STATUS_LABELS[status];
  }

  formatDate(iso: string): string {
    return parseIsoDate(iso).toLocaleDateString(CAPACITY_DATE_LOCALE, { weekday: 'short', day: '2-digit', month: 'short' });
  }

  cellTooltip(cell: CapacityDayView): string {
    const parts = [this.formatDate(cell.date), this.statusLabel(cell.status)];
    if (cell.eventMinutes > 0) parts.push(this.labels.cellTooltipEvent(this.hours(cell.eventMinutes)));
    parts.push(this.labels.cellTooltipAvailable(this.hours(cell.availableMinutes)));
    if (cell.overtimeMinutes > 0) parts.push(this.labels.cellTooltipOvertime(this.hours(cell.overtimeMinutes)));
    return parts.join(' · ');
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  onEdit(): void {
    if (this.data) this.drawerRef?.close({ kind: CapacityProfileActions.Edit, item: this.data });
  }

  onDelete(): void {
    if (this.data) this.drawerRef?.close({ kind: CapacityProfileActions.Delete, item: this.data });
  }

  onClose(): void {
    this.drawerRef?.close(null);
  }
}
