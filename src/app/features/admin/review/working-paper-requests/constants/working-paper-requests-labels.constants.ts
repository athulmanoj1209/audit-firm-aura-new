import type { RiskLevel, WorkingPaperStatus, WorkingPaperType } from '@/app/features/audits/audit-execution/working-papers/list/working-papers-list.component';
export const WORKING_PAPER_REQUEST_LABELS = {
  TotalPending: 'Total Pending', HighRisk: 'High Risk', MediumRisk: 'Medium Risk', LowRisk: 'Low Risk',
  UnderReview: 'Under Review', ClearFilters: 'Clear filters',
  NoMatchingRequests: 'No working papers pending review match your filters.'
} as const;

export const WORKING_PAPER_REQUEST_RISK_LABELS: Record<RiskLevel, string> = {
  low: $localize`:@@common.low:Low`,
  medium: $localize`:@@common.medium:Medium`,
  high: $localize`:@@common.high:High`,
};

export const WORKING_PAPER_REQUEST_STATUS_LABELS: Record<WorkingPaperStatus, string> = {
  draft: $localize`:@@common.draft:Draft`,
  in_progress: $localize`:@@common.inProgress:In Progress`,
  prepared: $localize`:@@admin.workingPaperRequests.prepared:Prepared`,
  under_review: $localize`:@@admin.workingPaperRequests.underReview:Under Review`,
  reviewed: $localize`:@@admin.workingPaperRequests.reviewed:Reviewed`,
  approved: $localize`:@@common.approved:Approved`,
  reopened: $localize`:@@common.reopened:Reopened`,
};

export const WORKING_PAPER_REQUEST_TYPE_LABELS: Record<WorkingPaperType, string> = {
  lead_schedule: $localize`:@@admin.workingPaperRequests.leadSchedule:Lead Schedule`,
  test_of_controls: $localize`:@@admin.workingPaperRequests.testOfControls:Test of Controls`,
  substantive_test: $localize`:@@admin.workingPaperRequests.substantiveTest:Substantive Test`,
  analytical_review: $localize`:@@admin.workingPaperRequests.analyticalReview:Analytical Review`,
  reconciliation: $localize`:@@admin.workingPaperRequests.reconciliation:Reconciliation`,
  memo: $localize`:@@admin.workingPaperRequests.memorandum:Memorandum`,
  confirmation: $localize`:@@admin.workingPaperRequests.confirmation:Confirmation`,
  other: $localize`:@@common.other:Other`,
};

