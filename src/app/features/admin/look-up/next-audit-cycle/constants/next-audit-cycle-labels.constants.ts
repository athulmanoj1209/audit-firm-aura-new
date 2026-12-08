export const NEXT_AUDIT_CYCLE_SORT_OPTIONS = [
  { label: 'Name (A-Z)', value: 'name_asc' }, { label: 'Name (Z-A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' }, { label: 'Oldest First', value: 'date_asc' },
];
export const NEXT_AUDIT_CYCLE_SORT_ICONS = { Unsorted: 'pi-sort-alt', Asc: 'pi-sort-amount-up-alt', Desc: 'pi-sort-amount-down-alt' } as const;

export const NEXT_AUDIT_CYCLE_LABELS = {
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Activated: $localize`:@@common.activated:Activated`,
  Deactivated: $localize`:@@common.deactivated:Deactivated`,
  Delete: $localize`:@@common.delete:Delete`,
  Deleted: $localize`:@@common.deleted:Deleted`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Remove: $localize`:@@common.remove:Remove`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  AddToList: $localize`:@@common.addToList:Add to List`,
  PendingSubmission: $localize`:@@common.pendingSubmission:Pending Submission`,
} as const;

export const NEXT_AUDIT_CYCLE_STATUS_LABELS = {
  Active: $localize`:@@common.active:Active`,
  Inactive: $localize`:@@common.inactive:Inactive`,
} as const;

export const NEXT_AUDIT_CYCLE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.nextAuditCycle.editTitle:Edit Audit Cycle`,
  AddTitle: $localize`:@@admin.nextAuditCycle.addTitle:Add Audit Cycle`,
  EditSubtitle: $localize`:@@admin.nextAuditCycle.editSubtitle:Update audit cycle details`,
  AddSubtitle: $localize`:@@admin.nextAuditCycle.addSubtitle:Create a new planned audit cycle`,
  ActiveStatusHint: $localize`:@@admin.nextAuditCycle.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.nextAuditCycle.inactiveStatusHint:Inactive — hidden from selection lists.`,
  AddAuditCycle: $localize`:@@admin.nextAuditCycle.addAuditCycle:Add Audit Cycle`,
} as const;

export const nextAuditCycleAddMultipleLabel = (count: number): string => $localize`:@@admin.nextAuditCycle.addMultiple:${count} Audit Cycles`;
export const nextAuditCycleUpdatedMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.updated:"${name}" has been successfully updated.`;
export const nextAuditCycleAddedMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.added:"${name}" has been successfully added.`;
export const nextAuditCycleMultipleAddedMessage = (count: number): string => $localize`:@@admin.nextAuditCycle.multipleAdded:${count} audit cycles have been successfully added.`;
export const nextAuditCycleActivatedMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.activated:"${name}" activated.`;
export const nextAuditCycleDeactivatedMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.deactivated:"${name}" deactivated.`;
export const nextAuditCycleDeleteConfirmationMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.deleteConfirmation:Delete "${name}"? This cannot be undone.`;
export const nextAuditCycleDeletedMessage = (name: string): string => $localize`:@@admin.nextAuditCycle.deleted:"${name}" removed.`;
