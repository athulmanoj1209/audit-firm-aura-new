import { RiskOwnerStatuses, type RiskOwnerStatus } from './risk-owner.constants';

/** Non-translated labels and option metadata for the risk-owner lookup module. */
export const RISKOWNER_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const RISKOWNER_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const RISK_OWNER_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const RISK_OWNER_STATUS_LABELS: Record<RiskOwnerStatus, string> = {
  [RiskOwnerStatuses.Active]: $localize`:@@common.active:Active`,
  [RiskOwnerStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const RISK_OWNER_FORM_LABELS = {
  EditTitle: $localize`:@@admin.riskOwner.editTitle:Edit Risk Owner Role`,
  AddTitle: $localize`:@@admin.riskOwner.addTitle:Add Risk Owner Role`,
  EditSubtitle: $localize`:@@admin.riskOwner.editSubtitle:Update the risk owner role details`,
  AddSubtitle: $localize`:@@admin.riskOwner.addSubtitle:Create a new risk owner role`,
  ActiveStatusHint: $localize`:@@admin.riskOwner.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.riskOwner.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddRiskOwnerRole: $localize`:@@admin.riskOwner.addRiskOwnerRole:Add Risk Owner Role`,
} as const;
