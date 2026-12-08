import { Component, computed, input, output, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import type { DashboardTagSeverity } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard-labels.constants';
import type { TrackerRecord } from '../../models/auditor-tracker.model';
import {
  AUDITOR_TRACKER_PAGE_SIZE,
  AUDITOR_TRACKER_PAGE_SIZE_OPTIONS,
  TRACKER_RECORD_TYPE_ICONS,
  TRACKER_RECORD_TYPE_ORDER,
  type TrackerRecordType,
} from '../../constants/auditor-tracker.constants';
import {
  TRACKER_DATE_BASIS_LABELS,
  TRACKER_RECORD_TYPE_LABELS,
  TRACKER_RECORD_TYPE_PLURAL_LABELS,
} from '../../constants/auditor-tracker-labels.constants';
import {
  byDateDesc,
  countByType,
  formatTrackerDate,
  matchesDateRange,
  recordStatusSeverity,
} from '../../utils/tracker-record.utils';

const ALL_TYPES = 'all';
type HistoryTypeFilter = TrackerRecordType | typeof ALL_TYPES;

/**
 * Completed / History tab — everything this auditor has finished:
 * completed or cancelled audits, approved scopes, completed tasks and
 * RFIs, closed findings and recommendations, approved working papers.
 * Filter by type, text and date range; newest first.
 */
@Component({
  selector: 'app-auditor-tracker-history',
  standalone: true,
  imports: [NgClass, FormsModule, TableModule, TagModule, DatePickerModule, InputTextModule, IconFieldModule, InputIconModule],
  templateUrl: './auditor-tracker-history.component.html',
  styleUrl: './auditor-tracker-history.component.scss',
})
export class AuditorTrackerHistoryComponent {
  /** All of the auditor's records (open and closed) — this tab keeps the closed ones. */
  readonly records = input.required<TrackerRecord[]>();
  readonly auditorName = input.required<string>();

  /** Asks the page to open the Download tab pre-set to completed work. */
  readonly downloadRequested = output<void>();

  readonly PAGE_SIZE = AUDITOR_TRACKER_PAGE_SIZE;
  readonly PAGE_SIZE_OPTIONS = AUDITOR_TRACKER_PAGE_SIZE_OPTIONS;
  readonly ALL = ALL_TYPES;

  readonly typeFilter = signal<HistoryTypeFilter>(ALL_TYPES);
  readonly search = signal('');
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);

  readonly completed = computed(() => this.records().filter(r => !r.isOpen).sort(byDateDesc));

  /** Chip counts follow the text/date filters so they always add up to what the table shows under "All". */
  private readonly searchedAndDated = computed(() => {
    const term = this.search().trim().toLowerCase();
    const from = this.dateFrom();
    const to = this.dateTo();
    return this.completed().filter(r =>
      matchesDateRange(r, from, to) &&
      (!term || [r.id, r.title, r.context, r.owner, r.statusLabel].some(v => v.toLowerCase().includes(term))));
  });

  readonly typeChips = computed(() => {
    const counts = countByType(this.searchedAndDated());
    return [
      { key: ALL_TYPES as HistoryTypeFilter, label: $localize`:@@common.all:All`, icon: 'pi pi-history', count: this.searchedAndDated().length },
      ...TRACKER_RECORD_TYPE_ORDER
        .filter(type => counts[type] > 0 || this.typeFilter() === type)
        .map(type => ({ key: type as HistoryTypeFilter, label: TRACKER_RECORD_TYPE_PLURAL_LABELS[type], icon: TRACKER_RECORD_TYPE_ICONS[type], count: counts[type] })),
    ];
  });

  readonly rows = computed(() => {
    const type = this.typeFilter();
    return type === ALL_TYPES ? this.searchedAndDated() : this.searchedAndDated().filter(r => r.type === type);
  });

  readonly hasFilters = computed(() => this.typeFilter() !== ALL_TYPES || !!this.search().trim() || !!this.dateFrom() || !!this.dateTo());

  clearFilters(): void {
    this.typeFilter.set(ALL_TYPES);
    this.search.set('');
    this.dateFrom.set(null);
    this.dateTo.set(null);
  }

  /* ── Template helpers ───────────────────────────────────────────── */

  typeLabel(type: TrackerRecordType): string { return TRACKER_RECORD_TYPE_LABELS[type]; }
  typeIcon(type: TrackerRecordType): string { return TRACKER_RECORD_TYPE_ICONS[type]; }
  dateBasisLabel(record: TrackerRecord): string { return TRACKER_DATE_BASIS_LABELS[record.dateBasis]; }
  statusSeverity(record: TrackerRecord): DashboardTagSeverity { return recordStatusSeverity(record); }
  formatDate(d: Date | null): string { return formatTrackerDate(d); }
}
