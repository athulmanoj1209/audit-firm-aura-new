import { Routes } from '@angular/router';
import { CLIENT_RECOMMENDATIONS_SCOPE } from './client-recommendations-scope';

const clientRoutes: Routes = [
    { path: '', redirectTo: 'client-dashboard', pathMatch: 'full' },
    {
        path: 'client-dashboard',
        loadComponent: () => import('./client-dashboard/client-dashboard/client-dashboard.component').then((c) => c.ClientDashboardComponent),
        data: { breadcrumb: 'Dashboard' }
    },
    {
        path: 'scope-summary',
        loadComponent: () => import('./audit-scope-summary/list/scope-summary-list.component').then((c) => c.AuditScopeSummaryComponent),
        data: { breadcrumb: 'Scope Summary' }
    },
    {
        path: 'manage-client-rfi',
        loadComponent: () => import('./rfi-client/list/rfi-client-list.component').then((c) => c.RfiClientListComponent),
        data: { breadcrumb: 'RFI Management' }
    },
    {
        path: 'cfo-audit-team-chart',
        loadComponent: () => import('./client-head-audit-team-chart/list/client-head-audit-team-chart.component').then((c) => c.CfoAuditTeamChartComponent),
        data: { breadcrumb: 'Audit Team Chart' }
    },
    {
        path: 'dept-head-audit-team-chart',
        loadComponent: () => import('./dept-head-audit-team-chart/list/dept-head-audit-team-chart.component').then((c) => c.DeptHeadAuditTeamChartComponent),
        data: { breadcrumb: 'Audit Team Chart' }
    },
    {
        path: 'download-report',
        loadComponent: () => import('@/app/features/audits/audit-report/download-report/list/download-report-list.component').then((c) => c.ReportDownloadComponent),
        data: { breadcrumb: 'Download Report', userRole: 'client' }
    },
    {
        path: 'recommendations',
        loadComponent: () => import('@/app/features/audits/audit-execution/recommendation/list/recommendation-list.component').then((c) => c.RecommendationListComponent),
        // Read-only, scoped to the company / division / sub-division set in
        // client-recommendations-scope.ts (static until it comes from the logged-in user).
        data: { breadcrumb: 'Recommendations', userRole: 'client', clientScope: CLIENT_RECOMMENDATIONS_SCOPE }
    }
];

export default clientRoutes;
