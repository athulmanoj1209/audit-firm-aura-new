import { Component, Input, OnInit, computed, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { DonutStatusChartComponent, DonutLegendItem } from '@/app/shared/components/donut-status-chart/donut-status-chart.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { CurrentAuditor } from '@/app/features/admin/auditor-dashboard/models/current-auditor.model';
import { getAllPlansForAuditor } from '@/app/features/audits/audit-plan/audit-plan/list/audit-plan-list.component';
import {
  countScopesForAuditorByStatus,
  getScopeRowsForAuditor,
} from '@/app/features/audits/audit-plan/scope/list/scope-list.component';
import { getTaskRowsForAuditor } from '@/app/features/audits/audit-plan/scope-job/profile/scope-job-profile.component';
import { LayoutService } from '@/app/layout/service/layout.service';
import { ScopeSummaryCard } from '@/app/features/admin/auditor-dashboard/models/auditor-scope.model';
import { ScopeLevels, ScopeWorkflowStatuses } from '@/app/features/audits/audit-plan/scope/constants/scope.constants';
import {
  AUDITOR_DASHBOARD_DEFAULT_AUDITOR,
  AUDITOR_DASHBOARD_EMPTY_VALUE,
  AUDITOR_DASHBOARD_PAGE_SIZES,
  AUDITOR_DASHBOARD_QUERY_PARAMS as QP,
  AUDITOR_DASHBOARD_ROUTES,
  AUDITOR_PROGRESS_THRESHOLDS,
  AUDITOR_TASK_ROW_VALUES,
  AuditorTaskFilters,
  AuditorTaskFilter,
} from '../../constants/auditor-dashboard.constants';
import {
  AUDITOR_MY_AUDITS_SCOPES_LABELS,
  AUDITOR_SCOPE_STATUS_LABELS,
  AUDITOR_TASK_DUE_DATE_LABELS,
  AUDITOR_TASK_PRIORITY_LABELS,
  AUDITOR_TASK_STATUS_LABELS,
  DASHBOARD_COLORS,
  DASHBOARD_DEFAULT_SEVERITY,
  DASHBOARD_THEME_FALLBACKS,
  MOCK_SCOPE_TREND_DATA,
  PRIORITY_SEVERITY,
  SCOPE_STATUS_SEVERITY,
  type DashboardTagSeverity,
} from '../../constants/auditor-dashboard-labels.constants';
import { ScopeTaskPriorities, ScopeTaskPriority, ScopeTaskStatus, ScopeTaskStatuses } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';

@Component({
  selector: 'app-auditor-my-audits-scopes-tab',
  imports: [NgClass, ChartModule, TableModule, TagModule, ButtonModule, TooltipModule, DonutStatusChartComponent, DrawIconComponent],
  templateUrl: './auditor-my-audits-scopes-tab.component.html',
  styleUrl: './auditor-my-audits-scopes-tab.component.scss',
})
export class AuditorMyAuditsScopesTabComponent implements OnInit {

  @Input() currentAuditor: CurrentAuditor = AUDITOR_DASHBOARD_DEFAULT_AUDITOR;

  readonly PAGE_SIZE = AUDITOR_DASHBOARD_PAGE_SIZES.Default;
  readonly SUB_SCOPES_PAGE_SIZE = AUDITOR_DASHBOARD_PAGE_SIZES.SubScopes;
  readonly TASK_ROW_VALUES = AUDITOR_TASK_ROW_VALUES;

  private readonly router = inject(Router);
  private readonly layoutService = inject(LayoutService);

  /** Re-reads the app's CSS theme variables whenever dark mode toggles, so
   *  Chart.js configs below (which can't consume `var(--...)` directly)
   *  stay in sync instead of baking in light-mode-only hex at load time. */
  private readonly themeColors = computed(() => {
    this.layoutService.layoutConfig().darkTheme;
    const ds = getComputedStyle(document.documentElement);
    return {
      surfaceCard: ds.getPropertyValue('--surface-card').trim() || DASHBOARD_THEME_FALLBACKS.SurfaceCard,
      surfaceBorder: ds.getPropertyValue('--surface-border').trim() || DASHBOARD_THEME_FALLBACKS.SurfaceBorder,
      text: ds.getPropertyValue('--text-color').trim() || DASHBOARD_THEME_FALLBACKS.Text,
      textSecondary: ds.getPropertyValue('--text-color-secondary').trim() || DASHBOARD_THEME_FALLBACKS.TextSecondary,
    };
  });

  // NOTE: 'All' never equals the chip key AuditorTaskFilters.All ('all'), so no chip is
  // highlighted on load (the list still shows every task) — kept as-is, flagged.
  taskFilter: AuditorTaskFilter = AuditorTaskFilters.All;
  readonly taskFilterOptions: { key: AuditorTaskFilter; label: string }[] = [
    { key: AuditorTaskFilters.All, label: AUDITOR_MY_AUDITS_SCOPES_LABELS.All },
    { key: AuditorTaskFilters.DueToday, label: AUDITOR_MY_AUDITS_SCOPES_LABELS.DueToday },
    { key: AuditorTaskFilters.HighPriority, label: AUDITOR_MY_AUDITS_SCOPES_LABELS.HighPriority },
    { key: AuditorTaskFilters.Overdue, label: AUDITOR_MY_AUDITS_SCOPES_LABELS.Overdue },
    { key: AuditorTaskFilters.Completed, label: AUDITOR_MY_AUDITS_SCOPES_LABELS.Completed },
  ];

  readonly scopeStatusLegend: DonutLegendItem[] = [
    { label: AUDITOR_MY_AUDITS_SCOPES_LABELS.Completed, value: countScopesForAuditorByStatus(this.currentAuditor.id, ScopeWorkflowStatuses.Completed), color: DASHBOARD_COLORS.Green },
    { label: AUDITOR_MY_AUDITS_SCOPES_LABELS.InProgress, value: countScopesForAuditorByStatus(this.currentAuditor.id, ScopeWorkflowStatuses.InProgress), color: DASHBOARD_COLORS.Blue },
    { label: AUDITOR_MY_AUDITS_SCOPES_LABELS.Pending, value: countScopesForAuditorByStatus(this.currentAuditor.id, ScopeWorkflowStatuses.PendingReview), color: DASHBOARD_COLORS.Slate },
    { label: AUDITOR_MY_AUDITS_SCOPES_LABELS.Overdue, value: countScopesForAuditorByStatus(this.currentAuditor.id, ScopeWorkflowStatuses.Overdue), color: DASHBOARD_COLORS.Red },
  ];

  scopeTrendChartData: any;

  readonly scopeTrendChartOptions = computed(() => {
    const c = this.themeColors();
    return {
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 14, font: { size: 12 }, color: c.textSecondary } } },
      maintainAspectRatio: false,
      // Entry animation: points rise from the baseline one after another, left to right,
      // so the line "draws in" when the tab opens (hover/active animations are not delayed).
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
        delay: (ctx: { type: string; mode: string; dataIndex: number }) =>
          ctx.type === 'data' && ctx.mode === 'default' ? ctx.dataIndex * 80 : 0,
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 11 } } },
        y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 11 } }, grid: { color: c.surfaceBorder } },
      }
    };
  });

  get scopeSummaryCards(): ScopeSummaryCard[] {
    const id = this.currentAuditor.id;
    const l = AUDITOR_MY_AUDITS_SCOPES_LABELS;
    return [
      { label: l.TotalScopes, value: String(countScopesForAuditorByStatus(id, null)), icon: 'pi pi-list', cardClass: '' },
      { label: l.Completed, value: String(countScopesForAuditorByStatus(id, ScopeWorkflowStatuses.Completed)), icon: 'pi pi-check-circle', cardClass: 'stat--success', status: ScopeWorkflowStatuses.Completed },
      { label: l.InProgress, value: String(countScopesForAuditorByStatus(id, ScopeWorkflowStatuses.InProgress)), icon: 'pi pi-spinner', cardClass: '', status: ScopeWorkflowStatuses.InProgress },
      { label: l.NotStarted, value: String(countScopesForAuditorByStatus(id, ScopeWorkflowStatuses.NotStarted)), icon: 'pi pi-clock', cardClass: '', status: ScopeWorkflowStatuses.NotStarted },
      { label: l.OverdueScopes, value: String(countScopesForAuditorByStatus(id, ScopeWorkflowStatuses.Overdue)), icon: 'pi pi-exclamation-triangle', cardClass: 'stat--danger', status: ScopeWorkflowStatuses.Overdue },
    ];
  }

  /** Clicking a summary card opens Scope Management pre-filtered to this auditor (and status, unless it's "Total Scopes"). */
  onScopeCardClick(card: ScopeSummaryCard): void {
    this.router.navigate([AUDITOR_DASHBOARD_ROUTES.AuditScope], {
      queryParams: {
        [QP.AuditorId]: this.currentAuditor.id,
        ...(card.status ? { [QP.Status]: card.status } : {}),
      },
    });
  }

  /** Every plan (any status) assigned to this auditor. */
  get myAudits() {
    return getAllPlansForAuditor(this.currentAuditor.name);
  }

  get assignedScopes() {
    return getScopeRowsForAuditor(this.currentAuditor.id, ScopeLevels.Scope);
  }

  get assignedSubScopes() {
    return getScopeRowsForAuditor(this.currentAuditor.id, ScopeLevels.SubScope).map(r => ({
      subScope: r.scope,
      parentScope: r.parentScopeName ?? AUDITOR_DASHBOARD_EMPTY_VALUE,
      status: r.status,
      dueDate: r.dueDate,
    }));
  }

  get allTasks() {
    return getTaskRowsForAuditor(this.currentAuditor.id);
  }

  get filteredTasks() {
    const v = AUDITOR_TASK_ROW_VALUES;
    if (this.taskFilter === AuditorTaskFilters.DueToday)      return this.allTasks.filter(t => t.dueDate === AUDITOR_TASK_DUE_DATE_LABELS.Today);
    if (this.taskFilter === AuditorTaskFilters.HighPriority)  return this.allTasks.filter(t => t.priority === ScopeTaskPriorities.High);
    if (this.taskFilter === AuditorTaskFilters.Overdue)       return this.allTasks.filter(t => t.status === ScopeTaskStatuses.Overdue);
    if (this.taskFilter === AuditorTaskFilters.Completed)     return this.allTasks.filter(t => t.status === ScopeTaskStatuses.Completed);
    return this.allTasks;
  }

  ngOnInit(): void {
    this.initCharts();
  }

  private initCharts(): void {
    const l = AUDITOR_MY_AUDITS_SCOPES_LABELS;
    this.scopeTrendChartData = {
      labels: [
        l.Week1,
        l.Week2,
        l.Week3,
        l.Week4,
      ],
      datasets: [{
        label: l.ScopesCompleted,
        data: MOCK_SCOPE_TREND_DATA,
        borderColor: DASHBOARD_COLORS.Blue,
        backgroundColor: DASHBOARD_COLORS.BlueFill,
        tension: 0.4, fill: true,
        pointBackgroundColor: DASHBOARD_COLORS.Blue,
        pointBorderColor: DASHBOARD_COLORS.White,
        pointBorderWidth: 2,
        pointRadius: 5,
      }]
    };
  }

  getAuditStatusSeverity(status: string): DashboardTagSeverity {
    switch (status) {
      case AUDITOR_MY_AUDITS_SCOPES_LABELS.NotStarted:
        return 'secondary';

      case AUDITOR_MY_AUDITS_SCOPES_LABELS.InProgress:
        return 'info';

      case AUDITOR_MY_AUDITS_SCOPES_LABELS.Completed:
        return 'success';

      case AUDITOR_MY_AUDITS_SCOPES_LABELS.Overdue:
        return 'danger';

      default:
        return DASHBOARD_DEFAULT_SEVERITY;
    }
  }

  getTaskPriorityLabel(priority: string): string {
    return AUDITOR_TASK_PRIORITY_LABELS[priority as keyof typeof AUDITOR_TASK_PRIORITY_LABELS] ?? priority;
  }

  getTaskStatusLabel(status: ScopeTaskStatus): string {
    // return AUDITOR_TASK_STATUS_LABELS[status];
    return AUDITOR_TASK_STATUS_LABELS[status as keyof typeof AUDITOR_TASK_STATUS_LABELS] ?? status;
  }

  getScopeStatusLabel(status: string): string {
    return AUDITOR_SCOPE_STATUS_LABELS[status as keyof typeof AUDITOR_SCOPE_STATUS_LABELS] ?? status;
  }

  getScopeStatusSeverity(status: string): DashboardTagSeverity {
    return SCOPE_STATUS_SEVERITY[status] ?? DASHBOARD_DEFAULT_SEVERITY;
  }

  getTaskDueDateLabel(dueDate: string): string {
    if (dueDate === AUDITOR_TASK_ROW_VALUES.DueToday) {
      return AUDITOR_TASK_DUE_DATE_LABELS.Today;
    }

    if (dueDate === AUDITOR_TASK_ROW_VALUES.DueTomorrow) {
      return AUDITOR_TASK_DUE_DATE_LABELS.Tomorrow;
    }

    return dueDate;
  }

  isDueToday(dueDate: string): boolean {
    return dueDate === AUDITOR_TASK_DUE_DATE_LABELS.Today;
  }

  getPrioritySeverity(priority: string): DashboardTagSeverity {
    switch (priority) {
      case ScopeTaskPriorities.Critical:
      case ScopeTaskPriorities.High:
        return 'danger';

      case ScopeTaskPriorities.Medium:
        return 'warn';

      case ScopeTaskPriorities.Low:
        return 'info';

      default:
        return DASHBOARD_DEFAULT_SEVERITY;
    }
  }

  getStatusSeverity(status: ScopeTaskStatus): DashboardTagSeverity {
  switch (status) {
    case ScopeTaskStatuses.Completed:
      return 'success';

    case ScopeTaskStatuses.InProgress:
      return 'info';

    case ScopeTaskStatuses.Overdue:
      return 'danger';

    case ScopeTaskStatuses.Open:
      return 'secondary';

    default:
      return DASHBOARD_DEFAULT_SEVERITY;
  }
}

  getProgressColor(progress: number): string {
    const t = AUDITOR_PROGRESS_THRESHOLDS.Scopes;
    if (progress >= t.Good) return DASHBOARD_COLORS.Green;
    if (progress >= t.Fair) return DASHBOARD_COLORS.Amber;
    return DASHBOARD_COLORS.Red;
  }

  isAlertRow(status: string): boolean {
    return status === ScopeWorkflowStatuses.Overdue;
  }
}
