import type { ObservationStatus, RiskRating } from '../constants/observation.constants';

export interface Observation {
  id: string;
  title: string;
  description: string;
  riskRating: RiskRating;
  scope: string;
  subscope: string;
  taskId: string;
  findingTitle: string;
  evidenceIds: string[];
  status: ObservationStatus;
  auditor: string;
  createdDate: Date;
  company: string;
  division: string;
  subDivision: string;
  isActive?: boolean;
}

/** One real {division, sub-division, scope, subscope} combo of the active org's audit-scope catalog. */
export interface OrgScopeCombo {
  divisionName: string;
  subDivisionName: string;
  scope: string;
  subscope: string;
}
