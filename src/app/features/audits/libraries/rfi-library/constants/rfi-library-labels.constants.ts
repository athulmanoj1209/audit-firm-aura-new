/* ── Display labels, tag severities & form options for RFI library values ─
 * Text is kept exactly as it was inline in the components.
 */

import type { RfiCategory, RfiPriority } from '../models/rfi-library-list.model';

export type RfiLibraryTagSeverity = 'success' | 'info' | 'warn' | 'danger';

/** Priority badge colour. Unknown priorities use RFI_LIBRARY_PRIORITY_DEFAULT_SEVERITY. */
export const RFI_LIBRARY_PRIORITY_SEVERITY: Record<string, RfiLibraryTagSeverity> = {
  low: 'success',
  medium: 'info',
  high: 'warn',
  critical: 'danger',
};
export const RFI_LIBRARY_PRIORITY_DEFAULT_SEVERITY: RfiLibraryTagSeverity = 'info';

export const RFI_LIBRARY_STATUS_SEVERITY: Record<string, 'success' | 'warn' | 'danger'> = {
  pending_review: 'warn',
  approved: 'success',
  rejected: 'danger',
};

export const RFI_LIBRARY_STATUS_LABELS: Record<string, string> = {
  pending_review: $localize`:@@common.pendingReview:Pending Review`,
  approved: $localize`:@@common.approved:Approved`,
  rejected: $localize`:@@common.rejected:Rejected`,
};

/* ── Add/Edit drawer ──────────────────────────────────────────────────── */

export const RFI_LIBRARY_PRIORITY_OPTIONS: { label: string; value: RfiPriority; icon: string }[] = [
  { label: $localize`:@@common.low:Low`, value: 'low', icon: 'pi-arrow-down' },
  { label: $localize`:@@common.medium:Medium`, value: 'medium', icon: 'pi-minus' },
  { label: $localize`:@@common.high:High`, value: 'high', icon: 'pi-arrow-up' },
  { label: $localize`:@@common.critical:Critical`, value: 'critical', icon: 'pi-exclamation-triangle' },
];

export const RFI_LIBRARY_CATEGORY_OPTIONS: { label: string; value: RfiCategory; icon: string }[] = [
  { label: $localize`:@@audit.rfiLibrary.evidenceDocumentRequests:Evidence & Document Requests`, value: 'Evidence & Document Requests', icon: 'pi-file' },
  { label: $localize`:@@audit.rfiLibrary.processControlWalkthroughs:Process & Control Walkthroughs`, value: 'Process & Control Walkthroughs', icon: 'pi-sitemap' },
  { label: $localize`:@@audit.rfiLibrary.policyComplianceVerification:Policy & Compliance Verification`, value: 'Policy & Compliance Verification', icon: 'pi-shield' },
  { label: $localize`:@@audit.rfiLibrary.systemITLogicInquiries:System & IT Logic Inquiries`, value: 'System & IT Logic Inquiries', icon: 'pi-desktop' },
];

export const RFI_LIBRARY_CATEGORY_LABELS: Record<string, string> =
  Object.fromEntries(RFI_LIBRARY_CATEGORY_OPTIONS.map(o => [o.value, o.label]));

export const RFI_LIBRARY_DRAWER_TITLES = { add: $localize`:@@audit.rfiLibrary.addRfi:Add RFI Library`, edit: $localize`:@@audit.rfiLibrary.editRfi:Edit RFI Library` } as const;

export const RFI_LIBRARY_BASIS_LABELS = {
  SubDivisional: $localize`:@@audit.rfiLibrary.subDivisional:Sub-Divisional`,
  Divisional: $localize`:@@audit.rfiLibrary.divisional:Divisional`,
} as const;

export const rfiLibraryBasisLabel = (isSubDivisional: boolean): string =>
  isSubDivisional ? RFI_LIBRARY_BASIS_LABELS.SubDivisional : RFI_LIBRARY_BASIS_LABELS.Divisional;

export const RFI_LIBRARY_SCOPE_LABELS = {
  ScopeSubScope: $localize`:@@audit.rfiLibrary.scopeSubScope:Scope / Sub-Scope`,
  Scope: $localize`:@@common.scope:Scope`,
} as const;

export const rfiLibraryScopeLabel = (hasSubScope: boolean): string =>
  hasSubScope ? RFI_LIBRARY_SCOPE_LABELS.ScopeSubScope : RFI_LIBRARY_SCOPE_LABELS.Scope;

export const RFI_LIBRARY_ACTIVE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
} as const;

export const RFI_LIBRARY_PRIORITY_LABELS: Record<string, string> = Object.fromEntries(
  RFI_LIBRARY_PRIORITY_OPTIONS.map(option => [option.value, option.label])
);

export const RFI_LIBRARY_SCOPE_MESSAGES = {
  SelectSubDivisionFirst: $localize`:@@audit.rfiLibrary.selectSubDivisionFirst:Select a sub-division first.`,
  SelectDivisionFirst: $localize`:@@audit.rfiLibrary.selectDivisionFirst:Select a division first.`,
  SubDivisionScopeHelp: $localize`:@@audit.rfiLibrary.subDivisionScopeHelp:Link this RFI to an audit scope under the same sub-division.`,
  DivisionScopeHelp: $localize`:@@audit.rfiLibrary.divisionScopeHelp:Link this RFI to an audit scope under the same division.`,
} as const;

export const RFI_LIBRARY_DRAWER_SUBTITLES = {
  add: $localize`:@@audit.rfiLibrary.addSubtitle:Fill in the details to create an RFI library entry`,
  edit: $localize`:@@audit.rfiLibrary.editSubtitle:Fill in the details to update an RFI library entry`,
} as const;

export const RFI_LIBRARY_SUBMIT_LABELS = {
  add: $localize`:@@audit.rfiLibrary.addToLibrary:Add to Library`,
  edit: $localize`:@@common.saveChanges:Save Changes`,
} as const;