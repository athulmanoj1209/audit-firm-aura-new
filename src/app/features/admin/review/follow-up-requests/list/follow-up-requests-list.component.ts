import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { FilterModalComponent, FilterOption } from '@/app/shared/components/filter-modal/filter-modal.component';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import {
  FindingSeverities,
  type FindingSeverity,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { FINDING_SEVERITY_LABELS } from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';
import {
  AddFollowupComponent,
  type AddFollowupDrawerData,
  type AddFollowupResult,
} from '@/app/features/audits/follow-up/manage/follow-up.component';

import { applyApprovedFollowupRequest, buildFollowupRequests } from '../services/follow-up-request.service';
import type { FollowupRequest } from '../models/follow-up-request.model';
import {
  FOLLOWUP_REQUEST_DEFAULT_SORT_COLUMN,
  FOLLOWUP_REQUEST_DEFAULT_SORT_DIR,
  FOLLOWUP_REQUEST_DRAWER_WIDTH,
  FOLLOWUP_REQUEST_PAGE_SIZE,
  FOLLOWUP_REQUEST_ROWS_PER_PAGE_OPTIONS,
  FOLLOWUP_REQUEST_STATUS_LABELS,
  FOLLOWUP_REQUEST_TYPE_LABELS,
  FOLLOWUP_REVIEW_RESULT_STATUS,
  FOLLOWUP_REVIEW_TOAST,
  FollowupRequestSortDirections,
  FollowupRequestStatuses,
  FollowupRequestViewModes,
  FollowupReviewActions,
  type FollowupRequestSortColumn,
  type FollowupRequestSortDirection,
  type FollowupRequestStatus,
  type FollowupRequestType,
  type FollowupRequestViewMode,
} from '../constants/follow-up-requests.constants';
import { FOLLOWUP_REQUEST_SORT_ICONS, FOLLOWUP_REQUEST_TYPE_ICONS } from '../constants/follow-up-requests-labels.constants';

/** Severity order for sorting (most severe first when descending). */
const SEVERITY_RANK: Record<FindingSeverity, number> = {
  [FindingSeverities.Low]: 1,
  [FindingSeverities.Medium]: 2,
  [FindingSeverities.High]: 3,
  [FindingSeverities.Critical]: 4,
};

const toOptions = (values: Iterable<string>): FilterOption[] =>
  [...new Set(values)].filter(Boolean).sort((a, b) => a.localeCompare(b)).map(v => ({ label: v, value: v }));

@Component({
  selector: 'app-follow-up-requests-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, InputTextModule, TooltipModule,
    FilterModalComponent, PaginationBarComponent, DrawIconComponent,
  ],
  templateUrl: './follow-up-requests-list.component.html',
  // Same queue layout as Library / Closure Requests: page header, summary
  // cards, filter bar, list/grid views and pagination.
  styleUrls: [
    '../../library-request/list/library-request-list.component.scss',
    './follow-up-requests-list.component.scss',
  ],
})
export class FollowupRequestsListComponent {
  private readonly drawer = inject(RightDrawerService);
  private readonly toast  = inject(ToastService);

  readonly ViewModes = FollowupRequestViewModes;
  readonly rowsPerPageOptions = FOLLOWUP_REQUEST_ROWS_PER_PAGE_OPTIONS;

  pageSize = FOLLOWUP_REQUEST_PAGE_SIZE;

  readonly requests = signal<FollowupRequest[]>(buildFollowupRequests());

  /**
   * Requests shown on this page: only those awaiting review. Approved and
   * rejected requests leave the queue as soon as the drawer closes.
   * Everything below reads from this, not `requests`.
   */
  readonly queue = computed(() =>
    this.requests().filter(r => r.status === FollowupRequestStatuses.PendingReview));

  // ── Filter state ────────────────────────────────────────────────────────
  readonly searchQuery          = signal('');
  readonly selectedSeverities   = signal<string[]>([]);
  readonly selectedCompanies    = signal<string[]>([]);
  readonly selectedDivisions    = signal<string[]>([]);
  readonly selectedSubDivisions = signal<string[]>([]);
  readonly selectedRequesters   = signal<string[]>([]);

  readonly viewMode    = signal<FollowupRequestViewMode>(FollowupRequestViewModes.Grid);
  readonly sortColumn  = signal<FollowupRequestSortColumn>(FOLLOWUP_REQUEST_DEFAULT_SORT_COLUMN);
  readonly sortDir     = signal<FollowupRequestSortDirection>(FOLLOWUP_REQUEST_DEFAULT_SORT_DIR);
  readonly currentPage = signal(1);

  // ── Filter options ──────────────────────────────────────────────────────
  readonly severityOptions: FilterOption[] = Object.values(FindingSeverities)
    .map(value => ({ label: FINDING_SEVERITY_LABELS[value] ?? value, value }));

  readonly companyOptions = computed(() => toOptions(this.queue().map(r => r.company)));

  /** Divisions under the checked companies (all when none are checked). */
  readonly divisionOptions = computed(() => {
    const companies = this.selectedCompanies();
    return toOptions(this.queue()
      .filter(r => !companies.length || companies.includes(r.company))
      .map(r => r.division));
  });

  /** Sub-divisions under the checked companies / divisions. */
  readonly subDivisionOptions = computed(() => {
    const companies = this.selectedCompanies();
    const divisions = this.selectedDivisions();
    return toOptions(this.queue()
      .filter(r => (!companies.length || companies.includes(r.company)) && (!divisions.length || divisions.includes(r.division)))
      .map(r => r.subDivision));
  });

  readonly requesterOptions = computed(() => toOptions(this.queue().map(r => r.submittedBy)));

  // ── Summary ─────────────────────────────────────────────────────────────
  readonly stats = computed(() => {
    const pending = this.queue();
    const bySeverity = (s: FindingSeverity) => pending.filter(r => r.severity === s).length;
    return {
      total:    pending.length,
      critical: bySeverity(FindingSeverities.Critical),
      high:     bySeverity(FindingSeverities.High),
      medium:   bySeverity(FindingSeverities.Medium),
      low:      bySeverity(FindingSeverities.Low),
    };
  });

  // ── Filtered / sorted / paged list ──────────────────────────────────────
  readonly filtered = computed(() => {
    const q            = this.searchQuery().trim().toLowerCase();
    const severities   = this.selectedSeverities();
    const companies    = this.selectedCompanies();
    const divisions    = this.selectedDivisions();
    const subDivisions = this.selectedSubDivisions();
    const requesters   = this.selectedRequesters();

    const list = this.queue().filter(r => {
      if (q && ![r.id, r.planId ?? '', r.title, r.findingId, r.submittedBy, r.owner?.fullName ?? '']
        .some(v => v.toLowerCase().includes(q))) return false;
      if (severities.length   && !severities.includes(r.severity))      return false;
      if (companies.length    && !companies.includes(r.company))        return false;
      if (divisions.length    && !divisions.includes(r.division))       return false;
      if (subDivisions.length && !subDivisions.includes(r.subDivision)) return false;
      if (requesters.length   && !requesters.includes(r.submittedBy))   return false;
      return true;
    });

    const col  = this.sortColumn();
    const sign = this.sortDir() === FollowupRequestSortDirections.Asc ? 1 : -1;
    return [...list].sort((a, b) => sign * this.compare(a, b, col));
  });

  readonly paginated = computed(() => {
    const page = this.currentPage();
    return this.filtered().slice((page - 1) * this.pageSize, page * this.pageSize);
  });

  readonly hasFilters = computed(() =>
    !!this.searchQuery().trim()
    || [this.selectedSeverities, this.selectedCompanies,
        this.selectedDivisions, this.selectedSubDivisions, this.selectedRequesters].some(s => s().length > 0));

  private compare(a: FollowupRequest, b: FollowupRequest, col: FollowupRequestSortColumn): number {
    switch (col) {
      case 'submittedAt': return a.submittedAt.getTime() - b.submittedAt.getTime();
      case 'endDate':     return a.endDate.getTime() - b.endDate.getTime();
      case 'severity':    return SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      default:            return String(a[col]).localeCompare(String(b[col]));
    }
  }

  // ── Filter handlers (each resets to page 1) ─────────────────────────────
  private setFilter(target: { set(v: string[]): void }, v: string[]): void {
    target.set(v);
    this.currentPage.set(1);
  }

  onSearch(q: string)          { this.searchQuery.set(q); this.currentPage.set(1); }
  onSeverities(v: string[])    { this.setFilter(this.selectedSeverities, v); }
  onCompanies(v: string[])     { this.setFilter(this.selectedCompanies, v); }
  onDivisions(v: string[])     { this.setFilter(this.selectedDivisions, v); }
  onSubDivisions(v: string[])  { this.setFilter(this.selectedSubDivisions, v); }
  onRequesters(v: string[])    { this.setFilter(this.selectedRequesters, v); }

  clearFilters(): void {
    this.searchQuery.set('');
    [this.selectedSeverities, this.selectedCompanies,
     this.selectedDivisions, this.selectedSubDivisions, this.selectedRequesters].forEach(s => s.set([]));
    this.currentPage.set(1);
  }

  setViewMode(mode: FollowupRequestViewMode): void { this.viewMode.set(mode); this.currentPage.set(1); }

  onSort(col: FollowupRequestSortColumn): void {
    if (this.sortColumn() === col) {
      this.sortDir.set(this.sortDir() === FollowupRequestSortDirections.Asc ? FollowupRequestSortDirections.Desc : FollowupRequestSortDirections.Asc);
    } else {
      this.sortColumn.set(col);
      this.sortDir.set(FollowupRequestSortDirections.Asc);
    }
  }

  sortIconFor(col: FollowupRequestSortColumn): string {
    if (this.sortColumn() !== col) return FOLLOWUP_REQUEST_SORT_ICONS.Unsorted;
    return this.sortDir() === FollowupRequestSortDirections.Asc ? FOLLOWUP_REQUEST_SORT_ICONS.Asc : FOLLOWUP_REQUEST_SORT_ICONS.Desc;
  }

  onPageChange(page: number): void { this.currentPage.set(page + 1); }

  onRowsChange(rows: number): void {
    this.pageSize = rows;
    this.currentPage.set(1);
  }

  // ── Review ──────────────────────────────────────────────────────────────
  /**
   * Opens the request in the Follow-up drawer, in review mode. Approving saves
   * the reviewer's edits and applies the follow-up to the register; rejecting
   * keeps the request as submitted.
   */
  async openReview(request: FollowupRequest): Promise<void> {
    const ref = this.drawer.open<AddFollowupResult, AddFollowupDrawerData>(AddFollowupComponent, {
      width: FOLLOWUP_REQUEST_DRAWER_WIDTH,
      data: {
        mode: 'review',
        review: {
          submittedBy: request.submittedBy,
          submittedAt: request.submittedAt,
        },
        findingOption: { label: `${request.findingId} · ${request.findingTitle}`, value: request.findingId },
        existing: {
          id:          request.planId,
          title:       request.title,
          description: request.description,
          finding:     request.findingId,
          severity:    request.severity,
          startDate:   request.startDate,
          endDate:     request.endDate,
          ownerId:     request.owner?.id,
        },
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review) return;

    const approved = res.review.action === FollowupReviewActions.Approve;
    const status = FOLLOWUP_REVIEW_RESULT_STATUS[res.review.action];
    const f = res.form;
    const updated: FollowupRequest = {
      ...request,
      ...(approved ? {
        title:       f.title,
        description: f.description ?? '',
        severity:    (f.severity as FindingSeverity) || request.severity,
        startDate:   f.startDate ?? request.startDate,
        endDate:     f.endDate ?? request.endDate,
        owner:       f.owner ?? request.owner,
      } : {}),
      status,
      review: res.review,
    };
    // TODO: replace with the approve / reject API call for follow-up requests.
    this.requests.update(list => list.map(r => (r.id === request.id ? updated : r)));
    const planId = approved ? applyApprovedFollowupRequest(updated) : undefined;

    const detail = FOLLOWUP_REVIEW_TOAST.detail(planId ?? request.id, updated.title, FOLLOWUP_REQUEST_STATUS_LABELS[status]);
    if (approved) this.toast.success(detail, FOLLOWUP_REVIEW_TOAST.ApprovedTitle);
    else          this.toast.warning(detail, FOLLOWUP_REVIEW_TOAST.RejectedTitle);
  }

  // ── Display helpers ─────────────────────────────────────────────────────
  statusLabel(s: FollowupRequestStatus): string { return FOLLOWUP_REQUEST_STATUS_LABELS[s] ?? s; }
  typeLabel(t: FollowupRequestType): string { return FOLLOWUP_REQUEST_TYPE_LABELS[t] ?? t; }
  typeIcon(t: FollowupRequestType): string { return FOLLOWUP_REQUEST_TYPE_ICONS[t]; }
  severityLabel(s: FindingSeverity): string { return FINDING_SEVERITY_LABELS[s] ?? s; }
}
