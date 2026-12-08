import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { PaginatorModule } from 'primeng/paginator';
import { DonutStatusChartComponent, DonutLegendItem } from '@/app/shared/components/donut-status-chart/donut-status-chart.component';
import {
  AUDITOR_DASHBOARD_QUERY_PARAMS as DASHBOARD_QP,
  AUDITOR_DASHBOARD_ROUTES,
} from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard.constants';
import { PRIORITY_SEVERITY, type DashboardTagSeverity } from '@/app/features/admin/auditor-dashboard/constants/auditor-dashboard-labels.constants';
import { FINDING_SEVERITY_COLORS } from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';
import type { AuditorWorkSnapshot, TrackerQueueRow, TrackerRowState, TrackerWorkItem } from '../../models/auditor-tracker.model';
import {
  AUDITOR_TRACKER_ATTENTION_PAGE_SIZE,
  AUDITOR_TRACKER_DATE_FORMAT,
  AUDITOR_TRACKER_DATE_LOCALE,
  AUDITOR_TRACKER_EMPTY_VALUE,
  AUDITOR_TRACKER_ITEM_TYPE_CONFIG,
  AUDITOR_TRACKER_PAGE_SIZE,
  AUDITOR_TRACKER_PAGE_SIZE_OPTIONS,
  AUDITOR_TRACKER_PROGRESS_THRESHOLDS,
  AUDITOR_TRACKER_QUERY_PARAMS as QP,
  AUDITOR_TRACKER_TASK_AGING_THRESHOLDS,
  AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS,
  AUDITOR_TRACKER_WORKLOAD_PAGE_SIZE,
  AuditorTrackerItemTypes,
  AuditorTrackerRowFilters,
  AuditorTrackerTabs,
  TRACKER_AUDIT_STATUS_SEVERITY,
  TRACKER_DEFAULT_SEVERITY,
  TRACKER_FINDING_STATUS_SEVERITY,
  TRACKER_PRIORITY_SEVERITY,
  TRACKER_RECOMMENDATION_STATUS_SEVERITY,
  TRACKER_RFI_STATUS_SEVERITY,
  AUDITOR_TRACKER_MS_PER_DAY,
  AUDITOR_TRACKER_REVIEW_WAIT_WARNING_DAYS,
  TRACKER_REVIEW_SOURCE_ICONS,
  TRACKER_REVIEW_SOURCE_ROUTES,
  TrackerReviewSources,
  type TrackerReviewSource,
  TRACKER_SCOPE_JOB_STATUS_SEVERITY,
  TRACKER_SCOPE_STATUS_SEVERITY,
  TRACKER_TASK_STATUS_SEVERITY,
  TRACKER_WORKING_PAPER_STATUS_SEVERITY,
  type AuditorTrackerItemType,
  type AuditorTrackerRowFilter,
  type AuditorTrackerTab,
} from '../../constants/auditor-tracker.constants';

interface TrackerKpiCard {
  label: string;
  value: number;
  icon: string;
  cardClass: string;
  hint: string;
  tab: AuditorTrackerTab;
  filter?: AuditorTrackerRowFilter;
}

interface TrackerTabDef {
  id: AuditorTrackerTab;
  label: string;
  icon: string;
  count: number;
}

const TAB_VALUES = Object.values(AuditorTrackerTabs) as string[];
const FILTER_VALUES = Object.values(AuditorTrackerRowFilters) as string[];

/**
 * Current tab of the Auditor Work Tracker — the auditor's OPEN work: KPI
 * cards, then Overview / Audits & Scopes / Tasks / RFIs / Findings /
 * Recommendations / Working Papers / Reviews sub-tabs. Sub-tab and row
 * filter live in the URL (?tab=&filter=) so a view can be shared.
 */
@Component({
  selector: 'app-auditor-tracker-current',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, TableModule, TagModule, PaginatorModule, DonutStatusChartComponent],
  templateUrl: './auditor-tracker-current.component.html',
  styleUrl: './auditor-tracker-current.component.scss',
})
export class AuditorTrackerCurrentComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  /** Open-work snapshot of the selected auditor (built by the page shell). */
  readonly snapshot = input.required<AuditorWorkSnapshot>();

  readonly Tabs = AuditorTrackerTabs;
  readonly Filters = AuditorTrackerRowFilters;
  readonly ItemTypes = AuditorTrackerItemTypes;
  readonly PAGE_SIZE = AUDITOR_TRACKER_PAGE_SIZE;
  readonly PAGE_SIZE_OPTIONS = AUDITOR_TRACKER_PAGE_SIZE_OPTIONS;
  readonly WORKLOAD_ROWS = AUDITOR_TRACKER_WORKLOAD_PAGE_SIZE;
  readonly ATTENTION_ROWS = AUDITOR_TRACKER_ATTENTION_PAGE_SIZE;
  readonly UPCOMING_WINDOW_DAYS = AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS;

  /* ── URL state ──────────────────────────────────────────────────── */

  private readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  readonly activeTab = computed<AuditorTrackerTab>(() => {
    const tab = this.queryParams().get(QP.Tab) ?? '';
    return (TAB_VALUES.includes(tab) ? tab : AuditorTrackerTabs.Overview) as AuditorTrackerTab;
  });

  readonly rowFilter = computed<AuditorTrackerRowFilter>(() => {
    const filter = this.queryParams().get(QP.Filter) ?? '';
    return (FILTER_VALUES.includes(filter) ? filter : AuditorTrackerRowFilters.All) as AuditorTrackerRowFilter;
  });

  /* ── Data ───────────────────────────────────────────────────────── */

  readonly kpiCards = computed<TrackerKpiCard[]>(() => {
    // Every list in the snapshot already holds open items only.
    const s = this.snapshot();
    const overdue = (rows: TrackerRowState[]) => rows.filter(r => r.isOverdue).length;
    const overdueTasks = overdue(s.tasks);
    const overdueRfis = overdue(s.rfis);
    const highFindings = s.findings.filter(f => f.severity === 'critical' || f.severity === 'high').length;
    const overdueRecs = overdue(s.recommendations);
    const overdueScopes = overdue(s.scopes);
    const overdueSubScopes = overdue(s.subScopes);
    const overdueReviews = overdue(s.reviewsPending);
    const underReviewWps = s.workingPapers.filter(w => w.detail.status === 'under_review' || w.detail.status === 'prepared').length;
    return [
      { label: $localize`:@@audit.auditorTracker.activeAudits:Active Audits`, value: s.activeAuditCount, icon: 'pi pi-briefcase', cardClass: '',
        hint: $localize`:@@audit.auditorTracker.notStartedHint:${s.audits.length - s.activeAuditCount}:count: not started / on hold`, tab: AuditorTrackerTabs.AuditsScopes },
      { label: $localize`:@@audit.auditorTracker.assignedScopes:Assigned Scopes`, value: s.scopes.length, icon: 'pi pi-list', cardClass: overdueScopes ? 'stat--warning' : '',
        hint: $localize`:@@audit.auditorTracker.overdueHint:${overdueScopes}:count: overdue`, tab: AuditorTrackerTabs.AuditsScopes },
      { label: $localize`:@@audit.auditorTracker.assignedSubScopes:Assigned Sub-scopes`, value: s.subScopes.length, icon: 'pi pi-sitemap', cardClass: overdueSubScopes ? 'stat--warning' : '',
        hint: $localize`:@@audit.auditorTracker.overdueHint:${overdueSubScopes}:count: overdue`, tab: AuditorTrackerTabs.AuditsScopes },
      { label: $localize`:@@audit.auditorTracker.openTasks:Open Tasks`, value: s.tasks.length, icon: 'pi pi-check-square', cardClass: '',
        hint: $localize`:@@audit.auditorTracker.inProgressHint:${s.tasks.filter(t => t.status === 'in_progress').length}:count: in progress`, tab: AuditorTrackerTabs.Tasks },
      { label: $localize`:@@audit.auditorTracker.overdueTasks:Overdue Tasks`, value: overdueTasks, icon: 'pi pi-exclamation-triangle', cardClass: overdueTasks ? 'stat--danger' : '',
        hint: $localize`:@@audit.auditorTracker.needsFollowUp:Needs follow-up`, tab: AuditorTrackerTabs.Tasks, filter: AuditorTrackerRowFilters.Overdue },
      { label: $localize`:@@audit.auditorTracker.pendingRfis:Pending RFIs`, value: s.rfis.length, icon: 'pi pi-file', cardClass: overdueRfis ? 'stat--warning' : '',
        hint: $localize`:@@audit.auditorTracker.overdueHint:${overdueRfis}:count: overdue`, tab: AuditorTrackerTabs.Rfis },
      { label: $localize`:@@audit.auditorTracker.openFindings:Open Findings`, value: s.findings.length, icon: 'pi pi-exclamation-circle', cardClass: highFindings ? 'stat--danger' : '',
        hint: $localize`:@@audit.auditorTracker.highCriticalHint:${highFindings}:count: high / critical`, tab: AuditorTrackerTabs.Findings },
      { label: $localize`:@@audit.auditorTracker.openRecommendations:Open Recommendations`, value: s.recommendations.length, icon: 'pi pi-lightbulb', cardClass: overdueRecs ? 'stat--orange' : '',
        hint: $localize`:@@audit.auditorTracker.pastTargetHint:${overdueRecs}:count: past target date`, tab: AuditorTrackerTabs.Recommendations },
      { label: $localize`:@@audit.auditorTracker.workingPapersPending:Working Papers Pending`, value: s.workingPapers.length, icon: 'pi pi-file-edit', cardClass: '',
        hint: $localize`:@@audit.auditorTracker.withReviewerHint:${underReviewWps}:count: with reviewer`, tab: AuditorTrackerTabs.WorkingPapers },
      { label: $localize`:@@audit.auditorTracker.reviewsPending:Reviews Pending`, value: s.reviewsPending.length, icon: 'pi pi-inbox', cardClass: overdueReviews ? 'stat--warning' : '',
        hint: $localize`:@@audit.auditorTracker.awaitingTheirReview:Awaiting this auditor's review`, tab: AuditorTrackerTabs.Reviews },
      { label: $localize`:@@audit.auditorTracker.overdueItems:Overdue Items`, value: s.overdueItemCount, icon: 'pi pi-bell', cardClass: s.overdueItemCount ? 'stat--danger' : 'stat--success',
        hint: $localize`:@@audit.auditorTracker.acrossAllWork:Across all work types`, tab: AuditorTrackerTabs.Overview },
    ];
  });

  readonly tabs = computed<TrackerTabDef[]>(() => {
    const s = this.snapshot();
    return [
      { id: AuditorTrackerTabs.Overview, label: $localize`:@@audit.auditorTracker.tabOverview:Overview`, icon: 'pi pi-home', count: s.overdueItemCount },
      { id: AuditorTrackerTabs.AuditsScopes, label: $localize`:@@audit.auditorTracker.tabAuditsScopes:Audits & Scopes`, icon: 'pi pi-briefcase', count: s.scopes.length + s.subScopes.length },
      { id: AuditorTrackerTabs.Tasks, label: $localize`:@@audit.auditorTracker.tabTasks:Tasks`, icon: 'pi pi-check-square', count: s.tasks.length },
      { id: AuditorTrackerTabs.Rfis, label: $localize`:@@audit.auditorTracker.tabRfis:RFIs`, icon: 'pi pi-file', count: s.rfis.length },
      { id: AuditorTrackerTabs.Findings, label: $localize`:@@audit.auditorTracker.tabFindings:Findings`, icon: 'pi pi-exclamation-circle', count: s.findings.length },
      { id: AuditorTrackerTabs.Recommendations, label: $localize`:@@audit.auditorTracker.tabRecommendations:Recommendations`, icon: 'pi pi-lightbulb', count: s.recommendations.length },
      { id: AuditorTrackerTabs.WorkingPapers, label: $localize`:@@audit.auditorTracker.tabWorkingPapers:Working Papers`, icon: 'pi pi-file-edit', count: s.workingPapers.length },
      { id: AuditorTrackerTabs.Reviews, label: $localize`:@@audit.auditorTracker.tabReviews:Reviews Pending`, icon: 'pi pi-inbox', count: s.reviewsPending.length },
    ];
  });

  readonly filterOptions = [
    { key: AuditorTrackerRowFilters.All, label: $localize`:@@common.all:All` },
    { key: AuditorTrackerRowFilters.Overdue, label: $localize`:@@common.overdue:Overdue` },
  ];

  readonly filteredTasks = computed(() => this.applyFilter(this.snapshot().tasks));
  readonly filteredRfis = computed(() => this.applyFilter(this.snapshot().rfis));
  readonly filteredFindings = computed(() => this.applyFilter(this.snapshot().findings));
  readonly filteredRecommendations = computed(() => this.applyFilter(this.snapshot().recommendations));
  readonly filteredWorkingPapers = computed(() => this.applyFilter(this.snapshot().workingPapers));

  /* ── Overview widgets ───────────────────────────────────────────── */

  /** Resets to the first page whenever another auditor is picked. */
  readonly workloadFirst = linkedSignal({ source: this.snapshot, computation: () => 0 });
  readonly pagedWorkload = computed(() => this.snapshot().workloadByJob.slice(this.workloadFirst(), this.workloadFirst() + this.WORKLOAD_ROWS));

  /** "Needs attention" page start — resets to the first page whenever another auditor is picked. */
  readonly attentionFirst = linkedSignal({ source: this.snapshot, computation: () => 0 });
  readonly pagedAttention = computed(() => this.snapshot().attention.slice(this.attentionFirst(), this.attentionFirst() + this.ATTENTION_ROWS));

  readonly taskAgingTotal = computed(() => this.snapshot().taskAging.reduce((total, b) => total + b.taskCount, 0));

  readonly rfiFunnelStages = computed(() => {
    const f = this.snapshot().rfiFunnel;
    return [
      { label: $localize`:@@admin.auditorTeamOverview.rfisRaised:RFIs Raised`, value: f.raised, className: 'rfi-funnel__bar--raised' },
      { label: $localize`:@@admin.auditorTeamOverview.responsesReceived:Responses Received`, value: f.received, className: 'rfi-funnel__bar--received' },
      { label: $localize`:@@admin.auditorTeamOverview.responsesUnderReview:Responses Under Review`, value: f.underReview, className: 'rfi-funnel__bar--review' },
      { label: $localize`:@@admin.auditorTeamOverview.responsesAccepted:Responses Accepted`, value: f.accepted, className: 'rfi-funnel__bar--accepted' },
    ];
  });

  /** Built once per auditor (computed is memoised), so the donut isn't handed a new array every change-detection pass. */
  readonly findingSeverityLegend = computed<DonutLegendItem[]>(() =>
    this.snapshot().findingSeverity.map(item => ({ label: item.label, value: item.count, color: FINDING_SEVERITY_COLORS[item.severity] })),
  );

  private readonly itemTypeLabels: Record<AuditorTrackerItemType, string> = {
    scope: $localize`:@@common.scope:Scope`,
    task: $localize`:@@common.task:Task`,
    rfi: $localize`:@@audit.auditorTracker.rfi:RFI`,
    finding: $localize`:@@audit.auditorTracker.finding:Finding`,
    recommendation: $localize`:@@audit.auditorTracker.recommendation:Recommendation`,
  };

  /* ── Navigation ─────────────────────────────────────────────────── */

  selectTab(tab: AuditorTrackerTab, filter: AuditorTrackerRowFilter | null = null): void {
    this.updateQuery({ [QP.Tab]: tab === AuditorTrackerTabs.Overview ? null : tab, [QP.Filter]: filter });
  }

  setFilter(filter: AuditorTrackerRowFilter): void {
    this.updateQuery({ [QP.Filter]: filter === AuditorTrackerRowFilters.All ? null : filter });
  }

  onKpiClick(card: TrackerKpiCard): void {
    this.selectTab(card.tab, card.filter ?? null);
  }

  openWorkItem(item: TrackerWorkItem): void {
    this.selectTab(AUDITOR_TRACKER_ITEM_TYPE_CONFIG[item.type].tab,
      item.dayOffset !== null && item.dayOffset > 0 ? AuditorTrackerRowFilters.Overdue : null);
  }

  onWorkloadPageChange(event: { first?: number }): void {
    this.workloadFirst.set(event.first ?? 0);
  }

  onAttentionPageChange(event: { first?: number }): void {
    this.attentionFirst.set(event.first ?? 0);
  }

  /**
   * Opens the full module list pre-filtered to this auditor — reuses the
   * team query params every list already understands from the Auditor
   * Dashboard's Team Overview drill-through (a one-person team).
   */
  openInModule(target: keyof typeof AUDITOR_DASHBOARD_ROUTES): void {
    const a = this.snapshot().auditor;
    this.router.navigate([AUDITOR_DASHBOARD_ROUTES[target]], {
      queryParams: { [DASHBOARD_QP.TeamAuditorIds]: a.id, [DASHBOARD_QP.TeamAuditorNames]: a.name },
    });
  }

  /** Opens the Admin › Review queue the item is reviewed in. */
  openReviewQueue(row: TrackerQueueRow): void {
    this.router.navigate([TRACKER_REVIEW_SOURCE_ROUTES[row.source]]);
  }

  private updateQuery(params: Record<string, string | null>): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  private applyFilter<T extends TrackerRowState>(rows: T[]): T[] {
    return this.rowFilter() === AuditorTrackerRowFilters.Overdue ? rows.filter(r => r.isOverdue) : rows;
  }

  /* ── Template helpers ───────────────────────────────────────────── */

  itemTypeLabel(type: AuditorTrackerItemType): string { return this.itemTypeLabels[type]; }
  itemTypeIcon(type: AuditorTrackerItemType): string { return AUDITOR_TRACKER_ITEM_TYPE_CONFIG[type].icon; }

  formatDate(d: Date | null): string {
    return d ? d.toLocaleDateString(AUDITOR_TRACKER_DATE_LOCALE, AUDITOR_TRACKER_DATE_FORMAT) : AUDITOR_TRACKER_EMPTY_VALUE;
  }

  /** "13" / "Nov" parts of the date tile in the Due Soon list. */
  dayOfMonth(d: Date | null): string { return d ? String(d.getDate()) : ''; }
  shortMonth(d: Date | null): string { return d ? d.toLocaleDateString(AUDITOR_TRACKER_DATE_LOCALE, { month: 'short' }) : ''; }

  overdueLabel(days: number): string {
    return days === 1
      ? $localize`:@@audit.auditorTracker.oneDayOverdue:1 day overdue`
      : $localize`:@@audit.auditorTracker.daysOverdue:${days}:count: days overdue`;
  }

  dueInLabel(dayOffset: number): string {
    const days = -dayOffset;
    if (days === 0) return $localize`:@@common.dueToday:Due Today`;
    if (days === 1) return $localize`:@@audit.auditorTracker.dueTomorrow:Due tomorrow`;
    return $localize`:@@audit.auditorTracker.dueInDays:Due in ${days}:count: days`;
  }

  prioritySeverity(p: string): DashboardTagSeverity { return TRACKER_PRIORITY_SEVERITY[p] ?? PRIORITY_SEVERITY[p] ?? TRACKER_DEFAULT_SEVERITY; }
  scopeStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_SCOPE_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  auditStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_AUDIT_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  taskStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_TASK_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  rfiStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_RFI_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  findingStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_FINDING_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  recommendationStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_RECOMMENDATION_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  workingPaperStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_WORKING_PAPER_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }
  scopeJobStatusSeverity(s: string): DashboardTagSeverity { return TRACKER_SCOPE_JOB_STATUS_SEVERITY[s] ?? TRACKER_DEFAULT_SEVERITY; }

  reviewSourceIcon(source: TrackerReviewSource): string { return TRACKER_REVIEW_SOURCE_ICONS[source]; }

  reviewSourceLabel(source: TrackerReviewSource): string {
    switch (source) {
      case TrackerReviewSources.Scope: return $localize`:@@common.scope:Scope`;
      case TrackerReviewSources.SubScope: return $localize`:@@common.subScopeSentence:Sub-scope`;
      case TrackerReviewSources.WorkingPaper: return $localize`:@@audit.auditorTracker.workingPaper:Working Paper`;
    }
  }

  /** Whole days since the item was submitted — how long it has been waiting. */
  waitingDays(row: TrackerQueueRow): number | null {
    if (!row.submittedDate) return null;
    return Math.max(0, Math.floor((Date.now() - row.submittedDate.getTime()) / AUDITOR_TRACKER_MS_PER_DAY));
  }

  isLongWait(row: TrackerQueueRow): boolean {
    return (this.waitingDays(row) ?? 0) > AUDITOR_TRACKER_REVIEW_WAIT_WARNING_DAYS;
  }

  scopeJobStatusLabel(s: string): string {
    return s === 'overdue'
      ? $localize`:@@common.overdue:Overdue`
      : $localize`:@@common.inProgress:In Progress`;
  }

  progressFillClass(completion: number): string {
    const t = AUDITOR_TRACKER_PROGRESS_THRESHOLDS;
    if (completion >= t.Good) return 'bar-fill--complete';
    if (completion >= t.Fair) return 'bar-fill--progress';
    return 'bar-fill--pending';
  }

  taskAgingFillClass(minDays: number): string {
    const t = AUDITOR_TRACKER_TASK_AGING_THRESHOLDS;
    if (minDays >= t.Danger) return 'bar-fill--danger';
    if (minDays >= t.Warning) return 'bar-fill--pending';
    return 'bar-fill--progress';
  }
}
