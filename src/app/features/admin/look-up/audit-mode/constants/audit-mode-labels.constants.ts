import { AuditModeStatus, AuditModeStatuses } from "./audit-mode.constants";

/** Non-translated labels and option metadata for the audit-mode lookup module. */
export const AUDITMODE_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const AUDITMODE_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const AUDIT_MODE_LABELS = {
  NewAuditMode: $localize`:@@admin.auditMode.newAuditMode:+ New Audit Mode`,
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Remove: $localize`:@@common.remove:Remove`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  Details: $localize`:@@admin.auditMode.details:Audit Mode Details`,
} as const;

export const AUDIT_MODE_STATUS_LABELS: Record<AuditModeStatus, string> = {
  [AuditModeStatuses.Active]: $localize`:@@common.active:Active`,
  [AuditModeStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const AUDIT_MODE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.auditMode.editTitle:Edit Audit Mode`,
  AddTitle: $localize`:@@admin.auditMode.addTitle:Add Audit Mode`,
  EditSubtitle: $localize`:@@admin.auditMode.editSubtitle:Update the audit mode details`,
  AddSubtitle: $localize`:@@admin.auditMode.addSubtitle:Create a new audit delivery mode`,
  AddToList: $localize`:@@admin.auditMode.addToList:+ Add to List`,
  AddAuditMode: $localize`:@@admin.auditMode.addAuditMode:Add Audit Mode`,
  ActiveStatusHint: $localize`:@@admin.auditMode.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.auditMode.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
} as const;
