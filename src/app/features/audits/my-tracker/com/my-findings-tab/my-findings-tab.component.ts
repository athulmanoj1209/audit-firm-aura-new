import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal, untracked } from '@angular/core';
import { DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { DatePickerModule } from 'primeng/datepicker';
import { PopoverModule } from 'primeng/popover';
import { TooltipModule } from 'primeng/tooltip';

import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import {
  FindingsProfileComponent,
  FindingProfileData,
} from '@/app/features/audits/audit-execution/findings/profile/findings-profile.component';
import {
  FINDING_DRAWER_WIDTH,
  FINDING_SEVERITY_RANK,
  FindingSeverity,
  FindingStatus,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import {
  FINDING_SEVERITY_LABELS,
  FINDING_SEVERITY_OPTIONS,
  FINDING_STATUS_LABELS,
  FINDING_STATUS_OPTIONS,
} from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';

import {
  TRACKER_LABELS,
  TRACKER_PAGE_SIZE,
  TRACKER_PAGE_SIZE_OPTIONS,
  TRACKER_VIEW_OPTIONS,
  TrackerFilterChip,
  TrackerFilterKey,
  TrackerFilterKeys,
  TrackerLayout,
  TrackerLayouts,
  TrackerView,
  trackerApplyFiltersLabel,
  trackerDueHint,
  trackerFilterChipLabel,
} from '../../constants/my-tracker.constants';
import type { MyFinding } from '../../models/my-tracker.model';
import { MyTrackerService } from '../../services/my-tracker.service';
import { toFindingProfileData } from '../../utils/tracker-drawers';
import {
  countForView,
  countTrackerRows,
  distinctOptions,
  inDateRange,
  matchesTrackerView,
} from '../../utils/tracker-flags';

type SortColumn = 'id' | 'title' | 'severity' | 'status' | 'dueDate';
type SortDir = 'asc' | 'desc';

/** "Findings" tab of My Tracker — findings owned by the logged-in user. */
@Component({
  selector: 'app-my-findings-tab',
  standalone: true,
  imports: [
    DatePipe, NgClass, FormsModule,
    InputTextModule, MultiSelectModule, DatePickerModule, PopoverModule, TooltipModule,
    DrawIconComponent, PaginationBarComponent,
  ],
  templateUrl: './my-findings-tab.component.html',
  styleUrl: './my-findings-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyFindingsTabComponent {

  private readonly service = inject(MyTrackerService);
  private readonly drawer  = inject(RightDrawerService);

  /** Quick filter, owned by the parent (kept in the URL). */
  readonly view       = input.required<TrackerView>();
  readonly viewChange = output<TrackerView>();
  /** List or grid, owned by the parent's header toggle. */
  readonly layout     = input<TrackerLayout>(TrackerLayouts.Grid);

  readonly Layouts         = TrackerLayouts;
  readonly viewOptions     = TRACKER_VIEW_OPTIONS;
  readonly severityOptions = FINDING_SEVERITY_OPTIONS;
  readonly statusOptions   = FINDING_STATUS_OPTIONS;
  readonly pageSizeOptions = TRACKER_PAGE_SIZE_OPTIONS;
  readonly entityLabel     = TRACKER_LABELS.FindingsEntity;
  readonly applyLabel      = trackerApplyFiltersLabel;

  readonly rows    = signal<MyFinding[]>([]);
  readonly loading = signal(true);

  /* ---------------- Filters ---------------- */

  readonly search       = signal('');
  readonly severities   = signal<FindingSeverity[]>([]);
  readonly statuses     = signal<FindingStatus[]>([]);
  readonly companies    = signal<string[]>([]);
  readonly divisions    = signal<string[]>([]);
  readonly subDivisions = signal<string[]>([]);
  readonly dateRange    = signal<(Date | null)[] | null>(null);

  readonly companyOptions = computed(() => distinctOptions(this.rows().map(f => f.company)));

  readonly divisionOptions = computed(() => {
    const cos = this.companies();
    return distinctOptions(this.rows()
      .filter(f => !cos.length || cos.includes(f.company ?? ''))
      .map(f => f.division));
  });

  readonly subDivisionOptions = computed(() => {
    const cos = this.companies();
    const divs = this.divisions();
    return distinctOptions(this.rows()
      .filter(f => !cos.length || cos.includes(f.company ?? ''))
      .filter(f => !divs.length || divs.includes(f.division ?? ''))
      .map(f => f.subDivision));
  });

  readonly activeFilterChips = computed<TrackerFilterChip[]>(() => {
    const counts: [TrackerFilterKey, number][] = [
      [TrackerFilterKeys.Severities,   this.severities().length],
      [TrackerFilterKeys.Statuses,     this.statuses().length],
      [TrackerFilterKeys.Companies,    this.companies().length],
      [TrackerFilterKeys.Divisions,    this.divisions().length],
      [TrackerFilterKeys.SubDivisions, this.subDivisions().length],
      [TrackerFilterKeys.DateRange,    this.dateRange()?.[0] ? 1 : 0],
    ];
    return counts
      .filter(([, n]) => n > 0)
      .map(([key, n]) => ({ key, label: trackerFilterChipLabel(key, n) }));
  });

  readonly activeFilterCount = computed(() => this.activeFilterChips().length);
  readonly hasFilters = computed(() => this.activeFilterCount() > 0 || !!this.search().trim());

  /* ---------------- Sort / paging ---------------- */

  readonly sortColumn  = signal<SortColumn>('dueDate');
  readonly sortDir     = signal<SortDir>('asc');
  readonly pageSize    = signal(TRACKER_PAGE_SIZE);
  readonly currentPage = signal(1);

  readonly counts = computed(() => countTrackerRows(this.rows()));

  readonly filtered = computed(() => {
    const view = this.view();
    const q = this.search().trim().toLowerCase();
    const sevs = this.severities();
    const stats = this.statuses();
    const cos = this.companies();
    const divs = this.divisions();
    const subs = this.subDivisions();
    const range = this.dateRange();

    const list = this.rows().filter(f =>
      matchesTrackerView(f, view) &&
      (!q || f.id.toLowerCase().includes(q) || f.title.toLowerCase().includes(q)
          || (f.subDivision ?? '').toLowerCase().includes(q)) &&
      (!sevs.length  || sevs.includes(f.severity)) &&
      (!stats.length || stats.includes(f.status)) &&
      (!cos.length   || cos.includes(f.company ?? '')) &&
      (!divs.length  || divs.includes(f.division ?? '')) &&
      (!subs.length  || subs.includes(f.subDivision ?? '')) &&
      inDateRange(f.dueDate, range));

    const col = this.sortColumn();
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const av = this.sortValue(a, col);
      const bv = this.sortValue(b, col);
      return av < bv ? -dir : av > bv ? dir : 0;
    });
  });

  readonly paged = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  constructor() {
    this.service.getMyFindings()
      .pipe(takeUntilDestroyed())
      .subscribe(rows => {
        this.rows.set(rows);
        this.loading.set(false);
      });

    // Back to page 1 whenever the parent switches the view.
    effect(() => {
      this.view();
      untracked(() => this.currentPage.set(1));
    });
  }

  /* ---------------- Handlers ---------------- */

  setView(v: TrackerView): void { if (v !== this.view()) this.viewChange.emit(v); }

  onSearch(q: string): void                          { this.search.set(q);              this.resetPage(); }
  onSeverities(v: FindingSeverity[] | null): void    { this.severities.set(v ?? []);    this.resetPage(); }
  onStatuses(v: FindingStatus[] | null): void        { this.statuses.set(v ?? []);      this.resetPage(); }
  onSubDivisions(v: string[] | null): void           { this.subDivisions.set(v ?? []);  this.resetPage(); }
  onDateRange(r: (Date | null)[] | null): void       { this.dateRange.set(r);           this.resetPage(); }

  /** Company narrows the division / sub-division lists, so those reset. */
  onCompanies(v: string[] | null): void {
    this.companies.set(v ?? []);
    this.divisions.set([]);
    this.subDivisions.set([]);
    this.resetPage();
  }

  onDivisions(v: string[] | null): void {
    this.divisions.set(v ?? []);
    this.subDivisions.set([]);
    this.resetPage();
  }

  removeFilter(key: TrackerFilterKey): void {
    switch (key) {
      case TrackerFilterKeys.Severities:   this.severities.set([]); break;
      case TrackerFilterKeys.Statuses:     this.statuses.set([]); break;
      case TrackerFilterKeys.Companies:    this.onCompanies([]); return;
      case TrackerFilterKeys.Divisions:    this.onDivisions([]); return;
      case TrackerFilterKeys.SubDivisions: this.subDivisions.set([]); break;
      case TrackerFilterKeys.DateRange:    this.dateRange.set(null); break;
    }
    this.resetPage();
  }

  clearFilters(): void {
    this.search.set('');
    this.severities.set([]);
    this.statuses.set([]);
    this.companies.set([]);
    this.divisions.set([]);
    this.subDivisions.set([]);
    this.dateRange.set(null);
    this.resetPage();
  }

  onPageChange(page: number): void     { this.currentPage.set(page + 1); }
  onPageSizeChange(size: number): void { this.pageSize.set(size); this.resetPage(); }

  onSort(col: SortColumn): void {
    if (this.sortColumn() === col) {
      this.sortDir.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(col);
      this.sortDir.set('asc');
    }
  }

  sortIcon(col: SortColumn): string {
    if (this.sortColumn() !== col) return '';
    return this.sortDir() === 'asc' ? 'pi-arrow-up' : 'pi-arrow-down';
  }

  openFinding(f: MyFinding): void {
    this.drawer.open<FindingsProfileComponent, FindingProfileData>(
      FindingsProfileComponent,
      { width: FINDING_DRAWER_WIDTH.Profile, data: toFindingProfileData(f) },
    );
  }

  /* ---------------- Display helpers ---------------- */

  countFor(v: TrackerView): number     { return countForView(this.counts(), v); }
  severityLabel(f: MyFinding): string  { return FINDING_SEVERITY_LABELS[f.severity] ?? f.severity; }
  statusLabel(f: MyFinding): string    { return FINDING_STATUS_LABELS[f.status] ?? f.status; }
  dueHint(f: MyFinding): string        { return trackerDueHint(f.daysToDue, f.isClosed); }

  private resetPage(): void { this.currentPage.set(1); }

  private sortValue(f: MyFinding, col: SortColumn): string | number {
    switch (col) {
      case 'id':       return f.id;
      case 'title':    return f.title.toLowerCase();
      case 'severity': return FINDING_SEVERITY_RANK[f.severity];
      case 'status':   return f.status;
      case 'dueDate':  return f.dueDate.getTime();
    }
  }
}
