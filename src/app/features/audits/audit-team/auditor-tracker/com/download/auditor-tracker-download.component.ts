import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import * as XLSX from 'xlsx';
import type { DashboardTagSeverity } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard-labels.constants';
import type { TrackerRecord } from '../../models/auditor-tracker.model';
import {
  AUDITOR_TRACKER_EMPTY_VALUE,
  AUDITOR_TRACKER_EXPORT_FILE_PREFIX,
  AUDITOR_TRACKER_PAGE_SIZE,
  AUDITOR_TRACKER_PAGE_SIZE_OPTIONS,
  AuditorTrackerDatasets,
  AuditorTrackerExportFormats,
  TRACKER_RECORD_TYPE_ICONS,
  TRACKER_RECORD_TYPE_ORDER,
  type AuditorTrackerDataset,
  type AuditorTrackerExportFormat,
  type TrackerRecordType,
} from '../../constants/auditor-tracker.constants';
import {
  TRACKER_DATASET_LABELS,
  TRACKER_DATE_BASIS_LABELS,
  TRACKER_EXPORT_COLUMNS,
  TRACKER_EXPORT_FORMAT_LABELS,
  TRACKER_RECORD_TYPE_LABELS,
  TRACKER_RECORD_TYPE_PLURAL_LABELS,
  TRACKER_STATE_LABELS,
} from '../../constants/auditor-tracker-labels.constants';
import {
  byDateDesc,
  countByType,
  formatTrackerDate,
  matchesDateRange,
  recordStatusSeverity,
} from '../../utils/tracker-record.utils';

const SHEET_ITEMS = 'Work Items';
const SHEET_CRITERIA = 'Criteria';
const COLUMN_WIDTHS = [16, 14, 48, 40, 24, 18, 18, 12, 10, 12, 16];

/** yyyy-mm-dd in local time — sortable and unambiguous in Excel and CSV. */
function isoDay(d: Date | null): string {
  if (!d) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * Download tab — builds an Excel / CSV extract of the auditor's work.
 * Pick which records (current / completed / all), item types, statuses
 * and a date range; the preview updates live and the file contains exactly
 * the rows previewed. Excel files carry a second "Criteria" sheet recording
 * the filters used, so an extract can be traced back later.
 */
@Component({
  selector: 'app-auditor-tracker-download',
  standalone: true,
  imports: [FormsModule, DatePickerModule, MultiSelectModule, TableModule, TagModule],
  templateUrl: './auditor-tracker-download.component.html',
  styleUrl: './auditor-tracker-download.component.scss',
})
export class AuditorTrackerDownloadComponent {
  readonly records = input.required<TrackerRecord[]>();
  readonly auditorName = input.required<string>();
  /** Dataset to start on (e.g. "completed" when arriving from the History tab). */
  readonly presetDataset = input<AuditorTrackerDataset>(AuditorTrackerDatasets.All);

  readonly PAGE_SIZE = AUDITOR_TRACKER_PAGE_SIZE;
  readonly PAGE_SIZE_OPTIONS = AUDITOR_TRACKER_PAGE_SIZE_OPTIONS;

  /* ── Form state ─────────────────────────────────────────────────── */

  readonly dataset = linkedSignal(() => this.presetDataset());
  readonly types = signal<TrackerRecordType[]>([...TRACKER_RECORD_TYPE_ORDER]);
  readonly statuses = signal<string[]>([]);
  readonly dateFrom = signal<Date | null>(null);
  readonly dateTo = signal<Date | null>(null);
  readonly format = signal<AuditorTrackerExportFormat>(AuditorTrackerExportFormats.Excel);

  /* ── Options ────────────────────────────────────────────────────── */

  readonly datasetOptions = ([
    AuditorTrackerDatasets.All,
    AuditorTrackerDatasets.Ongoing,
    AuditorTrackerDatasets.Completed,
  ] as const).map(key => ({ key, ...TRACKER_DATASET_LABELS[key] }));
  readonly formatOptions = Object.values(AuditorTrackerExportFormats).map(key => ({ key, label: TRACKER_EXPORT_FORMAT_LABELS[key] }));

  /** Records in the chosen dataset — drives the type counts. */
  private readonly inDataset = computed(() => {
    const ds = this.dataset();
    if (ds === AuditorTrackerDatasets.All) return this.records();
    const wantOpen = ds === AuditorTrackerDatasets.Ongoing;
    return this.records().filter(r => r.isOpen === wantOpen);
  });

  readonly typeOptions = computed(() => {
    const counts = countByType(this.inDataset());
    return TRACKER_RECORD_TYPE_ORDER.map(type => ({
      type, label: TRACKER_RECORD_TYPE_PLURAL_LABELS[type], icon: TRACKER_RECORD_TYPE_ICONS[type], count: counts[type],
    }));
  });

  private readonly inDatasetAndTypes = computed(() => {
    const types = new Set(this.types());
    return this.inDataset().filter(r => types.has(r.type));
  });

  /** Statuses that actually occur for the chosen dataset and types. */
  readonly statusOptions = computed(() =>
    [...new Set(this.inDatasetAndTypes().map(r => r.statusLabel))]
      .sort((a, b) => a.localeCompare(b))
      .map(label => ({ label, value: label })),
  );

  /** Selected statuses that still exist for the current choice — none selected means "any status". */
  private readonly effectiveStatuses = computed(() => {
    const available = new Set(this.statusOptions().map(o => o.value));
    return this.statuses().filter(s => available.has(s));
  });

  /* ── Result ─────────────────────────────────────────────────────── */

  readonly matching = computed(() => {
    const statuses = new Set(this.effectiveStatuses());
    const from = this.dateFrom();
    const to = this.dateTo();
    return this.inDatasetAndTypes()
      .filter(r => (!statuses.size || statuses.has(r.statusLabel)) && matchesDateRange(r, from, to))
      .sort(byDateDesc);
  });

  readonly matchingBreakdown = computed(() => {
    const counts = countByType(this.matching());
    return TRACKER_RECORD_TYPE_ORDER.filter(t => counts[t] > 0).map(t => ({ label: TRACKER_RECORD_TYPE_PLURAL_LABELS[t], count: counts[t] }));
  });

  /** Index of the first preview row shown — jumps back to page 1 whenever the matching rows change. */
  readonly previewFirst = linkedSignal({ source: this.matching, computation: () => 0 });
  readonly allTypesSelected = computed(() => this.types().length === TRACKER_RECORD_TYPE_ORDER.length);
  readonly canDownload = computed(() => this.matching().length > 0);

  /* ── Actions ────────────────────────────────────────────────────── */

  isTypeSelected(type: TrackerRecordType): boolean { return this.types().includes(type); }

  toggleType(type: TrackerRecordType, checked: boolean): void {
    this.types.update(list => checked ? TRACKER_RECORD_TYPE_ORDER.filter(t => t === type || list.includes(t)) : list.filter(t => t !== type));
  }

  /** The multiselect's clear (×) button emits null — store it as "no statuses" so the filters keep working. */
  setStatuses(value: string[] | null): void {
    this.statuses.set(value ?? []);
  }

  toggleAllTypes(): void {
    this.types.set(this.allTypesSelected() ? [] : [...TRACKER_RECORD_TYPE_ORDER]);
  }

  reset(): void {
    this.dataset.set(this.presetDataset());
    this.types.set([...TRACKER_RECORD_TYPE_ORDER]);
    this.statuses.set([]);
    this.dateFrom.set(null);
    this.dateTo.set(null);
    this.format.set(AuditorTrackerExportFormats.Excel);
  }

  download(): void {
    if (!this.canDownload()) return;
    const c = TRACKER_EXPORT_COLUMNS;
    const header = [c.type, c.id, c.title, c.context, c.owner, c.priority, c.status, c.state, c.overdue, c.date, c.dateBasis];
    const body = this.matching().map(r => [
      TRACKER_RECORD_TYPE_LABELS[r.type],
      r.id,
      r.title,
      this.blank(r.context),
      this.blank(r.owner),
      this.blank(r.priorityLabel),
      r.statusLabel,
      r.isOpen ? TRACKER_STATE_LABELS.open : TRACKER_STATE_LABELS.completed,
      r.isOverdue ? TRACKER_STATE_LABELS.yes : TRACKER_STATE_LABELS.no,
      isoDay(r.date),
      TRACKER_DATE_BASIS_LABELS[r.dateBasis],
    ]);

    const items = XLSX.utils.aoa_to_sheet([header, ...body]);
    items['!cols'] = COLUMN_WIDTHS.map(wch => ({ wch }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, items, SHEET_ITEMS);

    const isCsv = this.format() === AuditorTrackerExportFormats.Csv;
    if (!isCsv) {
      const criteria = XLSX.utils.aoa_to_sheet(this.criteriaRows());
      criteria['!cols'] = [{ wch: 18 }, { wch: 60 }];
      XLSX.utils.book_append_sheet(workbook, criteria, SHEET_CRITERIA);
    }

    const fileName = [AUDITOR_TRACKER_EXPORT_FILE_PREFIX, slug(this.auditorName()), this.dataset(), isoDay(new Date())].join('-');
    XLSX.writeFile(workbook, `${fileName}.${this.format()}`, { bookType: isCsv ? 'csv' : 'xlsx' });
  }

  /* ── Template helpers ───────────────────────────────────────────── */

  typeLabel(type: TrackerRecordType): string { return TRACKER_RECORD_TYPE_LABELS[type]; }
  typeIcon(type: TrackerRecordType): string { return TRACKER_RECORD_TYPE_ICONS[type]; }
  statusSeverity(record: TrackerRecord): DashboardTagSeverity { return recordStatusSeverity(record); }
  formatDate(d: Date | null): string { return formatTrackerDate(d); }

  private blank(value: string): string { return value === AUDITOR_TRACKER_EMPTY_VALUE ? '' : value; }

  /** The "Criteria" sheet: what the extract contains and when it was made. */
  private criteriaRows(): string[][] {
    const from = this.dateFrom();
    const to = this.dateTo();
    const any = $localize`:@@audit.auditorTracker.any:Any`;
    const statuses = this.effectiveStatuses();
    return [
      [$localize`:@@audit.auditorTracker.auditor:Auditor`, this.auditorName()],
      [$localize`:@@audit.auditorTracker.records:Records`, TRACKER_DATASET_LABELS[this.dataset()].label],
      [$localize`:@@audit.auditorTracker.itemTypes:Item types`, this.allTypesSelected() ? any : this.types().map(t => TRACKER_RECORD_TYPE_PLURAL_LABELS[t]).join(', ')],
      [$localize`:@@common.status:Status`, statuses.length ? statuses.join(', ') : any],
      [$localize`:@@audit.auditorTracker.dateFrom:Date From`, from ? isoDay(from) : any],
      [$localize`:@@audit.auditorTracker.dateTo:Date To`, to ? isoDay(to) : any],
      [$localize`:@@audit.auditorTracker.rowCount:Rows`, String(this.matching().length)],
      [$localize`:@@audit.auditorTracker.generatedOn:Generated on`, new Date().toLocaleString()],
    ];
  }
}
