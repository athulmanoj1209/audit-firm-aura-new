import { SamplingMethodologyStatus, SamplingMethodologyStatuses } from "./sampling-methodology.constants";

/** Non-translated labels and option metadata for the sampling-methodology lookup module. */
export const SAMPLINGMETHODOLOGY_SORT_OPTIONS = [
  { label: 'Name (A–Z)', value: 'name_asc' },
  { label: 'Name (Z–A)', value: 'name_desc' },
  { label: 'Newest First', value: 'date_desc' },
  { label: 'Oldest First', value: 'date_asc' },
];

export const SAMPLINGMETHODOLOGY_SORT_ICONS = {
  Unsorted: 'pi-sort-alt',
  Asc: 'pi-sort-amount-up-alt',
  Desc: 'pi-sort-amount-down-alt',
} as const;

export const SAMPLING_METHODOLOGY_LABELS = {
  Activate: $localize`:@@common.activate:Activate`,
  Deactivate: $localize`:@@common.deactivate:Deactivate`,
  SaveChanges: $localize`:@@common.saveChanges:Save Changes`,
} as const;

export const SAMPLING_METHODOLOGY_STATUS_LABELS: Record<SamplingMethodologyStatus, string> = {
  [SamplingMethodologyStatuses.Active]: $localize`:@@common.active:Active`,
  [SamplingMethodologyStatuses.Inactive]: $localize`:@@common.inactive:Inactive`,
};

export const SAMPLING_METHODOLOGY_FORM_LABELS = {
  EditTitle: $localize`:@@admin.samplingMethodology.editTitle:Edit Sampling Methodology`,
  AddTitle: $localize`:@@admin.samplingMethodology.addTitle:Add Sampling Methodology`,
  EditSubtitle: $localize`:@@admin.samplingMethodology.editSubtitle:Update the sampling methodology details`,
  AddSubtitle: $localize`:@@admin.samplingMethodology.addSubtitle:Create a new sampling methodology`,
  ActiveStatusHint: $localize`:@@admin.samplingMethodology.activeStatusHint:Active — visible in dropdowns and reports.`,
  InactiveStatusHint: $localize`:@@admin.samplingMethodology.inactiveStatusHint:Inactive — hidden from dropdowns and reports.`,
  AddSamplingMethodology: $localize`:@@admin.samplingMethodology.addSamplingMethodology:Add Sampling Methodology`,
} as const;
