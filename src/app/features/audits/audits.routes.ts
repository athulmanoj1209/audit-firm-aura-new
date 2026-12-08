import { Routes } from '@angular/router';

const auditsRoutes: Routes = [
    { path: '', redirectTo: 'audit-plan', pathMatch: 'full' }
    ,
    {
        path: 'my-workspace',
        loadChildren: () => import('./my-workspace/my-workspace.routes'),
        data: { breadcrumb: 'My Workspace' }
    },
    {
        path: 'organization',
        loadChildren: () => import('./organization/organization.routes'),
        data: { breadcrumb: 'Organization' }
    },
    {
        path: 'audit-team',
        loadChildren: () => import('./audit-team/audit-team.routes'),
        data: { breadcrumb: 'Audit Team' }
    },
    {
        path: 'audit-plan',
        loadChildren: () => import('./audit-plan/audit-plan.routes'),
        data: { breadcrumb: 'Audit Plan' }
    },
    {
        path: 'audit-execution',
        loadChildren: () => import('./audit-execution/audit-execution.routes'),
        data: { breadcrumb: 'Audit Execution' }
    },
    {
        path: 'libraries',
        loadChildren: () => import('./libraries/libraries.routes'),
        data: { breadcrumb: 'Libraries' }
    },
    {
        path: 'external-audit',
        loadChildren: () => import('./external-audit/external-audit.routes'),
        data: { breadcrumb: 'External Audit' }
    },
    {
        path: 'follow-up',
        loadChildren: () => import('./follow-up/follow-up.routes'),
        data: { breadcrumb: 'Follow Up' }
    },
    {
        path: 'my-tracker',
        loadChildren: () => import('./my-tracker/my-tracker.routes'),
        data: { breadcrumb: 'My Tracker' }
    },
    {
        path: 'audit-report',
        loadChildren: () => import('./audit-report/audit-report.routes'),
        data: { breadcrumb: 'Audit Report' }
    }
];

export default auditsRoutes;
