import { RiskRatingStatuses, type RiskRatingStatus } from './risk-rating.constants';

/** Non-translated labels and option metadata for the risk-rating lookup module. */
export const RISKRATING_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const RISKRATING_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const RISK_RATING_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const RISK_RATING_STATUS_LABELS: Record<RiskRatingStatus, string> = {
  [RiskRatingStatuses.Active]: $localize`:@@common.active:Active`,
  [RiskRatingStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const RISK_RATING_FORM_LABELS = {
  EditTitle: $localize`:@@admin.riskRating.editTitle:Edit Risk Rating`,
  AddTitle: $localize`:@@admin.riskRating.addTitle:Add Risk Rating`,
  EditSubtitle: $localize`:@@admin.riskRating.editSubtitle:Update the risk rating details`,
  AddSubtitle: $localize`:@@admin.riskRating.addSubtitle:Create a new risk rating classification`,
  ActiveStatusHint: $localize`:@@admin.riskRating.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.riskRating.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddRiskRating: $localize`:@@admin.riskRating.addRiskRating:Add Risk Rating`,
} as const;
