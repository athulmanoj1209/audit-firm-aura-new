/* ── Display labels, tag severities & form options for scope library values ─
 * Text is kept exactly as it was inline in the components.
 */

import type { Framework, RiskCategory, ScopeLevel } from '../models/scope-library-list.model';

export type ScopeLibraryTagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

/** Risk category badge colour. Unknown categories use SCOPE_LIBRARY_RISK_CATEGORY_DEFAULT_SEVERITY. */
export const SCOPE_LIBRARY_RISK_CATEGORY_SEVERITY: Record<string, ScopeLibraryTagSeverity> = {
  'Access Management': 'info',
  'Change Management': 'contrast',
  'Vendor Risk': 'warn',
  'Financial Risk': 'success',
  'Operational Risk': 'info',
  'Compliance Risk': 'danger',
  'IT General Controls': 'secondary',
  'Data Privacy': 'warn',
  'Business Continuity': 'success',
  'Fraud Risk': 'danger',
};
export const SCOPE_LIBRARY_RISK_CATEGORY_DEFAULT_SEVERITY: ScopeLibraryTagSeverity = 'secondary';

export const SCOPE_LIBRARY_STATUS_SEVERITY: Record<string, 'success' | 'warn' | 'danger'> = {
  pending_review: 'warn',
  approved: 'success',
  rejected: 'danger',
};

export const SCOPE_LIBRARY_STATUS_LABELS: Record<string, string> = {
  pending_review: $localize`:@@common.pendingReview:Pending Review`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

/* ── Add/Edit drawer ──────────────────────────────────────────────────── */

export const SCOPE_LIBRARY_RISK_CATEGORY_OPTIONS: { label: string; value: RiskCategory }[] = [
  { label: $localize`:@@audit.scopeLibrary.accessManagement:Access Management`, value: 'Access Management' },
  { label: $localize`:@@audit.scopeLibrary.changeManagement:Change Management`, value: 'Change Management' },
  { label: $localize`:@@audit.scopeLibrary.vendorRisk:Vendor Risk`, value: 'Vendor Risk' },
  { label: $localize`:@@audit.scopeLibrary.financialRisk:Financial Risk`, value: 'Financial Risk' },
  { label: $localize`:@@audit.scopeLibrary.operationalRisk:Operational Risk`, value: 'Operational Risk' },
  { label: $localize`:@@audit.scopeLibrary.complianceRisk:Compliance Risk`, value: 'Compliance Risk' },
  { label: $localize`:@@audit.scopeLibrary.itGeneralControls:IT General Controls`, value: 'IT General Controls' },
  { label: $localize`:@@audit.scopeLibrary.dataPrivacy:Data Privacy`, value: 'Data Privacy' },
  { label: $localize`:@@audit.scopeLibrary.businessContinuity:Business Continuity`, value: 'Business Continuity' },
  { label: $localize`:@@audit.scopeLibrary.fraudRisk:Fraud Risk`, value: 'Fraud Risk' },
];

export const SCOPE_LIBRARY_RISK_CATEGORY_LABELS: Record<string, string> =
  Object.fromEntries(SCOPE_LIBRARY_RISK_CATEGORY_OPTIONS.map(o => [o.value, o.label]));

export const SCOPE_LIBRARY_FRAMEWORK_OPTIONS: { label: string; value: Framework }[] = [
  { label: 'COBIT', value: 'COBIT' },
  { label: 'ISO 27001', value: 'ISO 27001' },
  { label: 'NIST', value: 'NIST' },
  { label: 'COSO', value: 'COSO' },
  { label: 'SOX', value: 'SOX' },
  { label: 'PCI DSS', value: 'PCI DSS' },
];

export const SCOPE_LIBRARY_LEVEL_OPTIONS: { label: string; value: ScopeLevel }[] = [
  { label: $localize`:@@common.scope:Scope`, value: 'scope' },
  { label: $localize`:@@audit.scopeLibrary.subScope:Sub Scope`, value: 'subscope' },
];

export const SCOPE_LIBRARY_DRAWER_TITLES = {
  add: $localize`:@@audit.scopeLibrary.addScopeLibrary:Add Scope Library`,
  edit: $localize`:@@audit.scopeLibrary.editScopeLibrary:Edit Scope Library`,
} as const;

export const SCOPE_LIBRARY_BASIS_LABELS = {
  SubDivisional: $localize`:@@audit.scopeLibrary.subDivisional:Sub-Divisional`,
  Divisional: $localize`:@@audit.scopeLibrary.divisional:Divisional`,
} as const;

export const scopeLibraryBasisLabel = (isSubDivisional: boolean): string =>
  isSubDivisional ? SCOPE_LIBRARY_BASIS_LABELS.SubDivisional : SCOPE_LIBRARY_BASIS_LABELS.Divisional;

export const SCOPE_LIBRARY_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

export const SCOPE_LIBRARY_DRAWER_SUBTITLES = {
  add: $localize`:@@audit.scopeLibrary.addSubtitle:Fill in the details to create a scope library entry`,
  edit: $localize`:@@audit.scopeLibrary.editSubtitle:Fill in the details to update a scope library entry`,
} as const;

export const SCOPE_LIBRARY_SUBMIT_LABELS = {
  add: $localize`:@@audit.scopeLibrary.addToLibrary:Add to Library`,
  edit: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const SCOPE_LIBRARY_SELECTED_LABELS = {
  SubScopes: $localize`:@@audit.scopeLibrary.subScopesSelected:{0} sub scopes selected`,
  Frameworks: $localize`:@@audit.scopeLibrary.frameworksSelected:{0} frameworks selected`,
} as const;
