/* ── Dropdown options, colours, icons & severities for regulation values ─ */

import {
  RegulationAuthorities,
  RegulationLinkTypes,
  RegulationStatuses,
  RegulationTypes,
  type RegulationAuthority,
  type RegulationStatus,
  type RegulationType,
} from './regulation-library.constants';

export interface RegulationOption<T = string> {
  label: string;
  value: T;
}

/* ── Dropdown options (values are display text) ───────────────────────── */

export const REGULATION_AUTHORITY_OPTIONS: RegulationOption<RegulationAuthority>[] =
  Object.values(RegulationAuthorities).map(v => ({ label: v, value: v }));

export const REGULATION_TYPE_LABELS: Record<RegulationType, string> = {
  [RegulationTypes.Regulation]: $localize`:@@audit.regulationLibrary.regulation:Regulation`,
  [RegulationTypes.Guidance]: $localize`:@@audit.regulationLibrary.guidance:Guidance`,
  [RegulationTypes.RegulationBook]: $localize`:@@audit.regulationLibrary.regulationBook:Regulation Book`,
  [RegulationTypes.Standard]: $localize`:@@audit.regulationLibrary.standard:Standard`,
  [RegulationTypes.Notice]: $localize`:@@audit.regulationLibrary.notice:Notice`,
  [RegulationTypes.Circular]: $localize`:@@audit.regulationLibrary.circular:Circular`,
};

export const REGULATION_TYPE_OPTIONS: RegulationOption<RegulationType>[] =
  Object.values(RegulationTypes).map(v => ({ label: REGULATION_TYPE_LABELS[v], value: v }));

export const REGULATION_STATUS_LABELS: Record<RegulationStatus, string> = {
  [RegulationStatuses.Current]: $localize`:@@audit.regulationLibrary.current:Current`,
  [RegulationStatuses.Superseded]: $localize`:@@audit.regulationLibrary.superseded:Superseded`,
  [RegulationStatuses.Draft]: $localize`:@@common.draft:Draft`,
};

/** Status order on the listing filter. */
export const REGULATION_STATUS_FILTER_OPTIONS: RegulationOption<RegulationStatus>[] = [
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Current],    value: RegulationStatuses.Current    },
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Superseded], value: RegulationStatuses.Superseded },
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Draft],      value: RegulationStatuses.Draft      },
];

/** Status order on the Add / Edit drawer. */
export const REGULATION_STATUS_FORM_OPTIONS: RegulationOption<RegulationStatus>[] = [
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Current],    value: RegulationStatuses.Current    },
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Draft],      value: RegulationStatuses.Draft      },
  { label: REGULATION_STATUS_LABELS[RegulationStatuses.Superseded], value: RegulationStatuses.Superseded },
];

/** "All …" first option of each listing filter (value '' = no filter). */
export const REGULATION_FILTER_ALL_LABELS = {
  Authorities: $localize`:@@audit.regulationLibrary.allAuthorities:All Authorities`,
  Types: $localize`:@@audit.regulationLibrary.allTypes:All Types`,
  Statuses: $localize`:@@audit.regulationLibrary.allStatuses:All Statuses`,
  Companies: $localize`:@@audit.scopeJob.allCompanies:All companies`,
  Divisions: $localize`:@@audit.scopeJob.allDivisions:All divisions`,
  SubDivisions: $localize`:@@audit.scope.allSubDivisions:All sub-divisions`,
} as const;

export const allOption = (label: string): RegulationOption => ({ label, value: '' });

/** Listing sort fields. */
export const REGULATION_SORT_OPTIONS = [
  { label: $localize`:@@common.title:Title`,                                  value: 'title'         },
  { label: $localize`:@@audit.regulationLibrary.effectiveDate:Effective Date`, value: 'effectiveDate' },
  { label: $localize`:@@audit.regulationLibrary.authority:Authority`,           value: 'authority'     },
  { label: $localize`:@@common.type:Type`,                                      value: 'type'          },
] as const;

/** Cross-reference picker on the Add / Edit drawer — mock until wired to the API. */
export const REGULATION_CROSS_REF_OPTIONS: RegulationOption[] = [
  { label: 'Conduct of Business Rulebook – DFSA-COB',                          value: 'DFSA-COB'         },
  { label: 'Risk-Based Approach Guidance for Virtual Assets – FATF-VA-RBA-2023', value: 'FATF-VA-RBA-2023' },
  { label: 'AML Module – DFSA-AML',                                             value: 'DFSA-AML'         },
  { label: 'Consumer Protection Standards – CBUAE/CP/2021/008',                value: 'CBUAE-CP-2021'    },
  { label: 'Markets Rules – DFSA-MKT',                                          value: 'DFSA-MKT'         },
  { label: 'Digital Assets Framework – ADGM-DAF-2023',                         value: 'ADGM-DAF-2023'    },
  { label: 'Corporate Governance Code – ADGM-CGC-2023',                        value: 'ADGM-CGC-2023'    },
];

/** Applicable-entity (scope) picker on the Add / Edit drawer. */
export const REGULATION_SCOPE_OPTIONS: RegulationOption[] = [
  { label: $localize`:@@audit.regulationLibrary.banks:Banks`,                                     value: 'banks'             },
  { label: $localize`:@@audit.regulationLibrary.insuranceCompanies:Insurance Companies`,           value: 'insurance'         },
  { label: $localize`:@@audit.regulationLibrary.investmentFirms:Investment Firms`,                  value: 'investment_firms'  },
  { label: $localize`:@@audit.regulationLibrary.exchangeHouses:Exchange Houses`,                    value: 'exchange_houses'   },
  { label: $localize`:@@audit.regulationLibrary.paymentServiceProviders:Payment Service Providers`, value: 'psp'               },
  { label: $localize`:@@audit.regulationLibrary.financeCompanies:Finance Companies`,                value: 'finance_companies' },
  { label: $localize`:@@audit.regulationLibrary.virtualAssetSPs:Virtual Asset SPs`,                  value: 'vasp'              },
  { label: $localize`:@@audit.regulationLibrary.listedCompanies:Listed Companies`,                   value: 'listed_companies'  },
  { label: $localize`:@@audit.regulationLibrary.authorizedFirmsDIFC:Authorized Firms (DIFC)`,        value: 'authorized_difc'   },
  { label: $localize`:@@audit.regulationLibrary.registeredFirmsADGM:Registered Firms (ADGM)`,        value: 'registered_adgm'   },
];

/** Related-function picker on the Add / Edit drawer. */
export const REGULATION_RELATED_FUNCTION_OPTIONS: RegulationOption[] = [
  { label: $localize`:@@audit.regulationLibrary.onboarding:Onboarding`,                         value: 'onboarding'      },
  { label: $localize`:@@audit.regulationLibrary.screening:Screening`,                           value: 'screening'       },
  { label: $localize`:@@audit.regulationLibrary.transactionMonitoring:Transaction Monitoring`, value: 'transaction_mon' },
  { label: $localize`:@@audit.regulationLibrary.compliance:Compliance`,                         value: 'compliance'      },
  { label: $localize`:@@audit.regulationLibrary.riskManagement:Risk Management`,                value: 'risk_management' },
  { label: $localize`:@@audit.regulationLibrary.reporting:Reporting`,                           value: 'reporting'       },
  { label: $localize`:@@audit.regulationLibrary.customerDueDiligence:Customer Due Diligence`,   value: 'cdd'             },
  { label: $localize`:@@audit.regulationLibrary.governance:Governance`,                         value: 'governance'      },
];

/* ── Colours & severities ─────────────────────────────────────────────── */

export const REGULATION_AUTHORITY_COLORS: Record<RegulationAuthority, string> = {
  [RegulationAuthorities.Cbuae]: '#1565C0',
  [RegulationAuthorities.Dfsa]: '#283593',
  [RegulationAuthorities.Adgm]: '#4527A0',
  [RegulationAuthorities.Sca]: '#00695C',
  [RegulationAuthorities.Fsra]: '#6A1B9A',
};
export const REGULATION_AUTHORITY_COLOR_DEFAULT = '#455A64';

export const REGULATION_TYPE_COLORS: Record<string, string> = {
  [RegulationTypes.Regulation]: '#0277BD',
  [RegulationTypes.Guidance]: '#00838F',
  [RegulationTypes.RegulationBook]: '#1565C0',
  [RegulationTypes.Standard]: '#2E7D32',
  [RegulationTypes.Notice]: '#E65100',
  [RegulationTypes.Circular]: '#558B2F',
};
export const REGULATION_TYPE_COLOR_DEFAULT = '#546E7A';

export const REGULATION_STATUS_SEVERITY = {
  [RegulationStatuses.Current]: 'success',
  [RegulationStatuses.Superseded]: 'warn',
  [RegulationStatuses.Draft]: 'info',
} as const satisfies Record<RegulationStatus, string>;

/** "Where Used" type badge class, by link type (lower-cased). */
export const REGULATION_LINK_TYPE_CLASSES: Record<string, string> = {
  [RegulationLinkTypes.Scope]: 'badge--scope',
  [RegulationLinkTypes.Task]: 'badge--task',
  [RegulationLinkTypes.Finding]: 'badge--finding',
  [RegulationLinkTypes.Rfi]: 'badge--rfi',
};
export const REGULATION_LINK_TYPE_CLASS_DEFAULT = 'badge--default';

/* ── Icons & classes ──────────────────────────────────────────────────── */

/** Activate / deactivate button icon on the list and grid. */
export const REGULATION_ACTIVE_ICONS = {
  Deactivate: 'pi pi-ban',
  Activate: 'pi pi-check-circle',
} as const;

/** Activate / deactivate footer button modifier class. */
export const REGULATION_ACTIVE_ACTION_CLASSES = {
  Deactivate: 'reg-library__footer-action--danger',
  Activate: 'reg-library__footer-action--success',
} as const;

/** Attachment icon by file extension on the Add / Edit drawer. */
export const REGULATION_FILE_ICONS: { ext: string[]; icon: string }[] = [
  { ext: ['.pdf'],          icon: 'pi pi-file-pdf'   },
  { ext: ['.doc', '.docx'], icon: 'pi pi-file-word'  },
  { ext: ['.xls', '.xlsx'], icon: 'pi pi-file-excel' },
];
export const REGULATION_FILE_ICON_DEFAULT = 'pi pi-file';

export const REGULATION_DRAWER_HEADERS = {
  Create: {
    Title: $localize`:@@audit.regulationLibrary.addRegulation:Add Regulation`,
    Subtitle: $localize`:@@audit.regulationLibrary.addSubtitle:Fill in the details to register a new regulatory document.`,
  },
  Edit: {
    Title: $localize`:@@audit.regulationLibrary.editRegulation:Edit Regulation`,
    Subtitle: $localize`:@@audit.regulationLibrary.editSubtitle:Update the regulatory document details.`,
  },
} as const;

export const REGULATION_SUBMIT_LABELS = {
  Create: $localize`:@@audit.regulationLibrary.saveRegulation:Save Regulation`,
  Edit: $localize`:@@audit.regulationLibrary.updateRegulation:Update Regulation`,
} as const;

export const REGULATION_FIELD_LABELS = {
  title: $localize`:@@common.title:Title`,
  description: $localize`:@@common.description:Description`,
  country: $localize`:@@common.country:Country`,
  effectiveDate: $localize`:@@audit.regulationLibrary.effectiveDate:Effective Date`,
  scope: $localize`:@@common.scope:Scope`,
} as const;

export const REGULATION_WHERE_USED_TYPE_LABELS: Record<string, string> = {
  Scope: $localize`:@@common.scope:Scope`,
  Task: $localize`:@@common.task:Task`,
  Finding: $localize`:@@audit.regulationLibrary.finding:Finding`,
  RFI: $localize`:@@audit.regulationLibrary.rfi:RFI`,
};
