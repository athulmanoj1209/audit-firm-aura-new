/* ── User-facing text for the recommendation module ───────────────────── */

export const RECOMMENDATION_TOAST_MESSAGES = {
  Approved: $localize`:@@audit.recommendations.approvedMessage:The recommendation has been approved successfully.`,
  ApprovedTitle: $localize`:@@audit.recommendations.approvedTitle:Recommendation Approved`,
  Rejected: $localize`:@@audit.recommendations.rejectedMessage:The recommendation has been rejected and the submitter notified.`,
  RejectedTitle: $localize`:@@audit.recommendations.rejectedTitle:Recommendation Rejected`,
  Created: $localize`:@@audit.recommendations.createdMessage:New recommendation has been successfully added.`,
  CreatedTitle: $localize`:@@audit.recommendations.createdTitle:Recommendation Created`,
  Updated: $localize`:@@audit.recommendations.updatedMessage:Recommendation details have been successfully updated.`,
  UpdatedTitle: $localize`:@@audit.recommendations.updatedTitle:Recommendation Updated`,
} as const;

export const RECOMMENDATION_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.recommendations.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.recommendations.confirmApprovalMessage:Are you sure you want to approve this recommendation? This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.recommendations.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.recommendations.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.recommendations.confirmRejectionMessage:Are you sure you want to reject this recommendation? The submitter will be notified.`,
    confirmLabel: $localize`:@@audit.recommendations.yesReject:Yes, Reject`,
  },
} as const;

/** Add / Edit / Review Recommendation drawer header copy, by mode. */
export const RECOMMENDATION_DRAWER_HEADERS = {
  Create: { Title: 'Add Recommendation', Subtitle: 'Define a remediation action for an audit observation' },
  Edit: { Title: 'Edit Recommendation', Subtitle: 'Update recommendation details' },
  Approve: { Title: 'Review Recommendation', Subtitle: 'Edit recommendation details, add your notes and approve or reject' },
} as const;

export const RECOMMENDATION_SUBMIT_LABELS = {
  Create: $localize`:@@audit.recommendations.addRecommendationUppercase:ADD RECOMMENDATION`,
  Edit: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const RECOMMENDATION_FORM_ERRORS = {
  ApproverNotesRequired: $localize`:@@audit.recommendations.approverNotesRequired:Approver notes are required when rejecting a recommendation.`,
} as const;

export const RECOMMENDATION_FORM_PLACEHOLDERS = {
  Division: $localize`:@@audit.recommendations.selectDivision:Select division`,
  CompanyFirst: $localize`:@@audit.recommendations.selectCompanyFirst:Select a company first`,
  SubDivision: $localize`:@@audit.recommendations.selectSubDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.recommendations.selectDivisionFirst:Select a division first`,
  NoSubDivisions: $localize`:@@audit.recommendations.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

export const RECOMMENDATION_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.recommendations.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.recommendations.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Activate / deactivate tooltips on the list and grid. */
export const RECOMMENDATION_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

/* ── Profile drawer due-date wording ──────────────────────────────────── */

export const RECOMMENDATION_DUE_LABELS = {
  Overdue: $localize`:@@audit.recommendations.overdue:Overdue`,
  PastDue: $localize`:@@audit.recommendations.pastDue:Past Due`,
  DaysRemaining: $localize`:@@audit.recommendations.daysRemaining:Days Remaining`,
} as const;

export const daysLabel = (days: number): string =>
  days === 1
    ? $localize`:@@audit.recommendations.oneDay:${days}:count: day`
    : $localize`:@@audit.recommendations.days:${days}:count: days`;

export const overdueByLabel = (days: number): string =>
  days === 1
    ? $localize`:@@audit.recommendations.overdueByOneDay:Overdue by ${days}:count: day`
    : $localize`:@@audit.recommendations.overdueByDays:Overdue by ${days}:count: days`;

export const recommendationOverdueMessage = (days: number): string =>
  days === 1
    ? $localize`:@@audit.recommendations.overdueOneDay:This recommendation is overdue by ${days}:count: day.`
    : $localize`:@@audit.recommendations.overdueDays:This recommendation is overdue by ${days}:count: days.`;

export const RECOMMENDATION_FIELD_LABELS = {
  Title: $localize`:@@common.title:Title`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  Finding: $localize`:@@audit.recommendations.finding:Finding`,
  Priority: $localize`:@@audit.recommendations.priority:Priority`,
  Status: $localize`:@@common.status:Status`,
  AssignedTo: $localize`:@@audit.recommendations.assignedTo:Assigned To`,
  DueDate: $localize`:@@common.dueDate:Due Date`,
  Description: $localize`:@@common.description:Description`,
} as const;

export const RECOMMENDATION_FIELD_LABEL_BY_CONTROL: Record<string, string> = {
  title: RECOMMENDATION_FIELD_LABELS.Title,
  subDivision: RECOMMENDATION_FIELD_LABELS.SubDivision,
  findingId: RECOMMENDATION_FIELD_LABELS.Finding,
  priority: RECOMMENDATION_FIELD_LABELS.Priority,
  status: RECOMMENDATION_FIELD_LABELS.Status,
  assignedTo: RECOMMENDATION_FIELD_LABELS.AssignedTo,
  dueDate: RECOMMENDATION_FIELD_LABELS.DueDate,
  description: RECOMMENDATION_FIELD_LABELS.Description,
};

export const recommendationAssignedToLabel = (name: string): string =>
  $localize`:@@audit.recommendations.assignedToName:Assigned to ${name}:name:`;
