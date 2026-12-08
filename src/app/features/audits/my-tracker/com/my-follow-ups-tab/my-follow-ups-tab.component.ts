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
  FollowupDetailComponent,
  FollowupDetailDrawerData,
} from '@/app/features/audits/follow-up/profile/follow-up-profile.component';
import {
  FINDING_DRAWER_WIDTH,
  FINDING_SEVERITY_RANK,
  FindingSeverity,
  PlanStatus,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import {
  FINDING_SEVERITY_LABELS,
  FINDING_SEVERITY_OPTIONS,
} from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';

import {
  TRACKER_DRAWER_WIDTH,
  TRACKER_LABELS,
  TRACKER_PAGE_SIZE,
  TRACKER_PAGE_SIZE_OPTIONS,
  TRACKER_PLAN_STATUS_LABELS,
  TRACKER_PLAN_STATUS_OPTIONS,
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
import type { MyFollowUp } from '../../models/my-tracker.model';
import { MyTrackerService } from '../../services/my-tracker.service';
import { toFindingProfileData } from '../../utils/tracker-drawers';
import {
  countForView,
  countTrackerRows,
  distinctOptions,
  inDateRange,
  matchesTrackerView,
} from '../../utils/tracker-flags';

type SortColumn = 'id' | 'title' | 'severity' | 'status' | 'endDate';
type SortDir = 'asc' | 'desc';

/** "Follow-ups" tab of My Tracker — follow-ups the logged-in user is responsible for. */
@Component({
  selector: 'app-my-follow-ups-tab',
  standalone: true,
  imports: [
    DatePipe, NgClass, FormsModule,
    InputTextModule, MultiSelectModule, DatePickerModule, PopoverModule, TooltipModule,
    DrawIconComponent, PaginationBarComponent,
  ],
  templateUrl: './my-follow-ups-tab.component.html',
  styleUrl: './my-follow-ups-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyFollowUpsTabComponent {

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
  readonly statusOptions   = TRACKER_PLAN_STATUS_OPTIONS;
  readonly pageSizeOptions = TRACKER_PAGE_SIZE_OPTIONS;
  readonly entityLabel     = TRACKER_LABELS.FollowUpsEntity;
  readonly applyLabel      = trackerApplyFiltersLabel;

  readonly rows    = signal<MyFollowUp[]>([]);
  readonly loading = signal(true);

  /* ---------------- Filters ---------------- */

  readonly search       = signal('');
  readonly severities   = signal<FindingSeverity[]>([]);
  readonly statuses     = signal<PlanStatus[]>([]);
  readonly subDivisions = signal<string[]>([]);
  readonly dateRange    = signal<(Date | null)[] | null>(null);

  readonly subDivisionOptions = computed(() => distinctOptions(this.rows().map(p => p.department)));

  readonly activeFilterChips = computed<TrackerFilterChip[]>(() => {
    const counts: [TrackerFilterKey, number][] = [
      [TrackerFilterKeys.Severities,   this.severities().length],
      [TrackerFilterKeys.Statuses,     this.statuses().length],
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

  readonly sortColumn  = signal<SortColumn>('endDate');
  readonly sortDir     = signal<SortDir>('asc');
  readonly pageSize    = signal(TRACKER_PAGE_SIZE);
  readonly currentPage = signal(1);

  readonly counts = computed(() => countTrackerRows(this.rows()));

  readonly filtered = computed(() => {
    const view = this.view();
    const q = this.search().trim().toLowerCase();
    const sevs = this.severities();
    const stats = this.statuses();
    const subs = this.subDivisions();
    const range = this.dateRange();

    const list = this.rows().filter(p =>
      matchesTrackerView(p, view) &&
      (!q || p.id.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
          || (p.findingId ?? '').toLowerCase().includes(q)
          || (p.department ?? '').toLowerCase().includes(q)) &&
      (!sevs.length  || sevs.includes(p.severity)) &&
      (!stats.length || stats.includes(p.status)) &&
      (!subs.length  || subs.includes(p.department ?? '')) &&
      inDateRange(p.endDate, range));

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
    this.service.getMyFollowUps()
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

  onSearch(q: string): void                       { this.search.set(q);             this.resetPage(); }
  onSeverities(v: FindingSeverity[] | null): void { this.severities.set(v ?? []);   this.resetPage(); }
  onStatuses(v: PlanStatus[] | null): void        { this.statuses.set(v ?? []);     this.resetPage(); }
  onSubDivisions(v: string[] | null): void        { this.subDivisions.set(v ?? []); this.resetPage(); }
  onDateRange(r: (Date | null)[] | null): void    { this.dateRange.set(r);          this.resetPage(); }

  removeFilter(key: TrackerFilterKey): void {
    switch (key) {
      case TrackerFilterKeys.Severities:   this.severities.set([]); break;
      case TrackerFilterKeys.Statuses:     this.statuses.set([]); break;
      case TrackerFilterKeys.SubDivisions: this.subDivisions.set([]); break;
      case TrackerFilterKeys.DateRange:    this.dateRange.set(null); break;
    }
    this.resetPage();
  }

  clearFilters(): void {
    this.search.set('');
    this.severities.set([]);
    this.statuses.set([]);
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

  openFollowUp(p: MyFollowUp): void {
    this.drawer.open<FollowupDetailComponent, FollowupDetailDrawerData>(
      FollowupDetailComponent,
      { width: TRACKER_DRAWER_WIDTH, data: { plan: p } },
    );
  }

  /** Opens the finding this follow-up remediates. */
  openLinkedFinding(p: MyFollowUp): void {
    const finding = p.findingId ? this.service.getFindingById(p.findingId) : undefined;
    if (!finding) return;
    this.drawer.open<FindingsProfileComponent, FindingProfileData>(
      FindingsProfileComponent,
      { width: FINDING_DRAWER_WIDTH.Profile, data: toFindingProfileData(finding) },
    );
  }

  /* ---------------- Display helpers ---------------- */

  countFor(v: TrackerView): number      { return countForView(this.counts(), v); }
  severityLabel(p: MyFollowUp): string  { return FINDING_SEVERITY_LABELS[p.severity] ?? p.severity; }
  statusLabel(p: MyFollowUp): string    { return TRACKER_PLAN_STATUS_LABELS[p.status] ?? p.status; }
  dueHint(p: MyFollowUp): string        { return trackerDueHint(p.daysToDue, p.isClosed); }

  private resetPage(): void { this.currentPage.set(1); }

  private sortValue(p: MyFollowUp, col: SortColumn): string | number {
    switch (col) {
      case 'id':       return p.id;
      case 'title':    return p.title.toLowerCase();
      case 'severity': return FINDING_SEVERITY_RANK[p.severity];
      case 'status':   return p.status;
      case 'endDate':  return p.endDate.getTime();
    }
  }
}
