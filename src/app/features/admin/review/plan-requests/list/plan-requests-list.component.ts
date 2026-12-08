import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { FilterModalComponent, FilterOption } from '@/app/shared/components/filter-modal/filter-modal.component';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { AuditPlanFormComponent } from '@/app/features/audits/audit-plan/audit-plan/manage/audit-plan.component';
import { AuditPlanListStore } from '@/app/features/audits/audit-plan/audit-plan/services/audit-plan-list.store';
import type {
  AuditPlanReviewDrawerData,
  AuditPlanReviewResult,
} from '@/app/features/audits/audit-plan/audit-plan/models/audit-plan-data.model';
import {
  AuditPlanApprovalActions,
  AuditPlanFormModes,
  AuditPlanStatuses,
  type AuditPlanStatus,
} from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan.constants';
import {
  AUDIT_PLAN_STATUS_CHIP_CLASS,
  AUDIT_PLAN_STATUS_CHIP_CLASS_DEFAULT,
  AUDIT_PLAN_STATUS_LABELS,
} from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan-labels.constants';
import { AUDIT_PLAN_REVIEW_TOAST_MESSAGES } from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan-messages.constants';
import { derivePlanRequests } from '../services/plan-request.service';
import type { PlanRequest, PlanRequestStatus } from '../models/plan-request.model';
import {
  PLAN_REQUEST_DEFAULT_SORT_COLUMN,
  PLAN_REQUEST_DRAWER,
  PLAN_REQUEST_EMPTY_VALUE,
  PLAN_REQUEST_PAGE_SIZE,
  PLAN_REQUEST_ROWS_PER_PAGE_OPTIONS,
  PlanRequestSortColumns,
  PlanRequestSortDirections,
  PlanRequestStatuses,
  PlanRequestViewModes,
  type PlanRequestSortColumn,
  type PlanRequestSortDirection,
  type PlanRequestViewMode,
} from '../constants/plan-requests.constants';
import {
  PLAN_REQUEST_FILTER_LABELS,
  PLAN_REQUEST_ORG_LABELS,
  PLAN_REQUEST_SORT_ICONS,
  PLAN_REQUEST_STATUS_ICONS,
  PLAN_REQUEST_STATUS_LABELS,
} from '../constants/plan-requests-labels.constants';

const toOptions = (values: Iterable<string>): FilterOption[] =>
  [...new Set(values)].filter(Boolean).sort((a, b) => a.localeCompare(b)).map(v => ({ label: v, value: v }));

@Component({
  selector: 'app-plan-requests-list',
  standalone: true,
  imports: [CommonModule, FormsModule, InputTextModule, TooltipModule, FilterModalComponent, PaginationBarComponent, DrawIconComponent],
  templateUrl: './plan-requests-list.component.html',
  // Same queue layout as Scope Requests: page header, summary cards,
  // filter bar, list/grid views and pagination.
  styleUrls: [
    '../../scope-request/list/scope-request-list.component.scss',
    './plan-requests-list.component.scss',
  ],
})
export class PlanRequestsListComponent {
  private readonly drawer    = inject(RightDrawerService);
  private readonly toast     = inject(ToastService);
  private readonly planStore = inject(AuditPlanListStore);

  readonly ViewModes   = PlanRequestViewModes;
  readonly SortColumns = PlanRequestSortColumns;
  readonly EMPTY_VALUE = PLAN_REQUEST_EMPTY_VALUE;
  readonly filterLabels = PLAN_REQUEST_FILTER_LABELS;
  readonly divisionLevelLabel = PLAN_REQUEST_ORG_LABELS.DivisionLevel;
  readonly rowsPerPageOptions = PLAN_REQUEST_ROWS_PER_PAGE_OPTIONS;

  pageSize = PLAN_REQUEST_PAGE_SIZE;

  /**
   * Plans awaiting review, live from the shared store. Approved / rejected
   * plans leave the queue as soon as the review drawer closes.
   */
  readonly requests = computed<PlanRequest[]>(() =>
    derivePlanRequests(this.planStore.plans()).filter(r => r.status === PlanRequestStatuses.PendingReview));

  // ── Filter state ────────────────────────────────────────────────────────
  readonly searchQuery          = signal('');
  readonly selectedPlanStatuses = signal<string[]>([]);
  readonly selectedYears       = signal<string[]>([]);
  readonly selectedCompanies    = signal<string[]>([]);
  readonly selectedDivisions    = signal<string[]>([]);
  readonly selectedSubDivisions = signal<string[]>([]);
  readonly selectedCreatedBy    = signal<string[]>([]);

  readonly viewMode    = signal<PlanRequestViewMode>(PlanRequestViewModes.Grid);
  readonly sortColumn  = signal<PlanRequestSortColumn>(PLAN_REQUEST_DEFAULT_SORT_COLUMN);
  readonly sortDir     = signal<PlanRequestSortDirection>(PlanRequestSortDirections.Asc);
  readonly currentPage = signal(1);

  // ── Filter options ──────────────────────────────────────────────────────
  readonly planStatusOptions: FilterOption[] = Object.values(AuditPlanStatuses)
    .map(value => ({ label: AUDIT_PLAN_STATUS_LABELS[value] ?? value, value }));

  readonly yearOptions = computed<FilterOption[]>(() =>
    [...new Set(this.requests().map(r => r.year))].sort((a, b) => b - a).map(y => ({ label: String(y), value: String(y) })));

  readonly companyOptions = computed(() => toOptions(this.requests().map(r => r.company)));

  /** Divisions under the checked companies (all when none are checked). */
  readonly divisionOptions = computed(() => {
    const companies = this.selectedCompanies();
    return toOptions(this.requests()
      .filter(r => !companies.length || companies.includes(r.company))
      .map(r => r.division));
  });

  /** Sub-divisions under the checked companies / divisions. */
  readonly subDivisionOptions = computed(() => {
    const companies = this.selectedCompanies();
    const divisions = this.selectedDivisions();
    return toOptions(this.requests()
      .filter(r => (!companies.length || companies.includes(r.company)) && (!divisions.length || divisions.includes(r.division)))
      .flatMap(r => r.subDivisions));
  });

  readonly createdByOptions = computed(() =>
    toOptions(this.requests().map(r => r.createdBy).filter(v => v !== PLAN_REQUEST_EMPTY_VALUE)));

  // ── Filtered / sorted / paged list ──────────────────────────────────────
  readonly filtered = computed(() => {
    const q            = this.searchQuery().trim().toLowerCase();
    const planStatuses = this.selectedPlanStatuses();
    const years       = this.selectedYears();
    const companies    = this.selectedCompanies();
    const divisions    = this.selectedDivisions();
    const subDivisions = this.selectedSubDivisions();
    const createdBy    = this.selectedCreatedBy();

    const list = this.requests().filter(r => {
      if (q && ![r.id, r.name, r.company, r.division, r.createdBy, ...r.subDivisions].some(v => v.toLowerCase().includes(q))) return false;
      if (planStatuses.length && !planStatuses.includes(r.planStatus))                return false;
      if (years.length        && !years.includes(String(r.year)))                     return false;
      if (companies.length    && !companies.includes(r.company))                      return false;
      if (divisions.length    && !divisions.includes(r.division))                     return false;
      if (subDivisions.length && !r.subDivisions.some(d => subDivisions.includes(d))) return false;
      if (createdBy.length    && !createdBy.includes(r.createdBy))                    return false;
      return true;
    });

    const col  = this.sortColumn();
    const sign = this.sortDir() === PlanRequestSortDirections.Asc ? 1 : -1;
    return [...list].sort((a, b) => sign * this.compare(a, b, col));
  });

  readonly paginated = computed(() => {
    const page = this.currentPage();
    return this.filtered().slice((page - 1) * this.pageSize, page * this.pageSize);
  });

  readonly hasFilters = computed(() =>
    !!this.searchQuery().trim()
    || [this.selectedPlanStatuses, this.selectedYears, this.selectedCompanies,
        this.selectedDivisions, this.selectedSubDivisions, this.selectedCreatedBy].some(s => s().length > 0));

  private compare(a: PlanRequest, b: PlanRequest, col: PlanRequestSortColumn): number {
    switch (col) {
      case PlanRequestSortColumns.Year:      return a.year - b.year;
      case PlanRequestSortColumns.StartDate: return (a.startDate?.getTime() ?? 0) - (b.startDate?.getTime() ?? 0);
      default:                               return String(a[col]).localeCompare(String(b[col]));
    }
  }

  // ── Filter handlers (each resets to page 1) ─────────────────────────────
  private setFilter(target: { set(v: string[]): void }, v: string[]): void {
    target.set(v ?? []);
    this.currentPage.set(1);
  }

  onSearch(q: string)          { this.searchQuery.set(q); this.currentPage.set(1); }
  onPlanStatuses(v: string[])  { this.setFilter(this.selectedPlanStatuses, v); }
  onYears(v: string[])         { this.setFilter(this.selectedYears, v); }
  onCompanies(v: string[])     { this.setFilter(this.selectedCompanies, v); }
  onDivisions(v: string[])     { this.setFilter(this.selectedDivisions, v); }
  onSubDivisions(v: string[])  { this.setFilter(this.selectedSubDivisions, v); }
  onCreatedBy(v: string[])     { this.setFilter(this.selectedCreatedBy, v); }

  clearFilters(): void {
    this.searchQuery.set('');
    [this.selectedPlanStatuses, this.selectedYears, this.selectedCompanies,
     this.selectedDivisions, this.selectedSubDivisions, this.selectedCreatedBy].forEach(s => s.set([]));
    this.currentPage.set(1);
  }

  setViewMode(mode: PlanRequestViewMode): void { this.viewMode.set(mode); this.currentPage.set(1); }

  onSort(col: PlanRequestSortColumn): void {
    if (this.sortColumn() === col) {
      this.sortDir.set(this.sortDir() === PlanRequestSortDirections.Asc ? PlanRequestSortDirections.Desc : PlanRequestSortDirections.Asc);
    } else {
      this.sortColumn.set(col);
      this.sortDir.set(PlanRequestSortDirections.Asc);
    }
  }

  sortIconFor(col: PlanRequestSortColumn): string {
    if (this.sortColumn() !== col) return PLAN_REQUEST_SORT_ICONS.Unsorted;
    return this.sortDir() === PlanRequestSortDirections.Asc ? PLAN_REQUEST_SORT_ICONS.Asc : PLAN_REQUEST_SORT_ICONS.Desc;
  }

  onPageChange(page: number): void { this.currentPage.set(page + 1); }

  onRowsChange(rows: number): void {
    this.pageSize = rows;
    this.currentPage.set(1);
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  /**
   * Same Add/Edit Audit Plan form, in review mode (like Risk Requests):
   * editable details + Reviewer Notes, Approve / Reject.
   */
  async onReview(r: PlanRequest): Promise<void> {
    const ref = this.drawer.open<AuditPlanReviewResult | null, AuditPlanReviewDrawerData>(AuditPlanFormComponent, {
      width: PLAN_REQUEST_DRAWER.Width,
      data: { mode: AuditPlanFormModes.Review, existing: this.planStore.toHeader(r.plan) },
    });
    const result = await ref.afterClosed;
    if (!result) return;

    this.planStore.review(r.id, result.action, result.notes, result.header);
    if (result.action === AuditPlanApprovalActions.Approve) {
      this.toast.success(AUDIT_PLAN_REVIEW_TOAST_MESSAGES.Approved, AUDIT_PLAN_REVIEW_TOAST_MESSAGES.ApprovedTitle);
    } else {
      this.toast.error(AUDIT_PLAN_REVIEW_TOAST_MESSAGES.Rejected, AUDIT_PLAN_REVIEW_TOAST_MESSAGES.RejectedTitle);
    }
  }

  // ── Display helpers ─────────────────────────────────────────────────────
  statusLabel(s: PlanRequestStatus): string { return PLAN_REQUEST_STATUS_LABELS[s] ?? s; }
  statusIcon(s: PlanRequestStatus): string { return PLAN_REQUEST_STATUS_ICONS[s]; }
  planStatusLabel(s: AuditPlanStatus): string { return AUDIT_PLAN_STATUS_LABELS[s] ?? s; }
  planStatusClass(s: AuditPlanStatus): string { return AUDIT_PLAN_STATUS_CHIP_CLASS[s] ?? AUDIT_PLAN_STATUS_CHIP_CLASS_DEFAULT; }

  /** "Finance, IT +2" style sub-division summary, or the division-level label. */
  subDivisionSummary(r: PlanRequest): string {
    if (r.isDivisionLevel || !r.subDivisions.length) return this.divisionLevelLabel;
    const shown = r.subDivisions.slice(0, 2).join(', ');
    const extra = r.subDivisions.length - 2;
    return extra > 0 ? `${shown} +${extra}` : shown;
  }
}
