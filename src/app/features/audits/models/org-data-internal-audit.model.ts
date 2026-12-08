/**
 * One real {company, branch, department, scope, subscope} combo in the
 * active internal-audit org — see INTERNAL_AUDIT_ORG_COMBOS /
 * internalAuditOrgFieldsFor in Org-data-internal-audit.ts.
 */
export interface InternalAuditOrgFields {
  company: string;
  branch: string;
  department: string;
  scope: string;
  subscope: string;
}
