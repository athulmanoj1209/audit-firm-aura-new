import { Routes } from '@angular/router';

const externalAuditRoutes: Routes = [
    { path: '', redirectTo: 'external-reports', pathMatch: 'full' },
    {
        path: 'external-reports',
        loadComponent: () => import('./list/external-audit-report-list.component').then((c) => c.ExternalAuditReportListComponent),
        data: { breadcrumb: 'External Audit Reports' }
    }
];

export default externalAuditRoutes;
