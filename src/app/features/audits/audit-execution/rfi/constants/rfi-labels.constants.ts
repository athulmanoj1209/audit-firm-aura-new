/* ── Display labels, tag severities & form options for RFI values ────────
 * Text is kept exactly as it was inline in the components.
 */

export type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/* ── Workflow status ──────────────────────────────────────────────────── */

export const RFI_STATUS_FILTER_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@common.pending:Pending`, value: 'pending' },
  { label: $localize`:@@common.overdue:Overdue`, value: 'overdue' },
  { label: $localize`:@@common.underReview:Under Review`, value: 'under-review' },
  { label: $localize`:@@common.completed:Completed`, value: 'completed' },
  { label: $localize`:@@audit.rfi.reopened:Reopened`, value: 'reopened' },
];

/** Status badge colour. Anything not listed (Pending) uses RFI_STATUS_DEFAULT_SEVERITY. */
export const RFI_STATUS_SEVERITY: Record<string, TagSeverity> = {
  'completed': 'success',
  'under-review': 'secondary',
  'overdue': 'danger',
  'reopened': 'danger',
};
export const RFI_STATUS_DEFAULT_SEVERITY: TagSeverity = 'warn';

/** Status badge text. Anything not listed uses RFI_STATUS_DEFAULT_LABEL. */
export const RFI_STATUS_LABELS: Record<string, string> =
  Object.fromEntries(RFI_STATUS_FILTER_OPTIONS.map(option => [option.value, option.label,]));
export const RFI_STATUS_DEFAULT_LABEL = 'Pending';

/* ── Client response status ───────────────────────────────────────────── */

/** Response badge colour. Anything not listed (pending) uses RFI_RESPONSE_STATUS_DEFAULT_SEVERITY. */
export const RFI_RESPONSE_STATUS_SEVERITY: Record<string, TagSeverity> = {
  accepted: 'success',
  rejected: 'danger',
};
export const RFI_RESPONSE_STATUS_DEFAULT_SEVERITY: TagSeverity = 'info';

export const RFI_RESPONSE_STATUS_LABELS: Record<string, string> = {
  accepted: $localize`:@@common.accepted:Accepted`,
  rejected: $localize`:@@common.rejected:Rejected`,
};
export const RFI_RESPONSE_STATUS_DEFAULT_LABEL = $localize`:@@common.pendingReview:Pending Review`;

/* ── Listing KPI cards ────────────────────────────────────────────────── */

export const RFI_KPI_CARDS = {
  Total: { label: $localize`:@@audit.rfi.totalRfis:Total RFIs`, icon: 'pi pi-folder-open', accent: '' },
  Pending: { label: $localize`:@@common.pending:Pending`, icon: 'pi pi-clock', accent: 'warning' },
  Overdue: { label: $localize`:@@common.overdue:Overdue`, icon: 'pi pi-exclamation-circle', accent: 'danger' },
  UnderReview: { label: $localize`:@@common.underReview:Under Review`, icon: 'pi pi-eye', accent: 'muted' },
  Completed: { label: $localize`:@@common.completed:Completed`, icon: 'pi pi-check-circle', accent: 'success' },
  Reopened: { label: $localize`:@@audit.rfi.reopened:Reopened`, icon: 'pi pi-refresh', accent: 'warning' },
} as const;

/* ── Add RFI form ─────────────────────────────────────────────────────── */

export const RFI_SOURCE_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.rfi.createNewRfi:Create New RFI`, value: 'fresh' },
  { label: $localize`:@@audit.rfi.fromRfiLibrary:From RFI Library`, value: 'library' },
];

/** Mock RFI owner list — replace with the real client users when wired up. */
export const RFI_OWNER_OPTIONS: { label: string; value: string }[] = [
  { label: 'John Mathew', value: 'john-mathew' },
  { label: 'Akhil Raj', value: 'akhil-raj' },
  { label: 'Sneha Nair', value: 'sneha-nair' },
  { label: 'Fathima Noor', value: 'fathima-noor' },
];

/** Label of the first tab on each drawer. */
export const RFI_TAB_LABELS = {
  Add: $localize`:@@audit.rfi.newRfiTab:New RFI`,
  View: $localize`:@@audit.rfi.viewRfi:View RFI`,
} as const;
export const RFI_REFERENCE_DOC_DESCRIPTIONS = {
  AuditTheory: $localize`:@@audit.rfi.auditTheoryDocumentDescription:Business Requirements Document detailing audit theory and engagement methodology`,
  AuraBrd: $localize`:@@audit.rfi.auraBrdDocumentDescription:Cygnus AURA platform Business Requirements Document — January 2026 release baseline`,
} as const;
export const RFI_FILTER_CHIP_LABELS = {
  companies: $localize`:@@common.company:Company`,
  divisions: $localize`:@@common.division:Division`,
  subDivisions: $localize`:@@audit.rfi.departmentShort:Dept`,
  scopes: $localize`:@@common.scope:Scope`,
  subScopes: $localize`:@@common.subScope:Sub-Scope`,
  owners: $localize`:@@audit.rfi.owner:Owner`,
  statuses: $localize`:@@common.status:Status`,
} as const;

export const RFI_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  ActivateRfi: $localize`:@@audit.rfi.activateRfi:Activate RFI`,
  DeactivateRfi: $localize`:@@audit.rfi.deactivateRfi:Deactivate RFI`,
} as const;

export const RFI_BASIS_LABELS = {
  SubDivisionLevel: $localize`:@@audit.rfi.subDivisionLevel:Sub-Division level`,
  DivisionLevel: $localize`:@@audit.rfi.divisionLevel:Division level`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
  Division: $localize`:@@common.division:Division`,
} as const;

export const RFI_PROFILE_LABELS = {
  NoAnswerProvided: $localize`:@@audit.rfi.noAnswerProvided:No answer provided`,
} as const;

