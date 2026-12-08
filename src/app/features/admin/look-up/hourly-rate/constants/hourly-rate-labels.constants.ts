import { HourlyRateStatus, HourlyRateStatuses } from "./hourly-rate.constants";

/** Non-translated labels and option metadata for the hourly-rate lookup module. */
export const HOURLYRATE_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const HOURLYRATE_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const HOURLY_RATE_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  Remove: $localize`:@@common.remove:Remove`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
  PerHourShort: $localize`:@@admin.hourlyRate.perHourShort:/ hr`,
} as const;

export const HOURLY_RATE_STATUS_LABELS: Record<HourlyRateStatus, string> = {
  [HourlyRateStatuses.Active]: $localize`:@@common.active:Active`,
  [HourlyRateStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const HOURLY_RATE_FORM_LABELS = {
  EditTitle: $localize`:@@admin.hourlyRate.editTitle:Edit Hourly Rate`,
  AddTitle: $localize`:@@admin.hourlyRate.addTitle:Add Hourly Rate`,
  EditSubtitle: $localize`:@@admin.hourlyRate.editSubtitle:Update the hourly rate details`,
  AddSubtitle: $localize`:@@admin.hourlyRate.addSubtitle:Create a new staff hourly rate`,
  AddHourlyRate: $localize`:@@admin.hourlyRate.addHourlyRate:Add Hourly Rate`,
  ActiveStatusHint: $localize`:@@admin.hourlyRate.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.hourlyRate.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
} as const;
