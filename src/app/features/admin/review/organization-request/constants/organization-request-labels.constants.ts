import type { OrgRequestStatus, OrgRequestType, RiskLevel } from '../models/organization-request.model';
import { OrgRequestRiskLevels, OrgRequestStatuses, OrgRequestTypes } from './organization-request.constants';
/* ── Icons for organization request values ────────────────────────────────
 * Display text on this page is translated with $localize (i18n ids), so it
 * stays in the component; only the non-translated mappings live here.
 */

/** Type icon on the cards / rows. Unknown types use ORG_REQUEST_TYPE_DEFAULT_ICON. */
export const ORG_REQUEST_TYPE_ICONS: Record<OrgRequestType, string> = {
  [OrgRequestTypes.Company]: 'pi-building',
  [OrgRequestTypes.Division]: 'pi-sitemap',
  [OrgRequestTypes.SubDivision]: 'pi-users',
};
export const ORG_REQUEST_TYPE_DEFAULT_ICON = 'pi-tag';

/** Sort indicator on the list-view column headers. */
export const ORG_REQUEST_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const ORG_REQUEST_TYPE_LABELS: Record<OrgRequestType, string> = {
  [OrgRequestTypes.Company]: $localize`:@@common.company:Company`,
  [OrgRequestTypes.Division]: $localize`:@@common.division:Division`,
  [OrgRequestTypes.SubDivision]: $localize`:@@common.subDivision:Sub-Division`,
};

export const ORG_REQUEST_RISK_LABELS: Record<RiskLevel, string> = {
  [OrgRequestRiskLevels.Low]: $localize`:@@common.low:Low`,
  [OrgRequestRiskLevels.Medium]: $localize`:@@common.medium:Medium`,
  [OrgRequestRiskLevels.High]: $localize`:@@common.high:High`,
};

export const ORG_REQUEST_STATUS_LABELS: Record<OrgRequestStatus, string> = {
  [OrgRequestStatuses.PendingReview]: $localize`:@@common.pendingReview:Pending Review`,
  [OrgRequestStatuses.PendingApproval]: $localize`:@@common.pendingReview:Pending Review`,
  [OrgRequestStatuses.Approved]: $localize`:@@common.approved:Approved`,
  [OrgRequestStatuses.Rejected]: $localize`:@@common.rejected:Rejected`,
  [OrgRequestStatuses.NotPlanned]: $localize`:@@common.approved:Approved`,
};

