export const REVENUE_BRACKET_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const REVENUE_BRACKET_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const REVENUE_BRACKET_LABELS = {
  YesDeactivate: $localize`:@@common.yesDeactivate:Yes, Deactivate`,
  YesActivate: $localize`:@@common.yesActivate:Yes, Activate`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
} as const;

export const REVENUE_BRACKET_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const REVENUE_BRACKET_FORM_LABELS = {
  EditTitle: $localize`:@@admin.revenueBracket.editTitle:Edit Revenue Bracket`,
  AddTitle: $localize`:@@admin.revenueBracket.addTitle:Add Revenue Bracket`,
  EditSubtitle: $localize`:@@admin.revenueBracket.editSubtitle:Update revenue bracket details`,
  AddSubtitle: $localize`:@@admin.revenueBracket.addSubtitle:Create a new revenue bracket classification`,
  ActiveStatusHint: $localize`:@@admin.revenueBracket.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.revenueBracket.inactiveStatusHint:Inactive — hidden from selection lists.`,
} as const;

export const revenueBracketAddMultipleLabel = (count: number): string => $localize`:@@admin.revenueBracket.addMultiple:Add ${count} Revenue Brackets`;
export const revenueBracketUpdatedMessage = (name: string): string => $localize`:@@admin.revenueBracket.updated:"${name}" has been successfully updated.`;
export const revenueBracketAddedMessage = (name: string): string => $localize`:@@admin.revenueBracket.added:"${name}" has been successfully added.`;
export const revenueBracketMultipleAddedMessage = (count: number): string => $localize`:@@admin.revenueBracket.multipleAdded:${count} revenue brackets have been successfully added.`;
export const revenueBracketDeactivateConfirmationMessage = (name: string): string => $localize`:@@admin.revenueBracket.deactivateConfirmation:Are you sure you want to deactivate "${name}"?`;
export const revenueBracketActivateConfirmationMessage = (name: string): string => $localize`:@@admin.revenueBracket.activateConfirmation:Are you sure you want to activate "${name}"?`;
export const revenueBracketActivatedMessage = (name: string): string => $localize`:@@admin.revenueBracket.activatedMessage:"${name}" activated.`;
export const revenueBracketDeactivatedMessage = (name: string): string => $localize`:@@admin.revenueBracket.deactivatedMessage:"${name}" deactivated.`;
export const revenueBracketDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.revenueBracket.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const revenueBracketRemovedMessage = (name: string): string => $localize`:@@admin.revenueBracket.removed:"${name}" removed.`;
