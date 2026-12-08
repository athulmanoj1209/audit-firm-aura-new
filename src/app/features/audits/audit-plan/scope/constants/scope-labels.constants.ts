/* ── Display labels, tag severities & form options for scope values ──────
 * Text is kept exactly as it was inline in the components — some labels
 * differ between screens on purpose (e.g. 'SubDivisional' on the sub-scope
 * accordion vs 'Sub-Divisional' on the profile), so each keeps its own map.
 */

export type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/* ── Listing ──────────────────────────────────────────────────────────── */

export const SCOPE_STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.notStarted:Not Started`, value: 'Not Started' },
  { label: $localize`:@@common.planned:Planned`, value: 'Planned' },
  { label: $localize`:@@common.inProgress:In Progress`, value: 'In Progress' },
  { label: $localize`:@@common.overdue:Overdue`, value: 'Overdue' },
  { label: $localize`:@@common.completed:Completed`, value: 'Completed' },
  { label: $localize`:@@common.pendingReview:Pending Review`, value: 'Pending Review' },
  { label: $localize`:@@common.approved:Approved`, value: 'Approved' },
  { label: $localize`:@@common.rejected:Rejected`, value: 'Rejected' },
  { label: $localize`:@@common.closed:Closed`, value: 'Closed' },
];

/** Status badge colour. Anything not listed (Not Started) uses SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY. */
export const SCOPE_WORKFLOW_STATUS_SEVERITY: Record<string, TagSeverity> = {
  'Completed': 'success',
  'In Progress': 'info',
  'Overdue': 'danger',
  'Planned': 'secondary',
  'Pending Review': 'warn',
  'Approved': 'success',
  'Rejected': 'danger',
  'Closed': 'secondary',
};
export const SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY: TagSeverity = 'warn';

/** Risk rating → the capitalised form EnrichedScope.riskRating uses. */
export const SCOPE_RISK_RATING_DISPLAY: Record<string, 'Low' | 'Medium' | 'High'> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/** Display risk levels that count as "high risk" for the dashboard "High-Risk / Not Started" filter. */
export const SCOPE_HIGH_RISK_DISPLAY_LEVELS: readonly string[] = ['High', 'Critical'];

/** Risk rating → priority text on the auditor "Assigned Scopes" tables (unknown → Medium). */
export const SCOPE_RISK_TO_PRIORITY: Record<string, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};
export const SCOPE_DEFAULT_PRIORITY = 'Medium';

/** Level badge on the listing cards / rows. */
export const SCOPE_LEVEL_LABELS: Record<string, string> = {
  scope: $localize`:@@audit.scope.scope:Scope`,
  subscope: $localize`:@@audit.scope.subScopeDisplay:Sub Scope`,
};

/** Level badge on the Scope Library dropdown (Add Scope form). */
export const SCOPE_LIBRARY_LEVEL_LABELS: Record<string, string> = {
  scope: $localize`:@@audit.scope.scope:Scope`,
  subscope: $localize`:@@audit.scope.subScopeLibrary:Sub-scope`,
};

/* ── Add/Edit scope form ──────────────────────────────────────────────── */

export const SCOPE_SOURCE_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.scope.createNewScope:Create New Scope`, value: 'fresh' },
  { label: $localize`:@@audit.scope.fromScopeLibrary:From Scope Library`, value: 'library' },
];

/** Type label on the sub-scope accordion headers. */
export const SCOPE_SUBSCOPE_TYPE_LABELS: Record<string, string> = {
  subDivisional: $localize`:@@audit.scope.subDivisionalCompact:SubDivisional`,
  functional: $localize`:@@audit.scope.functional:Functional`,
  independent: $localize`:@@audit.scope.independent:Independent`,
};

/* ── Profile drawer ───────────────────────────────────────────────────── */

export const SCOPE_TYPE_LABELS: Record<string, string> = {
  subDivisional: $localize`:@@audit.scope.subDivisional:Sub-Divisional`,
  departmental: $localize`:@@audit.scope.departmental:Departmental`,
  functional: $localize`:@@audit.scope.functional:Functional`,
  independent: $localize`:@@audit.scope.independent:Independent`,
};

export const SCOPE_AUDIT_FREQUENCY_LABELS: Record<string, string> = {
  quarterly: $localize`:@@audit.scope.quarterly:Quarterly`,
  annually: $localize`:@@audit.scope.annually:Annually`,
  monthly: $localize`:@@audit.scope.monthly:Monthly`,
};

export const SCOPE_MODE_OF_AUDIT_LABELS: Record<string, string> = {
  full: $localize`:@@audit.scope.full:Full`,
  limited: $localize`:@@audit.scope.limited:Limited`,
  thematic: $localize`:@@audit.scope.thematic:Thematic`,
  'follow-up': $localize`:@@audit.scope.followUp:Follow-up`,
  continuous: $localize`:@@audit.scope.continuous:Continuous`,
};

export const SCOPE_SAMPLING_METHODOLOGY_LABELS: Record<string, string> = {
  'risk-based': $localize`:@@audit.scope.riskBased:Risk-Based`,
  random: $localize`:@@audit.scope.random:Random`,
  judgmental: $localize`:@@audit.scope.judgmental:Judgmental`,
  systematic: $localize`:@@audit.scope.systematic:Systematic`,
  stratified: $localize`:@@audit.scope.stratified:Stratified`,
};

export const SCOPE_RISK_RATING_LABELS: Record<string, string> = {
  low: $localize`:@@common.low:Low`,
  medium: $localize`:@@common.medium:Medium`,
  high: $localize`:@@common.high:High`,
  critical: $localize`:@@common.critical:Critical`,
};

/* ── Task form (com/scope-task) ───────────────────────────────────────── */

export const SCOPE_TASK_STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.notStarted:Not Started`, value: 'not-started' },
  { label: $localize`:@@common.inProgress:In Progress`, value: 'in-progress' },
  { label: $localize`:@@common.completed:Completed`, value: 'completed' },
  { label: $localize`:@@common.overdue:Overdue`, value: 'overdue' },
];
export const SCOPE_TASK_DEFAULT_STATUS_LABEL = $localize`:@@common.notStarted:Not Started`;

export const SCOPE_TASK_TYPE_OPTIONS = [
  { label: $localize`:@@audit.scope.scopeRelated:Scope-related`, value: 'scope', icon: 'pi-link' },
  { label: $localize`:@@audit.scope.independent:Independent`, value: 'independent', icon: 'pi-flag' },
];

export const SCOPE_TASK_RFI_SOURCE_OPTIONS = [
  { label: 'New RFI', value: 'new', icon: 'pi-plus-circle' },
  { label: 'From RFI Library', value: 'library', icon: 'pi-book' },
];

export const SCOPE_TASK_CONTROL_RATING_OPTIONS = [
  { label: $localize`:@@audit.scope.strong:Strong`, value: 'strong', icon: 'pi-shield' },
  { label: $localize`:@@audit.scope.moderate:Moderate`, value: 'moderate', icon: 'pi-minus-circle' },
  { label: $localize`:@@audit.scope.weak:Weak`, value: 'weak', icon: 'pi-exclamation-triangle' },
];

export const SCOPE_TASK_RISK_PRIORITY_OPTIONS = [
  { label: $localize`:@@audit.scope.criticalRisk:Critical Risk`, value: 'critical' },
  { label: $localize`:@@audit.scope.highRisk:High Risk`, value: 'high' },
  { label: $localize`:@@audit.scope.mediumRisk:Medium Risk`, value: 'medium' },
  { label: $localize`:@@audit.scope.lowRisk:Low Risk`, value: 'low' },
];

export const SCOPE_TASK_CHECKLIST_OPTIONS = [
  { label: $localize`:@@audit.scope.verifyAuthorizationControls:Verify authorization controls`, value: 'auth_controls' },
  { label: $localize`:@@audit.scope.reviewAccessLogs:Review access logs`, value: 'access_logs' },
  { label: $localize`:@@audit.scope.testPasswordPolicies:Test password policies`, value: 'password_policy' },
  { label: $localize`:@@audit.scope.checkSegregationOfDuties:Check segregation of duties`, value: 'seg_duties' },
  { label: $localize`:@@audit.scope.validateDataRetention:Validate data retention`, value: 'data_retention' },
  { label: $localize`:@@audit.scope.confirmBackupProcedures:Confirm backup procedures`, value: 'backup_procedures' },
  { label: $localize`:@@audit.scope.assessIncidentResponse:Assess incident response`, value: 'incident_response' },
];

/** Mock RFI library entries — replace with the real RFI library when wired up. */
export const SCOPE_TASK_RFI_LIBRARY_OPTIONS = [
  { label: 'RFI-001 — Financial Records Q1', value: 'rfi_001' },
  { label: 'RFI-002 — IT Access Review', value: 'rfi_002' },
  { label: 'RFI-003 — Vendor Contracts', value: 'rfi_003' },
  { label: 'RFI-004 — HR Policy Compliance', value: 'rfi_004' },
];

/** Mock auditor list for the task form — note these ids match AUDITOR_PROFILES keys. */
export const SCOPE_TASK_AUDITOR_OPTIONS = [
  { label: 'Alice Johnson', value: 'alice' },
  { label: 'Bob Smith', value: 'bob' },
  { label: 'Carol White', value: 'carol' },
  { label: 'David Lee', value: 'david' },
];

export const SCOPE_DRAWER_TITLES = { review: $localize`:@@audit.scope.reviewAuditScope:Review Audit Scope`, add: $localize`:@@audit.scope.addAuditScope:Add Audit Scope`, edit: $localize`:@@audit.scope.editAuditScope:Edit Audit Scope`, view: $localize`:@@audit.scope.viewAuditScope:View Audit Scope` } as const;
export const SCOPE_DRAWER_ADD_SUBTITLE = $localize`:@@audit.scope.addDrawerSubtitle:Fill in the details to create a new audit scope`;
export const scopeAuditorCountLabel = (count: number): string => count === 1 ? $localize`:@@audit.scope.oneAuditor:${count}:count: Auditor` : $localize`:@@audit.scope.auditorCount:${count}:count: Auditors`;
export const SCOPE_FILTER_CHIP_LABELS = { companies: $localize`:@@common.company:Company`, divisions: $localize`:@@common.division:Division`, subDivisions: $localize`:@@audit.scope.dept:Dept`, auditors: $localize`:@@common.auditor:Auditor`, statuses: $localize`:@@common.status:Status` } as const;
export const subScopeFallbackName = (index: number): string => $localize`:@@audit.scope.subScopeFallback:Sub-Scope ${index + 1}:number:`;
export const SCOPE_TASK_RISK_PRIORITY_LABELS: Record<string, string> = Object.fromEntries(SCOPE_TASK_RISK_PRIORITY_OPTIONS.map(o => [o.value, o.label]));
export const SCOPE_STATUS_LABELS: Record<string, string> = Object.fromEntries(SCOPE_STATUS_FILTER_OPTIONS.map(o => [o.value, o.label]));
export const scopeFilterChipLabel = (prefix: string, count: number): string => $localize`:@@audit.scope.filterChip:${prefix}:prefix:: ${count}:count:`;
