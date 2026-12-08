import { RISK_REQUEST_RATINGS, RiskRequestCategories, type RiskRequestCategory, type RiskRequestRating } from './risk-requests.constants';
export const RISK_REQUEST_LABELS = {
  TotalPending: 'Total Pending', Critical: 'Critical', High: 'High', Medium: 'Medium', Low: 'Low',
  ClearFilters: 'Clear filters', NoMatchingRequests: 'No pending risks match your filters.'
} as const;

export const RISK_REQUEST_RATING_LABELS: Record<RiskRequestRating, string> = {
  [RISK_REQUEST_RATINGS.Critical]: $localize`:@@common.critical:Critical`,
  [RISK_REQUEST_RATINGS.High]: $localize`:@@common.high:High`,
  [RISK_REQUEST_RATINGS.Medium]: $localize`:@@common.medium:Medium`,
  [RISK_REQUEST_RATINGS.Low]: $localize`:@@common.low:Low`,
};
export const RISK_REQUEST_CATEGORY_LABELS: Record<RiskRequestCategory, string> = {
  [RiskRequestCategories.Operational]: $localize`:@@admin.riskRequests.operational:Operational`,
  [RiskRequestCategories.Financial]: $localize`:@@admin.riskRequests.financial:Financial`,
  [RiskRequestCategories.Compliance]: $localize`:@@admin.riskRequests.compliance:Compliance`,
  [RiskRequestCategories.Strategic]: $localize`:@@admin.riskRequests.strategic:Strategic`,
  [RiskRequestCategories.ItCyber]: $localize`:@@admin.riskRequests.itCyber:IT / Cyber`,
  [RiskRequestCategories.Reputational]: $localize`:@@admin.riskRequests.reputational:Reputational`,
  [RiskRequestCategories.Legal]: $localize`:@@admin.riskRequests.legal:Legal`,
};

export const RISK_REQUEST_STATUS_LABELS: Record<string, string> = {
  pending: $localize`:@@common.pending:Pending`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

