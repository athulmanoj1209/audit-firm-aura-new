import { EXECUTION_REQUEST_RISK_RATINGS, EXECUTION_REQUEST_STATUSES, EXECUTION_REQUEST_TYPES, ExecutionRequestDecisionAction, ExecutionRequestDecisionMessage, ExecutionRequestRiskRating, ExecutionRequestStatus, ExecutionRequestType } from "./execution-requests.constants";

export const EXECUTION_REQUEST_LABELS = {
  Finding: 'Finding', Observation: 'Observation', Evidence: 'Evidence', Recommendation: 'Recommendation',
  PendingReview: 'Pending Review', PendingApproval: 'Pending Approval', Submitted: 'Submitted',
  Approved: 'Approved', Rejected: 'Rejected', Critical: 'Critical', High: 'High', Medium: 'Medium', Low: 'Low',
  ClearFilters: 'Clear filters', NoMatchingRequests: 'No execution requests match your filters.'
} as const;

export const EXECUTION_REQUEST_TYPE_LABELS: Record<ExecutionRequestType, string> = {
  [EXECUTION_REQUEST_TYPES.Finding]: $localize`:@@admin.executionRequests.finding:Finding`,
  [EXECUTION_REQUEST_TYPES.Observation]: $localize`:@@admin.executionRequests.observation:Observation`,
  [EXECUTION_REQUEST_TYPES.Evidence]: $localize`:@@admin.executionRequests.evidence:Evidence`,
  [EXECUTION_REQUEST_TYPES.Recommendation]: $localize`:@@admin.executionRequests.recommendation:Recommendation`,
};

export const EXECUTION_REQUEST_STATUS_LABELS: Record<ExecutionRequestStatus, string> = {
  [EXECUTION_REQUEST_STATUSES.PendingReview]: $localize`:@@common.pendingReview:Pending Review`,
  [EXECUTION_REQUEST_STATUSES.PendingApproval]: $localize`:@@admin.executionRequests.pendingApproval:Pending Approval`,
  [EXECUTION_REQUEST_STATUSES.Submitted]: $localize`:@@common.submitted:Submitted`,
  [EXECUTION_REQUEST_STATUSES.Approved]: $localize`:@@common.approved:Approved`,
  [EXECUTION_REQUEST_STATUSES.Rejected]: $localize`:@@common.rejected:Rejected`,
};

export const EXECUTION_REQUEST_RISK_LABELS: Record<ExecutionRequestRiskRating, string> = {
  [EXECUTION_REQUEST_RISK_RATINGS.Critical]: $localize`:@@common.critical:Critical`,
  [EXECUTION_REQUEST_RISK_RATINGS.High]: $localize`:@@common.high:High`,
  [EXECUTION_REQUEST_RISK_RATINGS.Medium]: $localize`:@@common.medium:Medium`,
  [EXECUTION_REQUEST_RISK_RATINGS.Low]: $localize`:@@common.low:Low`,
};

export const EXECUTION_REQUEST_DECISION_MESSAGES: Record<ExecutionRequestType, Record<ExecutionRequestDecisionAction, ExecutionRequestDecisionMessage>> = {
  [EXECUTION_REQUEST_TYPES.Finding]: {
    approve: {
      title: $localize`:@@audit.findings.approvedTitle:Finding Approved`,
      message: $localize`:@@audit.findings.approvedSuccess:The finding has been approved successfully.`,
    },
    reject: {
      title: $localize`:@@audit.findings.rejectedTitle:Finding Rejected`,
      message: $localize`:@@audit.findings.rejectedSuccess:The finding has been rejected and the submitter notified.`,
    },
  },
  [EXECUTION_REQUEST_TYPES.Observation]: {
    approve: {
      title: $localize`:@@audit.observations.approvedTitle:Observation Approved`,
      message: $localize`:@@audit.observations.approvedSuccess:The observation has been approved successfully.`,
    },
    reject: {
      title: $localize`:@@audit.observations.rejectedTitle:Observation Rejected`,
      message: $localize`:@@audit.observations.rejectedSuccess:The observation has been rejected and the submitter notified.`,
    },
  },
  [EXECUTION_REQUEST_TYPES.Evidence]: {
    approve: {
      title: $localize`:@@audit.evidence.evidenceApproved:Evidence Approved`,
      message: $localize`:@@audit.evidence.approvedSuccess:The evidence has been approved successfully.`,
    },
    reject: {
      title: $localize`:@@audit.evidence.evidenceRejected:Evidence Rejected`,
      message: $localize`:@@audit.evidence.rejectedMessage:The evidence has been rejected.`,
    },
  },
  [EXECUTION_REQUEST_TYPES.Recommendation]: {
    approve: {
      title: $localize`:@@audit.recommendations.approvedTitle:Recommendation Approved`,
      message: $localize`:@@audit.recommendations.approvedSuccess:The recommendation has been approved successfully.`,
    },
    reject: {
      title: $localize`:@@audit.recommendations.rejectedTitle:Recommendation Rejected`,
      message: $localize`:@@audit.recommendations.rejectedSuccess:The recommendation has been rejected and the submitter notified.`,
    },
  },
};


