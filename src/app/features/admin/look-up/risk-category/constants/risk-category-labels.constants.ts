import { RiskCategoryStatuses, type RiskCategoryStatus } from './risk-category.constants';

/** Non-translated labels and option metadata for the risk-category lookup module. */
export const RISKCATEGORY_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const RISKCATEGORY_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const RISK_CATEGORY_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  NoDescription: $localize`:@@common.noDescriptionProvided:No description provided.`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const RISK_CATEGORY_STATUS_LABELS: Record<RiskCategoryStatus, string> = {
  [RiskCategoryStatuses.Active]: $localize`:@@common.active:Active`,
  [RiskCategoryStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const RISK_CATEGORY_FORM_LABELS = {
  EditTitle: $localize`:@@admin.riskCategory.editTitle:Edit Risk Category`,
  AddTitle: $localize`:@@admin.riskCategory.addTitle:Add Risk Category`,
  EditSubtitle: $localize`:@@admin.riskCategory.editSubtitle:Update the risk category details`,
  AddSubtitle: $localize`:@@admin.riskCategory.addSubtitle:Create a new risk category classification`,
  ActiveStatusHint: $localize`:@@admin.riskCategory.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.riskCategory.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddRiskCategory: $localize`:@@admin.riskCategory.addRiskCategory:Add Risk Category`,
} as const;
