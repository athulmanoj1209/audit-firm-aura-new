/**
 * Types for the common Company -> Division -> Sub-Division directory
 * (`ORG_STATIC_DATA` in ../company-org-data.ts).
 *
 * NOTE: `ScopeType`'s 'departmental' value was intentionally left unchanged —
 * it describes an audit scope's breadth (functional / departmental /
 * independent), not the org directory's hierarchy, and other pages (Scope
 * Jobs, etc.) may still compare against the literal string 'departmental'.
 */

export type Industry = 'jewelry' | 'other' | (string & {});

export type SubDivisionType =
  | 'finance'
  | 'human-resources'
  | 'information-technology'
  | 'operations'
  | 'legal-compliance'
  | 'internal-audit'
  | 'risk-management'
  | 'marketing-communications'
  | 'procurement-supply-chain'
  | 'customer-service'
  | 'executive-management'
  | 'administration';

export type EntityStatus = 'active' | 'inactive' | 'pending' | 'archived';
export type RiskRating = 'low' | 'medium' | 'high';
export type RiskStatus = 'open' | 'monitored' | 'closed';
export type ScopeType = 'functional' | 'departmental' | 'independent';
export type SubScopeType = 'substantive' | 'controls';
export type AuditFrequency = 'quarterly' | 'annually' | 'monthly';

/** A single audit task belonging to a Scope or Sub-scope (see `tasks` below). */
export interface OrgTask {
  taskCode: string;
  taskName: string;
}

export interface OrgSubScope {
  subScopeName: string;
  subScopeType: SubScopeType;
  auditFrequency: AuditFrequency;
  riskRating: RiskRating;
  /** Tasks specific to this sub-scope — takes priority over the parent scope's `tasks` when set. */
  tasks?: OrgTask[];
}

export interface OrgSubDivisionScope {
  scopeName: string;
  scopeType: ScopeType;
  auditFrequency: AuditFrequency;
  riskRating: RiskRating;
  subScopes?: OrgSubScope[];
  /** Tasks for this scope — used to populate the Task dropdown when no sub-scope (or a sub-scope with no tasks of its own) is selected. */
  tasks?: OrgTask[];
}

export interface OrgSubDivision {
  subDivisionCode: string;
  subDivisionName: string;
  subDivisionType: SubDivisionType;
  company: string;
  status: EntityStatus;
  riskRating: RiskRating;
  riskStatus: RiskStatus;
  primaryContactPerson: string | null;
  contactEmail: string;
  contactPhone: string;
  description: string;
  subDivisionHead: string | null;
  numberOfEmployees: number;
  operationalSince: string;
  parentSubDivisions: string[];
  scopes: OrgSubDivisionScope[];
  createdAt: string;
}

export interface OrgDivision {
  divisionCode: string;
  divisionName: string;
  hasSubDivision?: boolean;
  /** Division-level scopes — used instead of a sub-division's scopes when `hasSubDivision` is false. */
  scopes?: OrgSubDivisionScope[];
  subDivisions: OrgSubDivision[];
}

export interface OrgCompany {
  id: string;
  companyName: string;
  tag: string;
  color: string;
  industry: Industry;
  divisions: OrgDivision[];
}

export interface OrgOption {
  label: string;
  value: string;
}

/** Anything that carries scopes — a sub-division, or a division with no sub-divisions. */
export type ScopeSource = { scopes?: OrgSubDivisionScope[] };
