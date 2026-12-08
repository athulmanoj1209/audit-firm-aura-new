import { AuditFrequencyStatus, AuditFrequencyStatuses } from "./audit-frequency.constants";

/** Non-translated labels and option metadata for the audit-frequency lookup module. */
export const AUDITFREQUENCY_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const AUDITFREQUENCY_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const AUDIT_FREQUENCY_LABELS = {
  View: $localize`:@@common.view:View`,
  Edit: $localize`:@@common.edit:Edit`,
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Remove: $localize`:@@common.remove:Remove`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  Entity: $localize`:@@admin.auditFrequency.entityLabel:audit frequencies`,
  Details: $localize`:@@admin.auditFrequency.details:Audit Frequency Details`,
} as const;

export const AUDIT_FREQUENCY_STATUS_LABELS: Record<AuditFrequencyStatus,string> = {
  [AuditFrequencyStatuses.Active]: $localize`:@@common.active:Active`,
  [AuditFrequencyStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const AUDIT_FREQUENCY_FORM_LABELS = {
  EditTitle: $localize`:@@admin.auditFrequency.editTitle:Edit Audit Frequency`,
  AddTitle: $localize`:@@admin.auditFrequency.addTitle:Add Audit Frequency`,
  EditSubtitle: $localize`:@@admin.auditFrequency.editSubtitle:Update the audit frequency details`,
  AddSubtitle: $localize`:@@admin.auditFrequency.addSubtitle:Create a new audit frequency schedule`,
  AddToList: $localize`:@@admin.auditFrequency.addToList:+ Add to List`,
  AddAuditFrequency: $localize`:@@admin.auditFrequency.addAuditFrequency:Add Audit Frequency`,
  ActiveStatusHint: $localize`:@@admin.auditFrequency.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.auditFrequency.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
} as const;
