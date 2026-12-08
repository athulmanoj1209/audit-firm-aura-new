export const ExecutionRequestViewModes = { Grid: 'grid', List: 'list' } as const;
export type ExecutionRequestViewMode = (typeof ExecutionRequestViewModes)[keyof typeof ExecutionRequestViewModes];

export const EXECUTION_REQUEST_TYPES = {
  Finding: 'finding', Observation: 'observation', Evidence: 'evidence', Recommendation: 'recommendation'
} as const;
export type ExecutionRequestType = typeof EXECUTION_REQUEST_TYPES[keyof typeof EXECUTION_REQUEST_TYPES];

export const EXECUTION_REQUEST_STATUSES = {
  PendingReview: 'pending_review', PendingApproval: 'pending_approval', Submitted: 'submitted', Approved: 'approved', Rejected: 'rejected'
} as const;
export type ExecutionRequestStatus = typeof EXECUTION_REQUEST_STATUSES[keyof typeof EXECUTION_REQUEST_STATUSES];

export const EXECUTION_REQUEST_RISK_RATINGS = {
  Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low'
} as const;
export type ExecutionRequestRiskRating = typeof EXECUTION_REQUEST_RISK_RATINGS[keyof typeof EXECUTION_REQUEST_RISK_RATINGS];

export const EXECUTION_REQUEST_PAGE_SIZE = 8;
export const EXECUTION_REQUEST_PAGE_SIZE_OPTIONS: number[] = [8, 25, 50, 100];

export const EXECUTION_REQUEST_TYPE_ICONS: Record<ExecutionRequestType, string> = {
  [EXECUTION_REQUEST_TYPES.Finding]: 'pi-flag',
  [EXECUTION_REQUEST_TYPES.Observation]: 'pi-eye',
  [EXECUTION_REQUEST_TYPES.Evidence]: 'pi-paperclip',
  [EXECUTION_REQUEST_TYPES.Recommendation]: 'pi-check-square',
};

export type ExecutionRequestDecisionAction = 'approve' | 'reject';
export interface ExecutionRequestDecisionMessage {
  title: string;
  message: string;
}

