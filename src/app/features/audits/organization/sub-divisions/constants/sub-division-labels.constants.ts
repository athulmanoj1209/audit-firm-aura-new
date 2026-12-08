/* ── Display labels, tag severities & form options for sub-division values ─
 * Keys are the stored values from sub-division.constants.ts. Text is kept
 * exactly as it was inline in the components.
 */

export type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/* ── Form dropdown options (manage/sub-division.component) ───────────── */

export const SUB_DIVISION_FORM_STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.active:Active`, value: 'active' },
  { label: $localize`:@@common.inactive:Inactive`, value: 'inactive' },
];

export const SUB_DIVISION_RISK_RATING_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.low:Low`, value: 'low' },
  { label: $localize`:@@common.medium:Medium`, value: 'medium' },
  { label: $localize`:@@common.high:High`, value: 'high' },
];

export const SUB_DIVISION_RISK_STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.open:Open`, value: 'open' },
  { label: $localize`:@@audit.subDivisionOrganization.monitored:Monitored`, value: 'monitored' },
  { label: $localize`:@@common.closed:Closed`, value: 'closed' },
];

/** Same options as the division form's Audit Status dropdown (AUDIT_STATUS_OPTIONS in division-static-data.ts). */
export const SUB_DIVISION_AUDIT_PROGRESS_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.divisionOrganization.notPlanned:Not Planned`, value: 'not_planned' },
  { label: $localize`:@@common.inProgress:In Progress`, value: 'in_progress' },
  { label: $localize`:@@common.completed:Completed`, value: 'completed' },
];

/* ── Status ───────────────────────────────────────────────────────────── */

export const SUB_DIVISION_STATUS_LABELS: Record<string, string> = {
  active: $localize`:@@common.active:Active`,
  inactive: $localize`:@@common.inactive:Inactive`,
  archived: $localize`:@@audit.subDivisionOrganization.archived:Archived`,
  pending: $localize`:@@audit.subDivisionOrganization.pending:Pending`,
  pending_approval: $localize`:@@audit.subDivisionOrganization.pendingApproval:Pending Approval`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

export const SUB_DIVISION_STATUS_SEVERITY: Record<string, TagSeverity> = {
  active: 'success',
  pending: 'warn',
  pending_approval: 'warn',
  approved: 'success',
  rejected: 'danger',
  inactive: 'secondary',
  archived: 'secondary',
};

/** Approval-workflow status labels — used on the profile drawer. */
export const SUB_DIVISION_AUDIT_STATUS_LABELS: Record<string, string> = {
  archived: $localize`:@@audit.subDivisionOrganization.archived:Archived`,
  pending: $localize`:@@audit.subDivisionOrganization.pending:Pending`,
  pending_approval: $localize`:@@audit.subDivisionOrganization.pendingApproval:Pending Approval`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

export const SUB_DIVISION_AUDIT_STATUS_SEVERITY: Record<string, TagSeverity> = {
  archived: 'secondary',
  pending: 'info',
  pending_approval: 'warn',
  approved: 'success',
  rejected: 'danger',
};

/* ── Risk ─────────────────────────────────────────────────────────────── */

export const SUB_DIVISION_RISK_RATING_LABELS: Record<string, string> = {
  low: $localize`:@@common.low:Low`,
  medium: $localize`:@@common.medium:Medium`,
  high: $localize`:@@common.high:High`,
  critical: $localize`:@@common.critical:Critical`,
};

export const SUB_DIVISION_RISK_RATING_SEVERITY: Record<string, TagSeverity> = {
  low: 'success',
  medium: 'warn',
  high: 'danger',
};

export const SUB_DIVISION_RISK_STATUS_LABELS: Record<string, string> = {
  open: $localize`:@@common.open:Open`,
  closed: $localize`:@@common.closed:Closed`,
  monitored: $localize`:@@audit.subDivisionOrganization.monitored:Monitored`,
};

export const SUB_DIVISION_RISK_STATUS_SEVERITY: Record<string, TagSeverity> = {
  open: 'danger',
  monitored: 'warn',
  closed: 'success',
};

/* ── Department type (when Sub-Division Type is Department) ───────────── */

/** Includes 'compliance' / 'consumer-protection', which exist in seed data but not in the dropdown. */
export const SUB_DIVISION_DEPARTMENT_TYPE_LABELS: Record<string, string> = {
  finance: $localize`:@@audit.subDivisionOrganization.department.finance:Finance`,
  'human-resources': $localize`:@@audit.subDivisionOrganization.department.humanResources:Human Resources`,
  'information-technology': $localize`:@@audit.subDivisionOrganization.department.informationTechnology:Information Technology`,
  operations: $localize`:@@audit.subDivisionOrganization.department.operations:Operations`,
  'legal-compliance': $localize`:@@audit.subDivisionOrganization.department.legalCompliance:Legal & Compliance`,
  'internal-audit': $localize`:@@audit.subDivisionOrganization.department.internalAudit:Internal Audit`,
  'risk-management': $localize`:@@audit.subDivisionOrganization.department.riskManagement:Risk Management`,
  'marketing-communications': $localize`:@@audit.subDivisionOrganization.department.marketingCommunications:Marketing & Communications`,
  'procurement-supply-chain': $localize`:@@audit.subDivisionOrganization.department.procurementSupplyChain:Procurement & Supply Chain`,
  'customer-service': $localize`:@@audit.subDivisionOrganization.department.customerService:Customer Service`,
  'executive-management': $localize`:@@audit.subDivisionOrganization.department.executiveManagement:Executive Management`,
  administration: $localize`:@@audit.subDivisionOrganization.department.administration:Administration`,
  compliance: $localize`:@@audit.subDivisionOrganization.department.compliance:Compliance`,
  'consumer-protection': $localize`:@@audit.subDivisionOrganization.department.consumerProtection:Consumer Protection`,
};

/* ── Scopes shown on the profile drawer ───────────────────────────────── */

export const SUB_DIVISION_SCOPE_TYPE_LABELS: Record<string, string> = {
  subDivisional: $localize`:@@audit.subDivisionOrganization.subDivisional:Sub-Divisional`,
  functional: $localize`:@@audit.subDivisionOrganization.functional:Functional`,
  independent: $localize`:@@audit.subDivisionOrganization.independent:Independent`,
};

export const SUB_DIVISION_AUDIT_FREQUENCY_LABELS: Record<string, string> = {
  quarterly: $localize`:@@audit.subDivisionOrganization.quarterly:Quarterly`,
  annually: $localize`:@@audit.subDivisionOrganization.annually:Annually`,
  monthly: $localize`:@@audit.subDivisionOrganization.monthly:Monthly`,
};

export const SUB_DIVISION_AUDIT_FREQUENCY_SEVERITY: Record<string, TagSeverity> = {
  monthly: 'success',
  quarterly: 'info',
  annually: 'warn',
};

export const SUB_DIVISION_DRAWER_TITLES = {
  add: $localize`:@@audit.subDivisionOrganization.addNewSubDivision:Add New Sub-Division`,
  edit: $localize`:@@audit.subDivisionOrganization.editSubDivision:Edit Sub-Division`,
} as const;

export const SUB_DIVISION_DRAWER_SUBTITLES = {
  add: $localize`:@@audit.subDivisionOrganization.addSubtitle:Fill in the details to create a new sub-division`,
  edit: $localize`:@@audit.subDivisionOrganization.editSubtitle:Update the sub-division information below`,
} as const;

export const SUB_DIVISION_SUBMIT_LABELS = {
  add: $localize`:@@common.submit:Submit`,
  edit: $localize`:@@audit.subDivisionOrganization.saveChanges:Save Changes`,
} as const;

export const SUB_DIVISION_CARD_STATUS_FALLBACK = $localize`:@@audit.subDivisionOrganization.pending:Pending`;