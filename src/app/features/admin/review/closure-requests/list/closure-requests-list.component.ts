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
  FINDING_DRAWER_WIDTH,
  FindingSeverities,
  type FindingSeverity,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { FINDING_SEVERITY_LABELS } from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';
import { FINDING_CLOSURE_TYPE_LABELS } from '@/app/features/audits/audit-execution/findings/constants/finding-closure.constants';
import {
  FOLLOWUP_CLOSURE_DRAWER_WIDTH,
  FOLLOWUP_CLOSURE_OUTCOME_LABELS,
} from '@/app/features/audits/follow-up/constants/follow-up-closure.constants';
import { MOCK_FINDINGS, MOCK_PLANS } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import {
  FindingClosureComponent,
  type FindingClosureDrawerData,
  type FindingClosureResult,
} from '@/app/features/audits/audit-execution/findings/com/finding-closure/finding-closure.component';
import {
  FollowupClosureComponent,
  type FollowupClosureDrawerData,
  type FollowupClosureResult,
} from '@/app/features/audits/follow-up/com/closure/follow-up-closure.component';
import {
  ScopeClosureComponent,
  type ScopeClosureCandidate,
  type ScopeClosureDrawerData,
  type ScopeClosureResult,
} from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure.component';
import {
  buildScopeClosureCandidate,
  listScopeClosureSources,
  scopeClosureSourceById,
  seededJobsByScope,
} from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure-candidates';
import {
  CLOSABLE_SCOPE_STATUSES,
  SCOPE_CLOSURE_DRAWER_WIDTH,
  SCOPE_CLOSURE_TYPE_LABELS,
} from '@/app/features/audits/audit-plan/scope/constants/scope-closure.constants';
import { SCOPE_DRAWER, ScopeLevels } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import { SCOPE_LEVEL_LABELS } from '@/app/features/audits/audit-plan/scope/constants/scope-labels.constants';
import {
  AuditPlanClosureComponent,
  type AuditPlanClosureDrawerData,
  type AuditPlanClosureResult,
} from '@/app/features/audits/audit-plan/audit-plan/com/audit-plan-closure/audit-plan-closure.component';
import {
  AUDIT_PLAN_CLOSURE_DRAWER_WIDTH,
  AUDIT_PLAN_CLOSURE_TYPE_LABELS,
} from '@/app/features/audits/audit-plan/audit-plan/constants/audit-plan-closure.constants';
import { AuditPlanClosureService } from '@/app/features/audits/audit-plan/audit-plan/services/audit-plan-closure.service';
import { AuditPlanListStore } from '@/app/features/audits/audit-plan/audit-plan/services/audit-plan-list.store';
import {
  CloseRiskComponent,
  type CloseRiskDrawerData,
  type CloseRiskResult,
} from '@/app/features/audits/audit-plan/risk/com/close-risk/close-risk.component';
import { RISK_DRAWER } from '@/app/features/audits/audit-plan/risk/constants/risk.constants';
import { RISK_CLOSURE_REASON_LABELS } from '@/app/features/audits/audit-plan/risk/constants/risk-labels.constants';
import { risksStore } from '@/app/features/audits/audit-plan/risk/risk-shared-data';
import type {
  ClosureReview,
  ClosureReviewContext,
  ClosureReviewOutcome,
} from '@/app/shared/components/closure-review/models/closure-review.model';

import { applyApprovedClosure, buildClosureRequests } from '../services/closure-request.service';
import type { ClosureRequest } from '../models/closure-request.model';
import {
  CLOSURE_REQUEST_DEFAULT_SORT_COLUMN,
  CLOSURE_REQUEST_DEFAULT_SORT_DIR,
  CLOSURE_REQUEST_FILTER_TYPE_LABELS,
  CLOSURE_REQUEST_TYPE_FILTER_LABEL,
  CLOSURE_REQUEST_PAGE_SIZE,
  CLOSURE_REQUEST_ROWS_PER_PAGE_OPTIONS,
  CLOSURE_REQUEST_STATUS_LABELS,
  CLOSURE_REQUEST_TYPE_LABELS,
  CLOSURE_REVIEW_RESULT_STATUS,
  CLOSURE_REVIEW_TOAST,
  ClosureRequestFilterTypes,
  ClosureRequestSortDirections,
  ClosureRequestStatuses,
  ClosureRequestTypes,
  ClosureRequestViewModes,
  ClosureReviewActions,
  type ClosureRequestFilterType,
  type ClosureRequestSortColumn,
  type ClosureRequestSortDirection,
  type ClosureRequestStatus,
  type ClosureRequestType,
  type ClosureRequestViewMode,
} from '../constants/closure-requests.constants';
import { CLOSURE_REQUEST_SORT_ICONS, CLOSURE_REQUEST_TYPE_ICONS } from '../constants/closure-requests-labels.constants';

/** Severity order for sorting (most severe first when descending). */
const SEVERITY_RANK: Record<FindingSeverity, number> = {
  [FindingSeverities.Low]: 1,
  [FindingSeverities.Medium]: 2,
  [FindingSeverities.High]: 3,
  [FindingSeverities.Critical]: 4,
};

/** A closure drawer's review result: the decision plus the (possibly edited) closure. */
interface ReviewedClosure {
  outcome: ClosureReviewOutcome;
  /** Request fields as the reviewer left them; applied only on approval. */
  edits: Pick<ClosureRequest, 'remarks'> & Partial<Pick<ClosureRequest, 'finding' | 'followup' | 'scope' | 'auditPlan' | 'risk'>>;
}

const toOptions = (values: Iterable<string>): FilterOption[] =>
  [...new Set(values)].filter(Boolean).sort((a, b) => a.localeCompare(b)).map(v => ({ label: v, value: v }));

@Component({
  selector: 'app-closure-requests-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, InputTextModule, TooltipModule,
    FilterModalComponent, PaginationBarComponent, DrawIconComponent,
  ],
  templateUrl: './closure-requests-list.component.html',
  // Same queue layout as Library Requests: page header, summary cards,
  // filter bar, list/grid views and pagination.
  styleUrls: [
    '../../library-request/list/library-request-list.component.scss',
    './closure-requests-list.component.scss',
  ],
})
export class ClosureRequestsListComponent {
  private readonly drawer = inject(RightDrawerService);
  private readonly toast  = inject(ToastService);
  private readonly auditPlanStore   = inject(AuditPlanListStore);
  private readonly auditPlanClosure = inject(AuditPlanClosureService);

  readonly ViewModes = ClosureRequestViewModes;
  readonly rowsPerPageOptions = CLOSURE_REQUEST_ROWS_PER_PAGE_OPTIONS;

  pageSize = CLOSURE_REQUEST_PAGE_SIZE;

  readonly requests = signal<ClosureRequest[]>(
    buildClosureRequests(undefined, undefined, this.auditPlanStore.plans()));

  /**
   * Requests shown on this page: only those awaiting review. Approved and
   * rejected requests leave the queue (including ones decided here, as soon
   * as the drawer closes). Everything below reads from this, not `requests`.
   */
  readonly queue = computed(() =>
    this.requests().filter(r => r.status === ClosureRequestStatuses.PendingReview));

  // ── Filter state ────────────────────────────────────────────────────────
  readonly searchQuery          = signal('');
  readonly selectedTypes        = signal<string[]>([]);
  readonly selectedSeverities   = signal<string[]>([]);
  readonly selectedCompanies    = signal<string[]>([]);
  readonly selectedDivisions    = signal<string[]>([]);
  readonly selectedSubDivisions = signal<string[]>([]);
  readonly selectedRequesters   = signal<string[]>([]);

  readonly viewMode    = signal<ClosureRequestViewMode>(ClosureRequestViewModes.Grid);
  readonly sortColumn  = signal<ClosureRequestSortColumn>(CLOSURE_REQUEST_DEFAULT_SORT_COLUMN);
  readonly sortDir     = signal<ClosureRequestSortDirection>(CLOSURE_REQUEST_DEFAULT_SORT_DIR);
  readonly currentPage = signal(1);

  // ── Filter options ──────────────────────────────────────────────────────
  readonly typeFilterLabel = CLOSURE_REQUEST_TYPE_FILTER_LABEL;
  readonly typeOptions: FilterOption[] = Object.values(ClosureRequestFilterTypes)
    .map(value => ({ label: CLOSURE_REQUEST_FILTER_TYPE_LABELS[value], value }));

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
    return {
      total:     pending.length,
      findings:  pending.filter(r => r.type === ClosureRequestTypes.Finding).length,
      followups: pending.filter(r => r.type === ClosureRequestTypes.Followup).length,
      scopes:    pending.filter(r => r.type === ClosureRequestTypes.Scope && !this.isSubScope(r)).length,
      subScopes: pending.filter(r => r.type === ClosureRequestTypes.Scope && this.isSubScope(r)).length,
      auditPlans: pending.filter(r => r.type === ClosureRequestTypes.AuditPlan).length,
      risks:     pending.filter(r => r.type === ClosureRequestTypes.Risk).length,
    };
  });

  // ── Filtered / sorted / paged list ──────────────────────────────────────
  readonly filtered = computed(() => {
    const q            = this.searchQuery().trim().toLowerCase();
    const types        = this.selectedTypes();
    const severities   = this.selectedSeverities();
    const companies    = this.selectedCompanies();
    const divisions    = this.selectedDivisions();
    const subDivisions = this.selectedSubDivisions();
    const requesters   = this.selectedRequesters();

    const list = this.queue().filter(r => {
      if (q && ![r.id, r.subjectId, r.subjectTitle, r.findingId, r.submittedBy].some(v => String(v ?? '').toLowerCase().includes(q))) return false;
      if (types.length        && !types.includes(this.filterType(r)))   return false;
      if (severities.length   && !severities.includes(r.severity))      return false;
      if (companies.length    && !companies.includes(r.company))        return false;
      if (divisions.length    && !divisions.includes(r.division))       return false;
      if (subDivisions.length && !subDivisions.includes(r.subDivision)) return false;
      if (requesters.length   && !requesters.includes(r.submittedBy))   return false;
      return true;
    });

    const col  = this.sortColumn();
    const sign = this.sortDir() === ClosureRequestSortDirections.Asc ? 1 : -1;
    return [...list].sort((a, b) => sign * this.compare(a, b, col));
  });

  readonly paginated = computed(() => {
    const page = this.currentPage();
    return this.filtered().slice((page - 1) * this.pageSize, page * this.pageSize);
  });

  readonly hasFilters = computed(() =>
    !!this.searchQuery().trim()
    || [this.selectedTypes, this.selectedSeverities, this.selectedCompanies,
        this.selectedDivisions, this.selectedSubDivisions, this.selectedRequesters].some(s => s().length > 0));

  private compare(a: ClosureRequest, b: ClosureRequest, col: ClosureRequestSortColumn): number {
    switch (col) {
      case 'submittedAt': return a.submittedAt.getTime() - b.submittedAt.getTime();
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
  onTypes(v: string[])         { this.setFilter(this.selectedTypes, v); }
  onSeverities(v: string[])    { this.setFilter(this.selectedSeverities, v); }
  onCompanies(v: string[])     { this.setFilter(this.selectedCompanies, v); }
  onDivisions(v: string[])     { this.setFilter(this.selectedDivisions, v); }
  onSubDivisions(v: string[])  { this.setFilter(this.selectedSubDivisions, v); }
  onRequesters(v: string[])    { this.setFilter(this.selectedRequesters, v); }

  clearFilters(): void {
    this.searchQuery.set('');
    [this.selectedTypes, this.selectedSeverities, this.selectedCompanies,
     this.selectedDivisions, this.selectedSubDivisions, this.selectedRequesters].forEach(s => s.set([]));
    this.currentPage.set(1);
  }

  setViewMode(mode: ClosureRequestViewMode): void { this.viewMode.set(mode); this.currentPage.set(1); }

  onSort(col: ClosureRequestSortColumn): void {
    if (this.sortColumn() === col) {
      this.sortDir.set(this.sortDir() === ClosureRequestSortDirections.Asc ? ClosureRequestSortDirections.Desc : ClosureRequestSortDirections.Asc);
    } else {
      this.sortColumn.set(col);
      this.sortDir.set(ClosureRequestSortDirections.Asc);
    }
  }

  sortIconFor(col: ClosureRequestSortColumn): string {
    if (this.sortColumn() !== col) return CLOSURE_REQUEST_SORT_ICONS.Unsorted;
    return this.sortDir() === ClosureRequestSortDirections.Asc ? CLOSURE_REQUEST_SORT_ICONS.Asc : CLOSURE_REQUEST_SORT_ICONS.Desc;
  }

  onPageChange(page: number): void { this.currentPage.set(page + 1); }

  onRowsChange(rows: number): void {
    this.pageSize = rows;
    this.currentPage.set(1);
  }

  // ── Review ──────────────────────────────────────────────────────────────
  /**
   * Opens the request in the closure drawer it came from (Finding, Follow-up,
   * Scope, Audit Plan or Risk), in review mode. Approving saves the reviewer's
   * edits; rejecting keeps the request as submitted.
   */
  async openReview(request: ClosureRequest): Promise<void> {
    const context: ClosureReviewContext = {
      requestId:   request.id,
      status:      request.status,
      submittedBy: request.submittedBy,
      submittedAt: request.submittedAt,
      evidence:    request.evidence,
      review:      request.review,
    };
    const result = request.type === ClosureRequestTypes.Finding ? await this.reviewFindingClosure(request, context)
      : request.type === ClosureRequestTypes.Scope ? await this.reviewScopeClosure(request, context)
      : request.type === ClosureRequestTypes.AuditPlan ? await this.reviewAuditPlanClosure(request, context)
      : request.type === ClosureRequestTypes.Risk ? await this.reviewRiskClosure(request, context)
      : await this.reviewFollowupClosure(request, context);
    if (!result) return;

    const { outcome, edits } = result;
    const approved = outcome.action === ClosureReviewActions.Approve;
    const status = CLOSURE_REVIEW_RESULT_STATUS[outcome.action];
    const review: ClosureReview = {
      action:        outcome.action,
      comments:      outcome.comments,
      reviewedBy:    outcome.reviewedBy,
      reviewedAt:    outcome.reviewedAt,
      changedFields: outcome.changedFields,
    };
    const updated: ClosureRequest = {
      ...request,
      ...(approved ? {
        ...edits,
        evidence: [...outcome.keptEvidence, ...outcome.addedEvidence.map(f => ({ name: f.name, size: f.size }))],
      } : {}),
      status,
      review,
    };
    // TODO: replace with the approve / reject API call for closure requests.
    this.requests.update(list => list.map(r => (r.id === request.id ? updated : r)));
    if (approved) this.applyApproved(updated);

    const detail = CLOSURE_REVIEW_TOAST.detail(request.id, request.subjectId, CLOSURE_REQUEST_STATUS_LABELS[status]);
    if (approved) this.toast.success(detail, CLOSURE_REVIEW_TOAST.ApprovedTitle);
    else          this.toast.warning(detail, CLOSURE_REVIEW_TOAST.RejectedTitle);
  }

  private async reviewFindingClosure(r: ClosureRequest, review: ClosureReviewContext): Promise<ReviewedClosure | null> {
    const ref = this.drawer.open<FindingClosureResult, FindingClosureDrawerData>(FindingClosureComponent, {
      width: FINDING_DRAWER_WIDTH.Closure,
      data: {
        findings: MOCK_FINDINGS,
        selectedId: r.subjectId,
        review,
        prefill: r.finding ? { ...r.finding, remarks: r.remarks } : undefined,
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review) return null;
    return {
      outcome: res.review,
      edits: {
        remarks: res.remarks,
        finding: {
          closureType:        res.closureType,
          verificationMethod: res.verificationMethod,
          verifiedOn:         res.verifiedOn,
          riskAcceptedById:   res.riskAcceptedById,
          riskReviewDate:     res.riskReviewDate,
          supersededById:     res.supersededById,
        },
      },
    };
  }

  private async reviewFollowupClosure(r: ClosureRequest, review: ClosureReviewContext): Promise<ReviewedClosure | null> {
    const ref = this.drawer.open<FollowupClosureResult, FollowupClosureDrawerData>(FollowupClosureComponent, {
      width: FOLLOWUP_CLOSURE_DRAWER_WIDTH,
      data: {
        plans: MOCK_PLANS,
        findings: MOCK_FINDINGS,
        selectedPlanId: r.subjectId,
        review,
        prefill: r.followup ? { ...r.followup, remarks: r.remarks } : undefined,
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review || !r.followup) return null;
    return {
      outcome: res.review,
      edits: {
        remarks: res.remarks,
        followup: {
          ...r.followup,
          outcome:            res.outcome,
          newStatus:          res.newStatus,
          actualEndDate:      res.actualEndDate,
          effectiveness:      res.effectiveness,
          carriedForwardToId: res.carriedForwardToId,
          supersededById:     res.supersededById,
          cancellationReason: res.cancellationReason,
        },
      },
    };
  }

  private async reviewScopeClosure(r: ClosureRequest, review: ClosureReviewContext): Promise<ReviewedClosure | null> {
    const source = scopeClosureSourceById(r.subjectId);
    const candidate = source && buildScopeClosureCandidate(source);
    if (!candidate || !r.scope) return null;
    const ref = this.drawer.open<ScopeClosureResult, ScopeClosureDrawerData>(ScopeClosureComponent, {
      width: SCOPE_CLOSURE_DRAWER_WIDTH,
      styleClass: SCOPE_DRAWER.StyleClass,
      data: {
        // The scope under review, plus the other scopes it can be superseded by.
        scopes: this.scopeCandidatesFor(candidate),
        selectedId: r.subjectId,
        review,
        prefill: { ...r.scope, remarks: r.remarks },
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review) return null;
    return {
      outcome: res.review,
      edits: {
        remarks: res.remarks,
        scope: {
          closureType:      res.closureType,
          completedOn:      res.completedOn,
          conclusion:       res.conclusion,
          limitations:      res.limitations,
          approvedById:     res.approvedById,
          approvedBy:       res.approvedBy,
          supersededById:   res.supersededById,
          supersededByName: res.supersededByName,
          coverageNote:     res.coverageNote,
        },
      },
    };
  }

  private async reviewAuditPlanClosure(r: ClosureRequest, review: ClosureReviewContext): Promise<ReviewedClosure | null> {
    const plans = this.auditPlanClosure.reviewCandidates(r.subjectId);
    if (!plans || !r.auditPlan) return null;
    const ref = this.drawer.open<AuditPlanClosureResult, AuditPlanClosureDrawerData>(AuditPlanClosureComponent, {
      width: AUDIT_PLAN_CLOSURE_DRAWER_WIDTH,
      styleClass: SCOPE_DRAWER.StyleClass,
      data: {
        // The plan under review, plus the other plans it can be superseded by.
        plans,
        selectedId: r.subjectId,
        review,
        prefill: { ...r.auditPlan, remarks: r.remarks },
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review) return null;
    return {
      outcome: res.review,
      edits: {
        remarks: res.remarks,
        auditPlan: {
          closureType:      res.closureType,
          completedOn:      res.completedOn,
          conclusion:       res.conclusion,
          limitations:      res.limitations,
          approvedById:     res.approvedById,
          approvedBy:       res.approvedBy,
          supersededById:   res.supersededById,
          supersededByName: res.supersededByName,
          coverageNote:     res.coverageNote,
        },
      },
    };
  }

  private async reviewRiskClosure(r: ClosureRequest, review: ClosureReviewContext): Promise<ReviewedClosure | null> {
    if (!r.risk) return null;
    const ref = this.drawer.open<CloseRiskResult, CloseRiskDrawerData>(CloseRiskComponent, {
      width: RISK_DRAWER.CloseWidth,
      data: {
        risks: risksStore(),
        selectedId: r.subjectId,
        review,
        prefill: { ...r.risk, remarks: r.remarks },
      },
    });
    const res = await ref.afterClosed;
    if (!res?.review) return null;
    const c = res.closure;
    return {
      outcome: res.review,
      edits: c ? {
        remarks: c.remarks,
        risk: {
          reason:               c.reason,
          closureDate:          c.closureDate,
          closedBy:             c.closedBy,
          impact:               c.assessmentAfter.impact,
          likelihood:           c.assessmentAfter.likelihood,
          controlEffectiveness: c.assessmentAfter.controlEffectiveness,
        },
      } : { remarks: r.remarks },
    };
  }

  /**
   * Applies an approved closure to its source record. Audit plans live in the
   * shared plan store, so they go through the Close Audit Plan service.
   */
  private applyApproved(request: ClosureRequest): void {
    const p = request.auditPlan;
    if (!p) {
      applyApprovedClosure(request);
      return;
    }
    this.auditPlanClosure.closePlan(request.subjectId, {
      closureType:      p.closureType,
      remarks:          request.remarks,
      closedAt:         (request.review?.reviewedAt ?? new Date()).toISOString(),
      closedBy:         request.submittedBy,
      completedOn:      p.completedOn?.toISOString(),
      conclusion:       p.conclusion,
      limitations:      p.limitations,
      approvedById:     p.approvedById,
      approvedBy:       p.approvedBy,
      supersededById:   p.supersededById,
      supersededByName: p.supersededByName,
      coverageNote:     p.coverageNote,
      evidence:         request.evidence.map(f => ({ name: f.name, size: f.size })),
    });
  }

  /**
   * Drawer candidates for a scope review: the scope itself plus the other
   * scopes in its Company → Division (the "Superseded By" options).
   */
  private scopeCandidatesFor(target: ScopeClosureCandidate): ScopeClosureCandidate[] {
    const seededJobs = seededJobsByScope();
    const others = listScopeClosureSources()
      .filter(s => s.id !== target.id
        && s.org.companyName === target.company && s.org.divisionName === target.division
        && !!s.status && CLOSABLE_SCOPE_STATUSES.includes(s.status))
      .map(s => buildScopeClosureCandidate(s, seededJobs))
      .filter((c): c is ScopeClosureCandidate => !!c);
    return [target, ...others];
  }

  // ── Display helpers ─────────────────────────────────────────────────────
  statusLabel(s: ClosureRequestStatus): string { return CLOSURE_REQUEST_STATUS_LABELS[s] ?? s; }
  typeLabel(t: ClosureRequestType): string { return CLOSURE_REQUEST_TYPE_LABELS[t] ?? t; }

  /** Badge label for a request: "Sub Scope" for sub-scope closures, else the type label. */
  requestTypeLabel(r: ClosureRequest): string {
    return this.isSubScope(r) ? SCOPE_LEVEL_LABELS[ScopeLevels.SubScope] : this.typeLabel(r.type);
  }

  isSubScope(r: ClosureRequest): boolean { return r.scopeLevel === ScopeLevels.SubScope; }

  /** The "Closure Request Type" filter value a request matches (sub-scopes apart from scopes). */
  private filterType(r: ClosureRequest): ClosureRequestFilterType {
    return this.isSubScope(r) ? ClosureRequestFilterTypes.SubScope : r.type;
  }
  typeIcon(t: ClosureRequestType): string { return CLOSURE_REQUEST_TYPE_ICONS[t]; }
  severityLabel(s: FindingSeverity): string { return FINDING_SEVERITY_LABELS[s] ?? s; }

  /** Closure type (finding / scope / audit plan), reason (risk) or outcome (follow-up) the requester picked. */
  outcomeLabel(r: ClosureRequest): string {
    if (r.risk) return RISK_CLOSURE_REASON_LABELS[r.risk.reason];
    if (r.finding) return FINDING_CLOSURE_TYPE_LABELS[r.finding.closureType];
    if (r.scope) return SCOPE_CLOSURE_TYPE_LABELS[r.scope.closureType];
    if (r.auditPlan) return AUDIT_PLAN_CLOSURE_TYPE_LABELS[r.auditPlan.closureType];
    return r.followup ? FOLLOWUP_CLOSURE_OUTCOME_LABELS[r.followup.outcome] : '';
  }
}
