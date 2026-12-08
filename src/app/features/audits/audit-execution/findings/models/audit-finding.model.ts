import type { AuditFinding } from '../services/audit-finding.service';

/** Extends AuditFinding with rich profile fields for mock data */
export type RichAuditFinding = AuditFinding & {
  company?:       string;
  division?:      string;
  scope?:         string;
  subscope?:      string;
  taskId?:        string;
  risk?:          string;
  createdAt?:     Date;
  description?:   string;
  /** Whether the finding was raised from Evidence or from an Observation. */
  raisedFrom?:    'evidence' | 'observation' | null;
  evidenceIds?:   string[];
  observationIds?: string[];
  /** Structural stand-in for findings-profile.component.ts's `FindingDocument`
   *  — kept as an inline shape here (rather than importing that type) so this
   *  file doesn't have to guess findings-profile.component.ts's path relative
   *  to its own folder; it matches the same fields either way. */
  documents?: { name: string; size: number; url?: string }[];
};

/** One real {company, division, sub-division, scope, sub-scope} combo of the internal-audit org (see audit-finding-data.ts). */
export interface OrgAssignmentCombo {
  company: string;
  division: string;
  subDivision: string;
  scope: string;
  subscope?: string;
}

export interface FindingKpiSummary {
  total: number;
  open: number;
  closed: number;
  overdue: number;
  repeated: number;
  criticalHighOpen: number;
  closureRatePct: number;
}

export interface SubDivisionStatusBreakdown {
  subDivision: string;
  open: number;
  overdue: number;
  closed: number;
  inProgress: number;
}

/** The level a finding was raised at: a whole division (when the division has
 *  no sub-divisions) or one sub-division of a division. */
export interface FindingUnit {
  division: string;
  /** null when the finding sits on the division itself. */
  subDivision: string | null;
}

export interface FindingUnitStatusBreakdown extends Omit<SubDivisionStatusBreakdown, 'subDivision'> {
  unit: FindingUnit;
}

/** Flat display shape `audit-findings-tab.component.ts`'s table/KPI cards
 *  expect (mirrors that component's own local `FindingRow` interface — kept
 *  here, next to the data it maps, instead of duplicated per caller). */
export interface FindingRowLike {
  id: string;
  finding: string;
  company: string;
  division?: string;
  scope: string;
  subscope?: string;
  subDivision: string;
  severity: string;
  severityClass: string;
  status: string;
  statusClass: string;
  dueDate: string;
  ageDays: number;
  repeated: boolean;
}
