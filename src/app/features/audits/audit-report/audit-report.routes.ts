import { Routes } from '@angular/router';

const auditReportRoutes: Routes = [
    { path: '', redirectTo: 'reports-lists', pathMatch: 'full' },
    {
        path: 'report-templates',
        loadComponent: () => import('./report-template/list/report-template-list.component').then((c) => c.ReportTemplateListComponent),
        data: { breadcrumb: 'Report Templates' }
    },
    {
        path: 'reports-lists',
        loadComponent: () => import('./final-report/list/final-report-list.component').then((c) => c.FinalReportListComponent),
        data: { breadcrumb: 'Reports' }
    },
    {
        path: 'download-report',
        loadComponent: () => import('./download-report/list/download-report-list.component').then((c) => c.ReportDownloadComponent),
        data: { breadcrumb: 'Download Report' }
    },
    {
        path: 'upload-final-report',
        loadComponent: () => import('./upload-final-report/list/upload-final-report-list.component').then((c) => c.ReportUploadComponent),
        data: { breadcrumb: 'Upload  final Report' }
    },
    {
        path: 'publish-report',
        loadComponent: () => import('./publish-report/list/publish-report-list.component').then((c) => c.PublishReportListComponent),
        data: { breadcrumb: 'Sign-off and Publish' }
    },
    {
        path: 'publish-report',
        loadComponent: () => import('./publish-report/list/publish-report-list.component').then((c) => c.PublishReportListComponent),
        data: { breadcrumb: 'Sign-off and Publish' }
    },
    {
        path: 'report-editor',
        loadComponent: () => import('./report-editor/manage/report-editor.component').then((c) => c.ReportEditorComponent),
        data: { breadcrumb: 'Report Editor' }
    },
    {
        path: 'audit-description-picker',
        loadComponent: () => import('./audit-description-picker/manage/audit-description-picker.component').then((c) => c.AuditDescriptionPickerComponent),
        data: { breadcrumb: 'Audit Description Picker' }
    }
];

export default auditReportRoutes;
