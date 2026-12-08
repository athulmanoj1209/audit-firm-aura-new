import { Component, inject } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { RfiTabComponent } from '../tabs/rfi-tab/rfi-tab.component';
import { ComplianceTabComponent } from '../tabs/compliance-tab/compliance-tab.component';
import { AuditOverviewTabComponent } from '../tabs/audit-overview-tab/audit-overview-tab.component';
import { AuditFindingsTabComponent } from '../tabs/audit-findings-tab/audit-findings-tab.component';
import { AuditStaffPerformanceTabComponent } from '@/app/features/admin/dashboard/tabs/audit-staff-performance-tab/audit-staff-performance-tab.component';
import { DASHBOARD_DEFAULT_TAB, DashboardTab, DashboardTabs } from '../constants/dashboard.constants';
import { DASHBOARD_TAB_LABELS } from '../constants/dashboard-labels.constants';

@Component({
  selector: 'app-dashboard-main',
  imports: [NgClass, RfiTabComponent, ComplianceTabComponent,AuditOverviewTabComponent,
    AuditFindingsTabComponent,
    AuditStaffPerformanceTabComponent],
  templateUrl: './dashboard-main.component.html',
  styleUrl: './dashboard-main.component.scss',
})
export class DashboardMain {
  
  readonly tabs: { id: DashboardTab; label: string; icon: string }[] = [
    { id: DashboardTabs.AuditOverview, label: DASHBOARD_TAB_LABELS.AuditOverview, icon: 'pi pi-table' },
    { id: DashboardTabs.Findings, label: DASHBOARD_TAB_LABELS.Findings, icon: 'pi pi-exclamation-circle' },
    { id: DashboardTabs.Rfi, label: DASHBOARD_TAB_LABELS.Rfi, icon: 'pi pi-file' },
    { id: DashboardTabs.StaffPerformance, label: DASHBOARD_TAB_LABELS.StaffPerformance, icon: 'pi pi-users' },
    { id: DashboardTabs.Compliance, label: DASHBOARD_TAB_LABELS.Compliance, icon: 'pi pi-shield' },
  ];

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly DashboardTabs = DashboardTabs;

  /** Restored from `?tab=` so Back from a counter-card drill-down returns to the same tab. */
  activeTab: DashboardTab = this.resolveTab(this.route.snapshot.queryParamMap.get('tab'));

  selectTab(id: DashboardTab): void {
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

  private resolveTab(tab: string | null): DashboardTab {
    return this.tabs.some(t => t.id === tab) ? (tab as DashboardTab) : DASHBOARD_DEFAULT_TAB;
  }
}
