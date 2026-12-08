import { Routes } from '@angular/router';

const auditTeamRoutes: Routes = [
    { path: '', redirectTo: 'member', pathMatch: 'full' },
    {
        path: 'member',
        loadComponent: () => import('./audit-team-member/list/member-list.component').then((c) => c.MembersListComponent),
        data: { breadcrumb: 'Members' }
    },
    {
        path: 'audit-team-chart',
        loadComponent: () => import('./audit-team-chart/list/audit-team-chart.component').then((c) => c.AuditTeamChartComponent),
        data: { breadcrumb: 'Audit Team Chart' }
    },
    {
        path: 'auditor-capacity',
        loadComponent: () => import('./auditor-capacity/list/auditor-capacity-list.component').then((c) => c.AuditorCapacityListComponent),
        data: { breadcrumb: 'Auditor Capacity' }
    },
    {
        path: 'auditor-tracker',
        loadComponent: () => import('./auditor-tracker/manage/auditor-tracker.component').then((c) => c.AuditorTrackerComponent),
        data: { breadcrumb: 'Auditor Work Tracker' }
    }
];

export default auditTeamRoutes;
