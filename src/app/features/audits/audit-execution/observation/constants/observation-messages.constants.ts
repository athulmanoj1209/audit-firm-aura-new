/* ── User-facing text for the observation module ──────────────────────── */

export const OBSERVATION_CONFIRM_DIALOGS = {
  Approve: {
    title: $localize`:@@audit.observations.confirmApproval:Confirm Approval`,
    message: $localize`:@@audit.observations.confirmApprovalMessage:Are you sure you want to approve this observation? This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.observations.yesApprove:Yes, Approve`,
  },
  Reject: {
    title: $localize`:@@audit.observations.confirmRejection:Confirm Rejection`,
    message: $localize`:@@audit.observations.confirmRejectionMessage:Are you sure you want to reject this observation? The submitter will be notified.`,
    confirmLabel: $localize`:@@audit.observations.yesReject:Yes, Reject`,
  },
} as const;

/** Add / Edit / Review Observation drawer header copy, by mode. */
export const OBSERVATION_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.observations.addObservation:Add Observation`,
    Subtitle: $localize`:@@audit.observations.addObservationSubtitle:Record an auditor observation linked to evidence`,
  },
  Edit: {
    Title: $localize`:@@audit.observations.editObservation:Edit Observation`,
    Subtitle: $localize`:@@audit.observations.editObservationSubtitle:Update observation details`,
  },
  Approve: {
    Title: $localize`:@@audit.observations.reviewObservation:Review Observation`,
    Subtitle: $localize`:@@audit.observations.reviewObservationSubtitle:Edit observation details, add your notes and approve or reject`,
  },
} as const;

export const OBSERVATION_SUBMIT_LABELS = {
  Create: $localize`:@@audit.observations.addObservationUppercase:ADD OBSERVATION`,
  Edit: $localize`:@@audit.observations.updateObservationUppercase:UPDATE OBSERVATION`,
} as const;

export const OBSERVATION_FORM_ERRORS = {
  ApproverNotesRequired: $localize`:@@audit.observations.approverNotesRequired:Approver notes are required when rejecting an observation.`,
} as const;

export const OBSERVATION_FORM_PLACEHOLDERS = {
  Division: $localize`:@@audit.observations.selectDivision:Select division`,
  CompanyFirst: $localize`:@@audit.observations.selectCompanyFirst:Select a company first`,
  SubDivision: $localize`:@@audit.observations.selectSubDivision:Select sub-division`,
  DivisionFirst: $localize`:@@audit.observations.selectDivisionFirst:Select a division first`,
  NoSubDivisions: $localize`:@@audit.observations.noSubDivisionsForDivision:No sub-divisions for this division`,
  Scope: $localize`:@@audit.observations.selectScope:Select scope`,
  SubDivisionFirst: $localize`:@@audit.observations.selectSubDivisionFirst:Select a sub-division first`,
  Subscope: $localize`:@@audit.observations.selectSubScope:Select sub-scope`,
  ScopeFirst: $localize`:@@audit.observations.selectScopeFirst:Select a scope first`,
  NoSubscopes: $localize`:@@audit.observations.noSubScopesForScope:No sub-scopes for this scope`,
  Task: $localize`:@@audit.observations.selectTask:Select task`,
} as const;

export const OBSERVATION_SUB_DIVISION_FILTER_PLACEHOLDERS = {
  All: $localize`:@@audit.observations.allSubDivisions:All sub-divisions`,
  None: $localize`:@@audit.observations.noSubDivisionsForDivision:No sub-divisions for this division`,
} as const;

/** Activate / deactivate tooltips on the list and grid. */
export const OBSERVATION_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  ActivateAria: $localize`:@@audit.observations.activateObservation:Activate observation`,
  DeactivateAria: $localize`:@@audit.observations.deactivateObservation:Deactivate observation`,
} as const;

export const OBSERVATION_NO_RESULTS = $localize`:@@common.noResults:No results`;

export const pageRangeLabel = (start: number, end: number, total: number): string => 
  $localize`:@@audit.observations.paginationLabel:Showing ${start}:start:–${end}:end: of ${total}:total:`;
