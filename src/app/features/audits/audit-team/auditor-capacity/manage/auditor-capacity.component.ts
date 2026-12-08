import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { MEMBER_STATIC_DATA } from '@/app/features/audits/audit-team/audit-team-member/member-static-data';
import type { CapacityAuditorOption, CapacityDayRow, CapacityModalTarget } from '../models/auditor-capacity.model';
import { findAuditorCapacity, upsertAuditorCapacity } from '../auditor-capacity-static-data';
import {
  availableMinutesOf,
  buildDefaultMonthRows,
  canAddOvertime,
  formatMinutes,
  isWeekendIso,
  overtimeMinutesOf,
  parseIsoDate,
} from '../helper/auditor-capacity.helper';
import { buildCapacityWorkbook, downloadBlob } from '../helper/auditor-capacity-excel.helper';
import { readCapacityWorkbook, validateCapacityImport } from '../helper/auditor-capacity-excel-import.helper';
import {
  CapacityModalModes,
  CapacityStatuses,
  type CapacityModalMode,
  type CapacityStatus,
  CAPACITY_EVENT_MAX_HOURS,
  CAPACITY_EVENT_MINUTE_STEP,
  CAPACITY_HOURS_BY_STATUS,
  CAPACITY_MANAGER_ID,
  CAPACITY_OVERTIME_MAX_HOURS,
  CAPACITY_OVERTIME_STATUSES,
} from '../constants/auditor-capacity.constants';
import {
  CAPACITY_DATE_LOCALE,
  CAPACITY_EXCEL_LABELS,
  CAPACITY_MESSAGES,
  CAPACITY_MONTH_LABELS,
  CAPACITY_STATUS_OPTIONS,
  capacityEventLabel,
  capacityExportFileName,
  capacityPeriodLong,
  hourOptionLabel,
  minuteOptionLabel,
} from '../constants/auditor-capacity-labels.constants';

/** Emitted after a capacity is saved. */
export interface AuditorCapacitySavedEvent {
  auditorName: string;
  periodLabel: string;
}

@Component({
  selector: 'app-auditor-capacity',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectModule, ButtonModule, DrawIconComponent],
  templateUrl: './auditor-capacity.component.html',
  styleUrl: './auditor-capacity.component.scss',
})
export class AuditorCapacityComponent implements OnInit {
  /** Add = new capacity; Edit = change a saved one; View = read-only. */
  readonly mode = input<CapacityModalMode>(CapacityModalModes.Add);
  /** Saved record to open (Edit / View). */
  readonly target = input<CapacityModalTarget | null>(null);

  readonly saved = output<AuditorCapacitySavedEvent>();
  readonly cancelled = output<void>();

  /** Toast host is the listing page (it provides MessageService). */
  private readonly messageService = inject(MessageService, { optional: true });

  readonly CapacityStatuses = CapacityStatuses;
  readonly statusOptions = CAPACITY_STATUS_OPTIONS;
  readonly auditorHasCapacityLabel = CAPACITY_MESSAGES.AuditorHasCapacity;
  readonly excelLabels = CAPACITY_EXCEL_LABELS;

  readonly readOnly = computed(() => this.mode() === CapacityModalModes.View);
  /** Edit / View open one specific record, so auditor + period can't be switched. */
  readonly selectionLocked = computed(() => this.mode() !== CapacityModalModes.Add);

  /** Direct reports of the audit manager, from the active client's audit team. */
  readonly auditorOptions: CapacityAuditorOption[] = MEMBER_STATIC_DATA
    .filter((m) => m.reportsTo?.id === CAPACITY_MANAGER_ID && !m.blocked)
    .map((m) => ({ id: m.id, name: m.name, designation: m.designation }));

  /** Capacity can only be added for the month after the current one, until the current month ends. */
  private readonly today = new Date();
  readonly allowedMonth = (this.today.getMonth() + 1) % 12;
  readonly allowedYear = this.today.getFullYear() + (this.today.getMonth() === 11 ? 1 : 0);

  readonly deadlineHint = CAPACITY_MESSAGES.deadlineHint(
    capacityPeriodLong(this.allowedMonth, this.allowedYear),
    new Date(this.today.getFullYear(), this.today.getMonth() + 1, 0)
      .toLocaleDateString(CAPACITY_DATE_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' }),
  );

  /**
   * Auditor dropdown options. In Add mode, auditors who already have a capacity
   * for the bookable month are disabled — one capacity per auditor per month.
   * (computed, so it reads `mode` after the inputs are bound; the modal is
   * re-created on every opening, so the store lookup is always fresh.)
   */
  readonly auditorSelectOptions = computed(() =>
    this.auditorOptions.map((a) => ({
      ...a,
      hasCapacity: !this.selectionLocked() && !!findAuditorCapacity(a.id, this.allowedMonth, this.allowedYear),
    })),
  );

  readonly selectedAuditorId = signal<string | null>(null);
  readonly selectedMonth = signal<number | null>(null);
  readonly selectedYear = signal<number | null>(null);

  /** The allowed year, plus the opened record's year when editing / viewing an older one. */
  readonly yearOptions = computed(() => {
    const years = new Set<number>([this.allowedYear]);
    const t = this.target();
    if (t) years.add(t.year);
    return [...years].sort().map((y) => ({ label: String(y), value: y }));
  });

  readonly monthOptions = computed(() =>
    CAPACITY_MONTH_LABELS.map((label, value) => ({
      label,
      value,
      disabled: !(value === this.allowedMonth && this.selectedYear() === this.allowedYear),
    })),
  );

  readonly rows = signal<CapacityDayRow[]>([]);
  /** Add mode only: the picked auditor + month + year already has a saved capacity. */
  readonly duplicateMessage = signal<string | null>(null);

  readonly eventHourOptions = Array.from({ length: CAPACITY_EVENT_MAX_HOURS + 1 }, (_, h) => ({ label: hourOptionLabel(h), value: h }));
  readonly overtimeHourOptions = Array.from({ length: CAPACITY_OVERTIME_MAX_HOURS + 1 }, (_, h) => ({ label: hourOptionLabel(h), value: h }));
  private readonly allMinuteOptions = Array.from({ length: 60 / CAPACITY_EVENT_MINUTE_STEP }, (_, i) => {
    const m = i * CAPACITY_EVENT_MINUTE_STEP;
    return { label: minuteOptionLabel(m.toString().padStart(2, '0')), value: m };
  });

  /** Month totals, in minutes. */
  readonly totalAvailableMinutes = computed(() => this.rows().reduce((sum, row) => sum + availableMinutesOf(row), 0));
  readonly totalOvertimeMinutes = computed(() => this.rows().reduce((sum, row) => sum + overtimeMinutesOf(row), 0));
  readonly totalMinutes = computed(() => this.totalAvailableMinutes() + this.totalOvertimeMinutes());

  readonly canSave = computed(() =>
    !this.readOnly() && !this.duplicateMessage() &&
    !!this.selectedAuditorId() && this.selectedMonth() !== null && this.selectedYear() !== null && this.rows().length > 0,
  );

  ngOnInit(): void {
    const t = this.target();
    if (t) {
      this.selectedAuditorId.set(t.auditorId);
      this.selectedYear.set(t.year);
      this.selectedMonth.set(t.month);
      this.buildRows();
    }
  }

  // ── Selection ──────────────────────────────────────────────────────────────

  onAuditorChange(id: string | null): void {
    this.selectedAuditorId.set(id);
    if (id && this.selectedYear() === null) {
      this.selectedYear.set(this.allowedYear);
    }
    this.buildRows();
  }

  onYearChange(year: number | null): void {
    this.selectedYear.set(year);
    if (year !== this.allowedYear) {
      this.selectedMonth.set(null);
    }
    this.buildRows();
  }

  onMonthChange(month: number | null): void {
    this.selectedMonth.set(month);
    this.buildRows();
  }

  /**
   * Edit / View: load the saved capacity. Add: prefill every day of the month —
   * unless that auditor already has a capacity for the month, which blocks the
   * add (one capacity per auditor per month; edit the existing one instead).
   */
  private buildRows(): void {
    const auditorId = this.selectedAuditorId();
    const month = this.selectedMonth();
    const year = this.selectedYear();
    this.duplicateMessage.set(null);
    if (!auditorId || month === null || year === null) {
      this.rows.set([]);
      return;
    }

    const existing = findAuditorCapacity(auditorId, month, year);
    if (existing && this.mode() === CapacityModalModes.Add) {
      const name = this.auditorOptions.find((a) => a.id === auditorId)?.name ?? '';
      this.duplicateMessage.set(CAPACITY_MESSAGES.duplicateExists(name, capacityPeriodLong(month, year)));
      this.rows.set([]);
      return;
    }

    if (existing) {
      this.rows.set(existing.days.map((d) => ({ ...d, overtimeHours: d.overtimeHours ?? 0, overtimeMinutes: d.overtimeMinutes ?? 0 })));
      return;
    }

    this.rows.set(buildDefaultMonthRows(month, year));
  }

  // ── Row editing ────────────────────────────────────────────────────────────

  onStatusChange(index: number, status: CapacityStatus): void {
    // Weekend days are fixed — their status can't be changed.
    if (this.readOnly() || this.isWeekendDate(this.rows()[index].date)) return;
    const isEvent = status === CapacityStatuses.OrganizationEvent;
    const overtimeReset = CAPACITY_OVERTIME_STATUSES.includes(status) ? {} : { overtimeHours: 0, overtimeMinutes: 0 };
    this.patchRow(index, { status, eventHours: isEvent ? 1 : 0, eventMinutes: 0, ...overtimeReset });
  }

  onEventHoursChange(index: number, hours: number): void {
    // A full working day of event time leaves no room for extra minutes.
    const minutes = hours >= CAPACITY_EVENT_MAX_HOURS ? 0 : this.rows()[index].eventMinutes;
    this.patchRow(index, { eventHours: hours, eventMinutes: minutes });
  }

  onEventMinutesChange(index: number, minutes: number): void {
    this.patchRow(index, { eventMinutes: minutes });
  }

  minuteOptionsFor(row: CapacityDayRow) {
    return row.eventHours >= CAPACITY_EVENT_MAX_HOURS ? this.allMinuteOptions.slice(0, 1) : this.allMinuteOptions;
  }

  onOvertimeHoursChange(index: number, hours: number): void {
    // Overtime is capped at 4 h, so at the cap the minutes go back to 0.
    const minutes = hours >= CAPACITY_OVERTIME_MAX_HOURS ? 0 : this.rows()[index].overtimeMinutes;
    this.patchRow(index, { overtimeHours: hours, overtimeMinutes: minutes });
  }

  onOvertimeMinutesChange(index: number, minutes: number): void {
    this.patchRow(index, { overtimeMinutes: minutes });
  }

  overtimeMinuteOptionsFor(row: CapacityDayRow) {
    return row.overtimeHours >= CAPACITY_OVERTIME_MAX_HOURS ? this.allMinuteOptions.slice(0, 1) : this.allMinuteOptions;
  }

  canAddOvertime(row: CapacityDayRow): boolean {
    return canAddOvertime(row);
  }

  private patchRow(index: number, patch: Partial<CapacityDayRow>): void {
    if (this.readOnly()) return;
    this.rows.update((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  // ── Display helpers ────────────────────────────────────────────────────────

  isEvent(row: CapacityDayRow): boolean {
    return row.status === CapacityStatuses.OrganizationEvent;
  }

  eventLabel(row: CapacityDayRow): string {
    return capacityEventLabel(row.eventHours, row.eventMinutes);
  }

  availableMinutes(row: CapacityDayRow): number {
    return availableMinutesOf(row);
  }

  overtimeMinutes(row: CapacityDayRow): number {
    return overtimeMinutesOf(row);
  }

  /**
   * Available hours of a row. Preset statuses show their preset (9, 4.5, 0);
   * an Organization Event shows hours.minutes, e.g. 9 − 2h10m → "6.50".
   */
  formatRowHours(row: CapacityDayRow): string {
    if (row.status === CapacityStatuses.OrganizationEvent) {
      return formatMinutes(availableMinutesOf(row));
    }
    return String(CAPACITY_HOURS_BY_STATUS[row.status]);
  }

  /** Available + overtime. Without overtime it matches the Available Hours cell (so 4.5 stays 4.5). */
  formatRowTotal(row: CapacityDayRow): string {
    const overtime = overtimeMinutesOf(row);
    return overtime === 0 ? this.formatRowHours(row) : formatMinutes(availableMinutesOf(row) + overtime);
  }

  formatMinutes(total: number): string {
    return formatMinutes(total);
  }

  formatDate(iso: string): string {
    return parseIsoDate(iso).toLocaleDateString(CAPACITY_DATE_LOCALE, {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  isWeekendDate(iso: string): boolean {
    return isWeekendIso(iso);
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  save(): void {
    const auditorId = this.selectedAuditorId();
    const month = this.selectedMonth();
    const year = this.selectedYear();
    if (!this.canSave() || !auditorId || month === null || year === null) return;
    // Safety net: Add must never overwrite an existing month for the same auditor.
    if (this.mode() === CapacityModalModes.Add && findAuditorCapacity(auditorId, month, year)) {
      this.buildRows();
      return;
    }

    upsertAuditorCapacity({ auditorId, month, year, days: this.rows(), savedAt: new Date() });

    const auditor = this.auditorOptions.find((a) => a.id === auditorId);
    this.saved.emit({
      auditorName: auditor?.name ?? '',
      periodLabel: capacityPeriodLong(month, year),
    });
  }

  cancel(): void {
    this.cancelled.emit();
  }

  // ── Excel export (current table values) ────────────────────────────────────

  readonly exporting = signal(false);

  /** Exports the rows currently on the page (incl. unsaved edits) to .xlsx. */
  async exportToExcel(): Promise<void> {
    const auditorId = this.selectedAuditorId();
    const month = this.selectedMonth();
    const year = this.selectedYear();
    if (this.exporting() || !auditorId || month === null || year === null || !this.rows().length) return;

    this.exporting.set(true);
    try {
      const name = this.auditorOptions.find((a) => a.id === auditorId)?.name ?? '';
      const blob = await buildCapacityWorkbook(this.rows(), name, month, year);
      downloadBlob(blob, capacityExportFileName(name, month, year));
    } catch (err) {
      console.error('Auditor capacity Excel export failed', err);
      this.messageService?.add({ severity: 'error', summary: this.excelLabels.ExportButton, detail: this.excelLabels.ExportFailed });
    } finally {
      this.exporting.set(false);
    }
  }

  // ── Excel import (next month only) ─────────────────────────────────────────

  readonly importing = signal(false);

  /** Add, or Edit of next month's record — never View, never an older month. */
  readonly canImport = computed(() =>
    !this.readOnly() && this.rows().length > 0 &&
    this.selectedMonth() === this.allowedMonth && this.selectedYear() === this.allowedYear,
  );

  /**
   * Excel → raw array → validated array → table. Any problem blocks the whole
   * import (table untouched) and every reason is listed in one toast. Days not
   * in the file keep their current values. Nothing is saved until Save Capacity.
   */
  async onImportFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // so the same file can be picked again after fixing it
    const month = this.selectedMonth();
    const year = this.selectedYear();
    if (!file || this.importing() || !this.canImport() || month === null || year === null) return;

    this.importing.set(true);
    try {
      const read = await readCapacityWorkbook(file);
      const result = read.errors.length ? { rows: [], errors: read.errors } : validateCapacityImport(read.rows, month, year);

      if (result.errors.length) {
        this.messageService?.add({
          severity: 'error',
          sticky: true,
          styleClass: 'capacity-import-toast', // multi-line detail (listing page scss)
          summary: this.excelLabels.importBlockedSummary(result.errors.length),
          detail: result.errors.map((e) => `• ${e.message}`).join('\n'),
        });
        return;
      }

      // Insert from the validated array; untouched days stay as they are.
      const byDate = new Map(result.rows.map((r) => [r.date, r]));
      this.rows.update((rows) => rows.map((r) => byDate.get(r.date) ?? r));
      this.messageService?.add({
        severity: 'success',
        summary: this.excelLabels.ImportSuccessSummary,
        detail: this.excelLabels.importSuccessDetail(result.rows.length, capacityPeriodLong(month, year)),
      });
    } catch (err) {
      console.error('Auditor capacity Excel import failed', err);
      this.messageService?.add({ severity: 'error', summary: this.excelLabels.ImportButton, detail: this.excelLabels.BadFile });
    } finally {
      this.importing.set(false);
    }
  }
}
