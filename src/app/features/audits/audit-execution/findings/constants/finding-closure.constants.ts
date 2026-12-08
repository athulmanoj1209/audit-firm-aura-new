/* ── Finding closure drawer: value sets, options, limits & copy ─────────── */

import { FindingStatuses, type FindingStatus } from './findings.constants';

export const FindingClosureTypes = {
  Remediated: 'remediated',
  RiskAccepted: 'risk-accepted',
  NotApplicable: 'not-applicable',
  Superseded: 'superseded',
} as const;
export type FindingClosureType = typeof FindingClosureTypes[keyof typeof FindingClosureTypes];

export interface FindingClosureTypeOption {
  value: FindingClosureType;
  label: string;
  desc: string;
  icon: string;
}

export const FINDING_CLOSURE_TYPE_OPTIONS: FindingClosureTypeOption[] = [
  {
    value: FindingClosureTypes.Remediated,
    label: $localize`:@@audit.findings.closure.type.remediated:Remediated`,
    desc: $localize`:@@audit.findings.closure.type.remediatedDesc:Controls fixed and verified`,
    icon: 'pi-check-circle',
  },
  {
    value: FindingClosureTypes.RiskAccepted,
    label: $localize`:@@audit.findings.closure.type.riskAccepted:Risk Accepted`,
    desc: $localize`:@@audit.findings.closure.type.riskAcceptedDesc:Management accepts residual risk`,
    icon: 'pi-exclamation-triangle',
  },
  {
    value: FindingClosureTypes.NotApplicable,
    label: $localize`:@@audit.findings.closure.type.notApplicable:Not Applicable`,
    desc: $localize`:@@audit.findings.closure.type.notApplicableDesc:Process retired or out of scope`,
    icon: 'pi-minus-circle',
  },
  {
    value: FindingClosureTypes.Superseded,
    label: $localize`:@@audit.findings.closure.type.superseded:Superseded`,
    desc: $localize`:@@audit.findings.closure.type.supersededDesc:Merged into another finding`,
    icon: 'pi-replay',
  },
];

export const FINDING_CLOSURE_TYPE_LABELS: Record<FindingClosureType, string> =
  Object.fromEntries(FINDING_CLOSURE_TYPE_OPTIONS.map(o => [o.value, o.label])) as Record<FindingClosureType, string>;

/** Closure types where at least one evidence file is mandatory. */
export const EVIDENCE_REQUIRED_CLOSURE_TYPES: FindingClosureType[] = [
  FindingClosureTypes.Remediated,
  FindingClosureTypes.RiskAccepted,
];

export const FINDING_VERIFICATION_METHOD_OPTIONS: { label: string; value: string }[] = [
  { label: $localize`:@@audit.findings.closure.method.reperformance:Re-performance`,             value: 'reperformance' },
  { label: $localize`:@@audit.findings.closure.method.sampleTesting:Sample testing`,             value: 'sample-testing' },
  { label: $localize`:@@audit.findings.closure.method.inspection:Inspection of evidence`,        value: 'inspection' },
  { label: $localize`:@@audit.findings.closure.method.observation:Observation / walkthrough`,    value: 'observation' },
  { label: $localize`:@@audit.findings.closure.method.inquiry:Inquiry with corroboration`,       value: 'inquiry' },
];

/** Statuses that can still be closed (everything except already-resolved ones). */
export const CLOSABLE_FINDING_STATUSES: FindingStatus[] = [
  FindingStatuses.Open,
  FindingStatuses.InProgress,
  FindingStatuses.Responded,
  FindingStatuses.Verified,
  FindingStatuses.Overdue,
  FindingStatuses.Escalated,
];

/**
 * Order of the drawer's "Locate finding" dropdowns. Each value is also the
 * matching field name on RichAuditFinding.
 */
export const FINDING_CLOSURE_ORG_LEVELS = ['company', 'division', 'subDivision', 'scope', 'subscope'] as const;
export type FindingClosureOrgLevel = typeof FINDING_CLOSURE_ORG_LEVELS[number];

export const FINDING_CLOSURE_PLACEHOLDERS = {
  Company: $localize`:@@audit.findings.closure.placeholder.company:Select company`,
  AllSubscopes: $localize`:@@audit.findings.closure.placeholder.allSubscopes:All sub-scopes`,
  Finding: $localize`:@@audit.findings.closure.placeholder.finding:Select finding`,
  ScopeFirst: $localize`:@@audit.findings.closure.placeholder.scopeFirst:Select a scope first`,
} as const;

export const FINDING_CLOSURE_LIMITS = {
  RemarksMax: 1000,
  /** Latest review date for a risk acceptance, in months from today. */
  RiskReviewMaxMonths: 12,
} as const;

export const FINDING_CLOSURE_RESULT_TYPE = 'finding-closure' as const;

/* ── Copy ─────────────────────────────────────────────────────────────── */

export const FINDING_CLOSURE_ERRORS = {
  Company: $localize`:@@audit.findings.closure.error.company:Select a company.`,
  Division: $localize`:@@audit.findings.closure.error.division:Select a division.`,
  SubDivision: $localize`:@@audit.findings.closure.error.subDivision:Select a sub-division.`,
  Scope: $localize`:@@audit.findings.closure.error.scope:Select a scope.`,
  Finding: $localize`:@@audit.findings.closure.error.finding:Select the finding you want to close.`,
  ClosureType: $localize`:@@audit.findings.closure.error.closureType:Select a closure type.`,
  VerificationMethod: $localize`:@@audit.findings.closure.error.verificationMethod:Select how the fix was verified.`,
  VerifiedOn: $localize`:@@audit.findings.closure.error.verifiedOn:Enter the date it was verified.`,
  AcceptedBy: $localize`:@@audit.findings.closure.error.acceptedBy:Select who accepted the risk.`,
  ReviewDate: $localize`:@@audit.findings.closure.error.reviewDate:Enter a review date within the next 12 months.`,
  SupersededBy: $localize`:@@audit.findings.closure.error.supersededBy:Select the finding that replaces this one.`,
  Evidence: $localize`:@@audit.findings.closure.error.evidence:Attach at least one evidence file.`,
  RemarksRequired: $localize`:@@audit.findings.closure.error.remarksRequired:Closure remarks are required.`,
  RemarksMax: $localize`:@@audit.findings.closure.error.remarksMax:Keep remarks under ${FINDING_CLOSURE_LIMITS.RemarksMax}:max: characters.`,
} as const;

export const FINDING_CLOSURE_TOAST = {
  Title: $localize`:@@audit.findings.closure.toastTitle:Finding Closed`,
  detail: (id: string, type: string): string =>
    $localize`:@@audit.findings.closure.toastDetail:${id}:id: was closed as ${type}:type:.`,
} as const;

export const findingMatchCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.findings.closure.matchCountOne:1 open finding`
    : $localize`:@@audit.findings.closure.matchCountMany:${count}:count: open findings`;

/** Why the selected finding cannot be closed yet (linked risks still open). */
export const findingClosureRisksBlockedNote = (risks: number): string =>
  $localize`:@@audit.findings.closure.risksBlocked:${risks}:risks: risk(s) linked to this finding are still open. Close them in the Risk Register first.`;

export const findingClosureRiskCountLabel = (total: number, open: number): string =>
  $localize`:@@audit.findings.closure.riskCount:${total}:total: risks · ${open}:open: open`;

export const FINDING_CLOSURE_NOT_VERIFIED_NOTE =
  $localize`:@@audit.findings.closure.notVerifiedNote:This finding has not been verified yet. Closing it now skips the verification step.`;
