import { ScopeTypeStatus, ScopeTypeStatuses } from "./scope-type.constants";

/** Non-translated labels and option metadata for the scope-type lookup module. */
export const SCOPETYPE_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const SCOPETYPE_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const SCOPE_TYPE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const SCOPE_TYPE_STATUS_LABELS: Record<ScopeTypeStatus, string> = {
  [ScopeTypeStatuses.Active]: $localize`:@@common.active:Active`,
  [ScopeTypeStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const SCOPE_TYPE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.scopeType.editTitle:Edit Scope Type`,
  AddTitle: $localize`:@@admin.scopeType.addTitle:Add Scope Type`,
  EditSubtitle: $localize`:@@admin.scopeType.editSubtitle:Update the scope type details`,
  AddSubtitle: $localize`:@@admin.scopeType.addSubtitle:Create a new audit scope type`,
  ActiveStatusHint: $localize`:@@admin.scopeType.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.scopeType.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddScopeType: $localize`:@@admin.scopeType.addScopeType:Add Scope Type`,
} as const;
