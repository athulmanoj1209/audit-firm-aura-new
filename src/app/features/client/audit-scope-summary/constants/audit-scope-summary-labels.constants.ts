import type { ClientScopeStatus } from './audit-scope-summary.constants';
import { ClientScopeStatuses } from './audit-scope-summary.constants';

export interface AuditScopeSummaryOption<T = string> {
    label: string;
    value: T;
}

export type AuditScopeSummaryTagSeverity = 'success' | 'info' | 'danger' | 'secondary';

export const AUDIT_SCOPE_SUMMARY_SELECT_DIVISION_FIRST_LABEL = $localize`:@@client.auditScopeSummary.selectDivisionFirst:Select a division first`;
export const AUDIT_SCOPE_SUMMARY_SCOPES_ENTITY_LABEL = $localize`:@@client.auditScopeSummary.scopesEntity:scopes`;

export const AUDIT_SCOPE_SUMMARY_STATUS_LABELS: Record<ClientScopeStatus, string> = {
    [ClientScopeStatuses.NotStarted]: $localize`:@@client.auditScopeSummary.notStarted:Not Started`,
    [ClientScopeStatuses.Planned]: $localize`:@@client.auditScopeSummary.planned:Planned`,
    [ClientScopeStatuses.InProgress]: $localize`:@@client.auditScopeSummary.inProgress:In Progress`,
    [ClientScopeStatuses.Overdue]: $localize`:@@client.auditScopeSummary.overdue:Overdue`,
    [ClientScopeStatuses.Completed]: $localize`:@@client.auditScopeSummary.completed:Completed`
};

export const AUDIT_SCOPE_SUMMARY_STATUS_OPTIONS: AuditScopeSummaryOption<ClientScopeStatus>[] = [
    { label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.NotStarted], value: ClientScopeStatuses.NotStarted },
    { label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.Planned], value: ClientScopeStatuses.Planned },
    { label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.InProgress], value: ClientScopeStatuses.InProgress },
    { label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.Overdue], value: ClientScopeStatuses.Overdue },
    { label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.Completed], value: ClientScopeStatuses.Completed }
];

export const AUDIT_SCOPE_SUMMARY_FREQUENCY_LABELS: Record<string, string> = {
    quarterly: $localize`:@@client.auditScopeSummary.quarterly:Quarterly`,
    annually: $localize`:@@client.auditScopeSummary.annually:Annually`,
    monthly: $localize`:@@client.auditScopeSummary.monthly:Monthly`
};

export const AUDIT_SCOPE_SUMMARY_FREQUENCY_OPTIONS: AuditScopeSummaryOption[] = [
    { label: AUDIT_SCOPE_SUMMARY_FREQUENCY_LABELS['quarterly'], value: 'quarterly' },
    { label: AUDIT_SCOPE_SUMMARY_FREQUENCY_LABELS['annually'], value: 'annually' },
    { label: AUDIT_SCOPE_SUMMARY_FREQUENCY_LABELS['monthly'], value: 'monthly' }
];

export const AUDIT_SCOPE_SUMMARY_STATUS_SEVERITY: Record<ClientScopeStatus, AuditScopeSummaryTagSeverity> = {
    [ClientScopeStatuses.NotStarted]: 'secondary',
    [ClientScopeStatuses.Planned]: 'secondary',
    [ClientScopeStatuses.InProgress]: 'info',
    [ClientScopeStatuses.Overdue]: 'danger',
    [ClientScopeStatuses.Completed]: 'success'
};
export const AUDIT_SCOPE_SUMMARY_DEFAULT_STATUS_SEVERITY: AuditScopeSummaryTagSeverity = 'secondary';

export const AUDIT_SCOPE_SUMMARY_MODE_LABELS: Record<string, string> = {
    full: $localize`:@@client.auditScopeSummary.full:Full`,
    limited: $localize`:@@client.auditScopeSummary.limited:Limited`,
    thematic: $localize`:@@client.auditScopeSummary.thematic:Thematic`,
    'follow-up': $localize`:@@client.auditScopeSummary.followUp:Follow-up`,
    continuous: $localize`:@@client.auditScopeSummary.continuous:Continuous`
};

export const AUDIT_SCOPE_SUMMARY_SCOPE_TYPE_LABELS: Record<string, string> = {
    departmental: $localize`:@@client.auditScopeSummary.departmental:Departmental`,
    functional: $localize`:@@client.auditScopeSummary.functional:Functional`,
    independent: $localize`:@@client.auditScopeSummary.independent:Independent`,
    'sub-divisional': $localize`:@@client.auditScopeSummary.subDivisional:Sub-Divisional`
};

export const AUDIT_SCOPE_SUMMARY_METHODOLOGY_LABELS: Record<string, string> = {
    'risk-based': $localize`:@@client.auditScopeSummary.riskBased:Risk-Based`,
    random: $localize`:@@client.auditScopeSummary.random:Random`,
    judgmental: $localize`:@@client.auditScopeSummary.judgmental:Judgmental`,
    systematic: $localize`:@@client.auditScopeSummary.systematic:Systematic`,
    stratified: $localize`:@@client.auditScopeSummary.stratified:Stratified`
};

export const AUDIT_SCOPE_SUMMARY_RISK_LABELS: Record<string, string> = {
    low: $localize`:@@client.auditScopeSummary.low:Low`,
    medium: $localize`:@@client.auditScopeSummary.medium:Medium`,
    high: $localize`:@@client.auditScopeSummary.high:High`,
    critical: $localize`:@@client.auditScopeSummary.critical:Critical`
};

export const AUDIT_SCOPE_SUMMARY_RISK_CLASSES: Record<string, string> = {
    low: 'risk-low',
    medium: 'risk-medium',
    high: 'risk-high'
};

export const AUDIT_SCOPE_SUMMARY_RISK_SEVERITY: Record<string, 'success' | 'warn' | 'danger' | 'secondary'> = {
    low: 'success',
    medium: 'warn',
    high: 'danger'
};

export const AUDIT_SCOPE_SUMMARY_SUB_DIVISION_LABELS: Record<string, string> = {
    'Finance & Accounts': 'Finance & Accounts',
    'Finance & Accounting': 'Finance & Accounting',
    'Retail Operations': 'Retail Operations',
    'Inventory & Warehouse': 'Inventory & Warehouse',
    'Inventory & Warehousing': 'Inventory & Warehousing',
    'Compliance & AML': 'Compliance & AML',
    'Human Resources': 'Human Resources',
    'IT & Systems': 'IT & Systems',
    Procurement: 'Procurement',
    'Quality Assurance': 'Quality Assurance',
    Logistics: 'Logistics',
    'Customer Service': 'Customer Service'
};

export const AUDIT_SCOPE_SUMMARY_AUDITOR_LABELS: Record<string, string> = {
    alice: 'Alice Johnson',
    bob: 'Bob Smith',
    carol: 'Carol White',
    david: 'David Lee',
    emma: 'Emma Clarke',
    felix: 'Felix Rahman',
    grace: 'Grace Kim',
    henry: 'Henry Patel',
    irene: 'Irene Thomas',
    james: 'James Wilson',
    karen: 'Karen Osei',
    liam: 'Liam George',
    mia: 'Mia Fernandes'
};

export type AuditScopeSummaryCardKey = 'total' | 'inprogress' | 'notstarted' | 'overdue' | 'completed';

export const AUDIT_SCOPE_SUMMARY_CARD_DEFINITIONS: Record<AuditScopeSummaryCardKey, { label: string; icon: string }> = {
    total: {
        label: $localize`:@@client.auditScopeSummary.totalScopes:Total Scopes`,
        icon: 'pi pi-folder-open'
    },
    inprogress: {
        label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.InProgress],
        icon: 'pi pi-history'
    },
    notstarted: {
        label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.NotStarted],
        icon: 'pi pi-clock'
    },
    overdue: {
        label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.Overdue],
        icon: 'pi pi-exclamation-triangle'
    },
    completed: {
        label: AUDIT_SCOPE_SUMMARY_STATUS_LABELS[ClientScopeStatuses.Completed],
        icon: 'pi pi-check-circle'
    }
};

export const AUDIT_SCOPE_SUMMARY_PROFILE_LABELS = {
    Scope: $localize`:@@common.scope:Scope`,
    SubScope: $localize`:@@common.subScope:Sub-Scope`,
    Close: $localize`:@@common.close:Close`,
    AuditorsSubtitle: $localize`:@@client.auditScopeSummary.auditorsSubtitle:Auditors responsible for this scope`,
    ReviewersSubtitle: $localize`:@@client.auditScopeSummary.reviewersSubtitle:Assigned reviewers for this scope`
} as const;

export const AUDIT_SCOPE_SUMMARY_PAGE_LABELS = {
  Title: $localize`:@@client.auditScopeSummary.title:Audit Scope Overview`,
  SubDivisionTitle: $localize`:@@client.auditScopeSummary.subDivisionTitle:Your Sub-Division Audit Scopes`,
  CfoSubtitle: $localize`:@@client.auditScopeSummary.cfoSubtitle:All active audit scopes across the organisation`,
} as const;

export const auditScopeSummarySubDivisionSubtitle = (subDivision: string): string => $localize`:@@client.auditScopeSummary.subDivisionSubtitle:Scopes assigned to ${subDivision}`;
export const auditScopeSummaryAuditorCountLabel = (count: number): string => count === 1 ? $localize`:@@common.oneAuditor:1 Auditor` : $localize`:@@common.multipleAuditors:${count} Auditors`;