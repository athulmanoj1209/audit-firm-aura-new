import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuditorOverviewTabComponent } from '../tabs/auditor-overview-tab/auditor-overview-tab.component';
import { AuditorMyAuditsScopesTabComponent } from '../tabs/auditor-my-audits-scopes-tab/auditor-my-audits-scopes-tab.component';
import { AuditorWorkingPapersRfisTabComponent } from '../tabs/auditor-working-papers-rfis-tab/auditor-working-papers-rfis-tab.component';
import { AuditorExecutionTabComponent } from '../tabs/auditor-execution-tab/auditor-execution-tab.component';
import { AuditorReviewsTabComponent } from '../tabs/auditor-reviews-tab/auditor-reviews-tab.component';
import { AuditorTeamOverviewTabComponent } from '../tabs/auditor-team-overview-tab/auditor-team-overview-tab.component';
import { CurrentAuditor } from '@/app/features/admin/auditor-dashboard/models/current-auditor.model';
import {
  AUDITOR_DASHBOARD_DEFAULT_AUDITOR,
  AuditorDashboardTabs,
  type AuditorDashboardTab,
} from '../constants/auditor-dashboard.constants';
import { AUDITOR_DASHBOARD_TAB_LABELS } from '../constants/auditor-dashboard-labels.constants';

@Component({
  selector: 'app-main-auditor-dashboard',
  imports: [
    NgClass,
    AuditorOverviewTabComponent,
    AuditorMyAuditsScopesTabComponent,
    AuditorWorkingPapersRfisTabComponent,
    AuditorExecutionTabComponent,
    AuditorReviewsTabComponent,
    AuditorTeamOverviewTabComponent,
  ],
  templateUrl: './main-auditor-dashboard.component.html',
  styleUrl: './main-auditor-dashboard.component.scss',
})
export class MainAuditorDashboard {
  /** Hardcoded for now — the dashboard is scoped to this one auditor until real auth is wired in. */
  readonly currentAuditor: CurrentAuditor = AUDITOR_DASHBOARD_DEFAULT_AUDITOR;

  readonly AuditorDashboardTabs = AuditorDashboardTabs;

  readonly tabs: { id: AuditorDashboardTab; label: string; icon: string }[] = [
    { id: AuditorDashboardTabs.Overview, label: AUDITOR_DASHBOARD_TAB_LABELS.Overview, icon: 'pi pi-home' },
    { id: AuditorDashboardTabs.TeamOverview, label: AUDITOR_DASHBOARD_TAB_LABELS.TeamOverview, icon: 'pi pi-users' },
    { id: AuditorDashboardTabs.ScopeManagement, label: AUDITOR_DASHBOARD_TAB_LABELS.MyAuditsScopes, icon: 'pi pi-list' },
    { id: AuditorDashboardTabs.WorkingPapers, label: AUDITOR_DASHBOARD_TAB_LABELS.WorkingPapersRfis, icon: 'pi pi-file' },
    { id: AuditorDashboardTabs.Execution, label: AUDITOR_DASHBOARD_TAB_LABELS.Execution, icon: 'pi pi-play-circle' },
    { id: AuditorDashboardTabs.Reviews, label: AUDITOR_DASHBOARD_TAB_LABELS.Reviews, icon: 'pi pi-check-circle' },
  ];

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** Restored from `?tab=` so Back from a counter-card drill-down returns to the same tab. */
  activeTab: string = this.resolveTab(this.route.snapshot.queryParamMap.get('tab'));

  selectTab(id: AuditorDashboardTab): void {
    if (this.activeTab === id) return;
    this.activeTab = id;
    // replaceUrl: tab switches update the current history entry instead of stacking Back steps.
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private resolveTab(tab: string | null): string {
    return this.tabs.some(t => t.id === tab) ? tab! : AuditorDashboardTabs.Overview;
  }
}
