import { RiskStatusStatus, RiskStatusStatuses } from "./risk-status.constants";

/** Non-translated labels and option metadata for the risk-status lookup module. */
export const RISKSTATUS_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const RISKSTATUS_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const RISK_STATUS_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const RISK_STATUS_STATUS_LABELS: Record<RiskStatusStatus, string> = {
  [RiskStatusStatuses.Active]: $localize`:@@common.active:Active`,
  [RiskStatusStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const RISK_STATUS_FORM_LABELS = {
  EditTitle: $localize`:@@admin.riskStatus.editTitle:Edit Risk Status`,
  AddTitle: $localize`:@@admin.riskStatus.addTitle:Add Risk Status`,
  EditSubtitle: $localize`:@@admin.riskStatus.editSubtitle:Update the risk status details`,
  AddSubtitle: $localize`:@@admin.riskStatus.addSubtitle:Create a new risk status classification`,
  ActiveStatusHint: $localize`:@@admin.riskStatus.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.riskStatus.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddRiskStatus: $localize`:@@admin.riskStatus.addRiskStatus:Add Risk Status`,
} as const;
