import { CapacityBands, CapacityStatuses, type CapacityBand, type CapacityStatus } from './auditor-capacity.constants';

/* Translated text ($localize) of the Auditor Capacity page — ids: audit.auditorCapacity.* (shared words reuse common.*). */

/** Status code → display label. */
export const CAPACITY_STATUS_LABELS: Record<CapacityStatus, string> = {
  [CapacityStatuses.Available]: $localize`:@@audit.auditorCapacity.statusAvailable:Available`,
  [CapacityStatuses.FullDayLeave]: $localize`:@@audit.auditorCapacity.statusFullDayLeave:Full Day Leave`,
  [CapacityStatuses.FirstHalfLeave]: $localize`:@@audit.auditorCapacity.statusFirstHalfLeave:First Half Day Leave`,
  [CapacityStatuses.SecondHalfLeave]: $localize`:@@audit.auditorCapacity.statusSecondHalfLeave:Second Half Day Leave`,
  [CapacityStatuses.Vacation]: $localize`:@@audit.auditorCapacity.statusVacation:Vacation`,
  [CapacityStatuses.PublicHoliday]: $localize`:@@audit.auditorCapacity.statusPublicHoliday:Public Holiday`,
  [CapacityStatuses.OrganizationEvent]: $localize`:@@audit.auditorCapacity.statusOrganizationEvent:Organization Event And Training`,
  [CapacityStatuses.Weekend]: $localize`:@@audit.auditorCapacity.statusWeekend:Weekend`,
};

/** Options for the status dropdown, in display order. */
export const CAPACITY_STATUS_OPTIONS: { label: string; value: CapacityStatus }[] =
  (Object.values(CapacityStatuses) as CapacityStatus[]).map((value) => ({
    label: CAPACITY_STATUS_LABELS[value],
    value,
  }));

export const CAPACITY_MONTH_LABELS: readonly string[] = [
  $localize`:@@common.january:January`,
  $localize`:@@common.february:February`,
  $localize`:@@common.march:March`,
  $localize`:@@common.april:April`,
  $localize`:@@common.may:May`,
  $localize`:@@common.june:June`,
  $localize`:@@common.july:July`,
  $localize`:@@common.august:August`,
  $localize`:@@common.september:September`,
  $localize`:@@common.october:October`,
  $localize`:@@common.november:November`,
  $localize`:@@common.december:December`,
];

export const CAPACITY_MONTH_SHORT_LABELS: readonly string[] = [
  $localize`:@@common.monthJanShort:Jan`,
  $localize`:@@common.monthFebShort:Feb`,
  $localize`:@@common.monthMarShort:Mar`,
  $localize`:@@common.monthAprShort:Apr`,
  $localize`:@@common.monthMayShort:May`,
  $localize`:@@common.monthJunShort:Jun`,
  $localize`:@@common.monthJulShort:Jul`,
  $localize`:@@common.monthAugShort:Aug`,
  $localize`:@@common.monthSepShort:Sep`,
  $localize`:@@common.monthOctShort:Oct`,
  $localize`:@@common.monthNovShort:Nov`,
  $localize`:@@common.monthDecShort:Dec`,
];

/** Locale used to format dates — the active app locale (en-GB in the non-localized dev build). */
export const CAPACITY_DATE_LOCALE = $localize.locale || 'en-GB';

export const CAPACITY_MESSAGES = {
  SavedSummary: $localize`:@@audit.auditorCapacity.savedSummary:Capacity saved`,
  savedDetail: (auditor: string, period: string) =>
    $localize`:@@audit.auditorCapacity.savedDetail:Capacity for ${auditor}:AUDITOR: (${period}:PERIOD:) has been saved.`,
  deadlineHint: (period: string, deadline: string) =>
    $localize`:@@audit.auditorCapacity.deadlineHint:Capacity for ${period}:PERIOD: must be submitted by ${deadline}:DEADLINE:.`,
  duplicateExists: (auditor: string, period: string) =>
    $localize`:@@audit.auditorCapacity.duplicateExists:${auditor}:AUDITOR: already has a capacity for ${period}:PERIOD:. Only one capacity per auditor per month is allowed — edit the existing one from the listing instead.`,
  AuditorHasCapacity: $localize`:@@audit.auditorCapacity.auditorHasCapacity:Capacity added`,
  DeletedSummary: $localize`:@@audit.auditorCapacity.deletedSummary:Capacity deleted`,
  deletedDetail: (auditor: string, period: string) =>
    $localize`:@@audit.auditorCapacity.deletedDetail:Capacity for ${auditor}:AUDITOR: (${period}:PERIOD:) has been deleted.`,
  deleteItemName: (auditor: string, period: string) =>
    $localize`:@@audit.auditorCapacity.deleteItemName:the capacity of ${auditor}:AUDITOR: for ${period}:PERIOD:`,
} as const;

/** Modal header per mode. */
export const CAPACITY_MODAL_TITLES = {
  add: $localize`:@@audit.auditorCapacity.addTitle:Add Auditor Capacity`,
  edit: $localize`:@@audit.auditorCapacity.editTitle:Edit Auditor Capacity`,
  view: $localize`:@@audit.auditorCapacity.title:Auditor Capacity`,
} as const;

/** Capacity band tag text (profile drawer header). */
export const CAPACITY_BAND_LABELS: Record<CapacityBand, string> = {
  [CapacityBands.Under]: $localize`:@@audit.auditorCapacity.bandUnder:Under Capacity`,
  [CapacityBands.OnTarget]: $localize`:@@audit.auditorCapacity.bandOnTarget:On Target`,
  [CapacityBands.Over]: $localize`:@@audit.auditorCapacity.bandOver:Over Capacity`,
};

/** Static text of the profile (view) drawer. */
export const CAPACITY_PROFILE_LABELS = {
  Title: $localize`:@@audit.auditorCapacity.title:Auditor Capacity`,
  Close: $localize`:@@common.close:Close`,
  SavedOn: $localize`:@@audit.auditorCapacity.savedOn:Saved on`,
  CapacityHeading: $localize`:@@audit.auditorCapacity.monthlyCapacity:Monthly Capacity`,
  CapacityRule: $localize`:@@audit.auditorCapacity.capacityRule:Capacity = (available + overtime) ÷ (weekdays × 9 h)`,
  HoursHeading: $localize`:@@audit.auditorCapacity.hours:Hours`,
  Available: $localize`:@@audit.auditorCapacity.available:Available`,
  Overtime: $localize`:@@audit.auditorCapacity.overtime:Overtime`,
  Total: $localize`:@@audit.auditorCapacity.total:Total`,
  Standard: $localize`:@@audit.auditorCapacity.standard:Standard`,
  Assigned: $localize`:@@audit.auditorCapacity.assigned:Assigned`,
  Remaining: $localize`:@@audit.auditorCapacity.remaining:Remaining`,
  DaysHeading: $localize`:@@audit.auditorCapacity.dayBreakdown:Day Breakdown`,
  WorkingDays: $localize`:@@audit.auditorCapacity.workingDays:Working Days`,
  LeaveDays: $localize`:@@audit.auditorCapacity.leaveDays:Leave Days`,
  VacationDays: $localize`:@@audit.auditorCapacity.statusVacation:Vacation`,
  PublicHolidays: $localize`:@@audit.auditorCapacity.publicHolidays:Public Holidays`,
  EventDays: $localize`:@@audit.auditorCapacity.eventsTraining:Events & Training`,
  Weekends: $localize`:@@audit.auditorCapacity.weekends:Weekends`,
  CalendarHeading: $localize`:@@audit.auditorCapacity.monthCalendar:Month Calendar`,
  ExceptionsHeading: $localize`:@@audit.auditorCapacity.nonStandardDays:Non-standard Days`,
  ExceptionsEntity: $localize`:@@common.days:days`,
  ExceptionsEmpty: $localize`:@@audit.auditorCapacity.exceptionsEmpty:Every weekday is a full available day with no overtime.`,
  ColDate: $localize`:@@common.date:Date`,
  ColStatus: $localize`:@@common.status:Status`,
  ColEvent: $localize`:@@audit.auditorCapacity.event:Event`,
  ColAvailable: $localize`:@@audit.auditorCapacity.available:Available`,
  ColOvertime: $localize`:@@audit.auditorCapacity.overtime:Overtime`,
  Edit: $localize`:@@common.edit:Edit`,
  Delete: $localize`:@@common.delete:Delete`,
  Empty: $localize`:@@audit.auditorCapacity.noCapacitySelected:No capacity selected.`,
  HoursUnit: $localize`:@@audit.auditorCapacity.hoursUnit:h`,
  cellTooltipEvent: (hours: string) => $localize`:@@audit.auditorCapacity.tooltipEvent:Event: ${hours}:HOURS: h`,
  cellTooltipAvailable: (hours: string) => $localize`:@@audit.auditorCapacity.tooltipAvailable:Available: ${hours}:HOURS: h`,
  cellTooltipOvertime: (hours: string) => $localize`:@@audit.auditorCapacity.tooltipOvertime:Overtime: ${hours}:HOURS: h`,
} as const;

/** Short weekday headers of the Monday-first calendar. */
export const CAPACITY_WEEKDAY_SHORT_LABELS: readonly string[] = [
  $localize`:@@common.dayMonShort:Mon`,
  $localize`:@@common.dayTueShort:Tue`,
  $localize`:@@common.dayWedShort:Wed`,
  $localize`:@@common.dayThuShort:Thu`,
  $localize`:@@common.dayFriShort:Fri`,
  $localize`:@@common.daySatShort:Sat`,
  $localize`:@@common.daySunShort:Sun`,
];

/** "171.30 h of 180 h standard (20 weekdays × 9 h)" */
export function capacityStandardLine(total: string, standard: string, weekdays: number, dayHours: number): string {
  return $localize`:@@audit.auditorCapacity.standardLine:${total}:TOTAL: h of ${standard}:STANDARD: h standard (${weekdays}:WEEKDAYS: weekdays × ${dayHours}:DAY_HOURS: h)`;
}

export const CAPACITY_FILTER_CHIP_LABELS = {
  auditors: $localize`:@@common.auditor:Auditor`,
  companies: $localize`:@@common.company:Company`,
  divisions: $localize`:@@common.division:Division`,
  subDivisions: $localize`:@@common.subDivision:Sub-Division`,
  designations: $localize`:@@common.designation:Designation`,
  bands: $localize`:@@audit.auditorCapacity.capacityStatus:Capacity Status`,
  months: $localize`:@@common.month:Month`,
  years: $localize`:@@audit.auditorCapacity.year:Year`,
} as const;

/** Listing-page text that is bound from code (template-only text uses i18n attributes). */
export const CAPACITY_LIST_LABELS = {
  AllSubDivisions: $localize`:@@audit.auditorCapacity.allSubDivisions:All sub-divisions`,
  NoSubDivisions: $localize`:@@audit.auditorCapacity.noSubDivisionsForDivision:No sub-divisions for this division`,
  capacityTooltip: (weekdays: number) =>
    $localize`:@@audit.auditorCapacity.capacityTooltip:(available + overtime) ÷ (${weekdays}:WEEKDAYS: weekdays × 9 h)`,
} as const;

/** Capacity Status filter options (same bands as the profile drawer tag). */
export const CAPACITY_BAND_OPTIONS: { label: string; value: CapacityBand }[] =
  (Object.values(CapacityBands) as CapacityBand[]).map((value) => ({ label: CAPACITY_BAND_LABELS[value], value }));

/** Text of the Excel export (headers must stay in sync with CAPACITY_EXCEL.Columns). */
export const CAPACITY_EXCEL_LABELS = {
  ExportButton: $localize`:@@audit.auditorCapacity.exportExcel:Export to Excel`,
  Exporting: $localize`:@@audit.auditorCapacity.exporting:Exporting…`,
  ExportFailed: $localize`:@@audit.auditorCapacity.exportFailed:The Excel file could not be created. Please try again.`,
  Headers: {
    Date: $localize`:@@audit.auditorCapacity.excelDate:Date`,
    Status: $localize`:@@audit.auditorCapacity.excelStatus:Status`,
    EventHours: $localize`:@@audit.auditorCapacity.eventHours:Event Hours`,
    EventMinutes: $localize`:@@audit.auditorCapacity.eventMinutes:Event Minutes`,
    Available: $localize`:@@audit.auditorCapacity.availableHours:Available Hours`,
    OvertimeHours: $localize`:@@audit.auditorCapacity.overtimeHours:Overtime Hours`,
    OvertimeMinutes: $localize`:@@audit.auditorCapacity.overtimeMinutes:Overtime Minutes`,
    Total: $localize`:@@audit.auditorCapacity.totalHours:Total Hours`,
  },
  MonthTotals: $localize`:@@audit.auditorCapacity.monthTotals:Month Totals`,
  InvalidValueTitle: $localize`:@@audit.auditorCapacity.invalidValueTitle:Invalid value`,
  InvalidStatus: $localize`:@@audit.auditorCapacity.invalidStatus:Pick a status from the list.`,
  InvalidEvent: $localize`:@@audit.auditorCapacity.invalidEvent:Event time can only be set when Status is "Organization Event And Training" — pick from the list.`,
  InvalidOvertime: $localize`:@@audit.auditorCapacity.invalidOvertime:Overtime (max 4 h) can only be added on Available, Public Holiday or Organization Event days — pick from the list.`,
  instructions: (auditor: string, period: string): string[] => {
    const exported = new Date().toLocaleString(CAPACITY_DATE_LOCALE);
    return [
      $localize`:@@audit.auditorCapacity.instrTitle:Auditor Capacity — Excel Export`,
      '',
      $localize`:@@audit.auditorCapacity.instrAuditor:Auditor: ${auditor}:AUDITOR:`,
      $localize`:@@audit.auditorCapacity.instrPeriod:Period: ${period}:PERIOD:`,
      $localize`:@@audit.auditorCapacity.instrExported:Exported: ${exported}:EXPORTED:`,
      '',
      $localize`:@@audit.auditorCapacity.instrIntro:The "Capacity" sheet holds the values from the page at export time. You can edit them in Excel:`,
      $localize`:@@audit.auditorCapacity.instrDate:• Date — one row per day of the month. Do not edit dates or headers; the import matches on them.`,
      $localize`:@@audit.auditorCapacity.instrStatus:• Status — pick from the dropdown. Weekend rows (Sat/Sun) are fixed.`,
      $localize`:@@audit.auditorCapacity.instrEvent:• Event Hours / Event Minutes — only for "Organization Event And Training"; otherwise they show __.`,
      $localize`:@@audit.auditorCapacity.instrAvailable:• Available Hours — calculated: preset hours per status; for events = 9 h − event time.`,
      $localize`:@@audit.auditorCapacity.instrOvertime:• Overtime Hours / Minutes — only on Available, Public Holiday and Organization Event days (max 4 h); otherwise __.`,
      $localize`:@@audit.auditorCapacity.instrTotal:• Total Hours — Available + Overtime. Month totals are at the bottom.`,
      $localize`:@@audit.auditorCapacity.instrRed:• Cells highlighted in red hold a value the current Status ignores (e.g. event time left after changing the status).`,
      '',
      $localize`:@@audit.auditorCapacity.instrFormat:Hours are shown as hours.minutes — 6.50 means 6 h 50 min.`,
      '',
      $localize`:@@audit.auditorCapacity.instrImport1:Import: save this file and use "Import from Excel" in the capacity modal. Only next month's days can be imported;`,
      $localize`:@@audit.auditorCapacity.instrImport2:you can delete rows you don't want to change — days missing from the file keep their current values.`,
      $localize`:@@audit.auditorCapacity.instrImport3:If any row breaks a rule, nothing is imported and every problem is listed.`,
    ];
  },

  /* ── Import ── */
  ImportButton: $localize`:@@audit.auditorCapacity.importExcel:Import from Excel`,
  Importing: $localize`:@@audit.auditorCapacity.importing:Importing…`,
  ImportSuccessSummary: $localize`:@@audit.auditorCapacity.importSuccessSummary:Excel imported`,
  importSuccessDetail: (count: number, period: string) =>
    count === 1
      ? $localize`:@@audit.auditorCapacity.importSuccessDetailOne:1 day of ${period}:PERIOD: imported. Review and click Save Capacity to keep it.`
      : $localize`:@@audit.auditorCapacity.importSuccessDetail:${count}:COUNT: days of ${period}:PERIOD: imported. Review and click Save Capacity to keep them.`,
  importBlockedSummary: (count: number) =>
    count === 1
      ? $localize`:@@audit.auditorCapacity.importBlockedOne:Import blocked — 1 issue`
      : $localize`:@@audit.auditorCapacity.importBlocked:Import blocked — ${count}:COUNT: issues`,
  rowPrefix: (excelRow: number, dateLabel: string) =>
    dateLabel
      ? $localize`:@@audit.auditorCapacity.rowPrefixDate:Row ${excelRow}:ROW: (${dateLabel}:DATE:)`
      : $localize`:@@audit.auditorCapacity.rowPrefix:Row ${excelRow}:ROW:`,
  BadFile: $localize`:@@audit.auditorCapacity.badFile:The file could not be read. Please upload an .xlsx file exported from this page.`,
  missingSheet: (sheet: string) =>
    $localize`:@@audit.auditorCapacity.missingSheet:The file has no "${sheet}:SHEET:" sheet. Use the file exported from this page.`,
  badHeader: (column: string, expected: string, found: string) =>
    found
      ? $localize`:@@audit.auditorCapacity.badHeader:Column ${column}:COLUMN: header should be "${expected}:EXPECTED:" but is "${found}:FOUND:". Do not change the headers.`
      : $localize`:@@audit.auditorCapacity.badHeaderEmpty:Column ${column}:COLUMN: header should be "${expected}:EXPECTED:" but is empty. Do not change the headers.`,
  NoRows: $localize`:@@audit.auditorCapacity.noRows:The file has no day rows to import.`,
  InvalidDate: $localize`:@@audit.auditorCapacity.invalidDate:the date could not be read. Do not edit the Date column.`,
  wrongMonth: (period: string) =>
    $localize`:@@audit.auditorCapacity.wrongMonth:date is not in ${period}:PERIOD: — only next month's capacity can be imported.`,
  DuplicateDate: $localize`:@@audit.auditorCapacity.duplicateDate:this date appears more than once in the file.`,
  unknownStatus: (status: string) =>
    status
      ? $localize`:@@audit.auditorCapacity.unknownStatus:status "${status}:STATUS:" is not a valid status — pick one from the dropdown.`
      : $localize`:@@audit.auditorCapacity.emptyStatus:status is empty — pick one from the dropdown.`,
  WeekendFixed: $localize`:@@audit.auditorCapacity.weekendFixed:Saturday / Sunday rows are fixed as Weekend and cannot have another status.`,
  WeekendNotPickable: $localize`:@@audit.auditorCapacity.weekendNotPickable:"Weekend" can only be used on Saturday / Sunday.`,
  NotANumber: (field: string, value: string) =>
    $localize`:@@audit.auditorCapacity.notANumber:${field}:FIELD: "${value}:VALUE:" is not a whole number.`,
  eventNotAllowed: (status: string) =>
    $localize`:@@audit.auditorCapacity.eventNotAllowed:event time is only allowed for "Organization Event And Training", not "${status}:STATUS:" — set it to __.`,
  eventHoursRange: (max: number) =>
    $localize`:@@audit.auditorCapacity.eventHoursRange:Event Hours must be between 0 and ${max}:MAX:.`,
  eventAtMax: (max: number) =>
    $localize`:@@audit.auditorCapacity.eventAtMax:Event Minutes must be 0 when Event Hours is ${max}:MAX: (max ${max}:MAX: h).`,
  overtimeNotAllowed: (status: string) =>
    $localize`:@@audit.auditorCapacity.overtimeNotAllowed:overtime is only allowed on Available, Public Holiday or Organization Event days, not "${status}:STATUS:" — set it to __.`,
  overtimeHoursRange: (max: number) =>
    $localize`:@@audit.auditorCapacity.overtimeHoursRange:Overtime Hours must be between 0 and ${max}:MAX:.`,
  overtimeAtMax: (max: number) =>
    $localize`:@@audit.auditorCapacity.overtimeAtMax:Overtime Minutes must be 0 when Overtime Hours is ${max}:MAX: (max ${max}:MAX: h).`,
  minutesStep: (field: string, step: number) =>
    $localize`:@@audit.auditorCapacity.minutesStep:${field}:FIELD: must be 0–55 in steps of ${step}:STEP:.`,
  availableMismatch: (found: string, expected: string, status: string) =>
    $localize`:@@audit.auditorCapacity.availableMismatch:Available Hours is ${found}:FOUND: but should be ${expected}:EXPECTED: for "${status}:STATUS:".`,
  totalMismatch: (found: string, expected: string) =>
    $localize`:@@audit.auditorCapacity.totalMismatch:Total Hours is ${found}:FOUND: but should be ${expected}:EXPECTED: (Available + Overtime).`,
};

/**
 * Status labels and column headers of the Excel in every app language, so a
 * file exported in one language can be imported in another. Keep in sync with
 * the targets of the matching ids in src/locale/translation/translation.*.xlf.
 */
export const CAPACITY_EXCEL_IMPORT_ALIASES: {
  statuses: Record<CapacityStatus, readonly string[]>;
  headers: Record<keyof typeof CAPACITY_EXCEL_LABELS.Headers, readonly string[]>;
  monthTotals: readonly string[];
} = {
  // Order in every list: en, es, de, fr, ar.
  statuses: {
    [CapacityStatuses.Available]: ['Available', 'Disponible', 'Verfügbar', 'Disponible', 'متاح'],
    [CapacityStatuses.FullDayLeave]: ['Full Day Leave', 'Permiso de día completo', 'Ganztägige Abwesenheit', 'Congé journée complète', 'إجازة يوم كامل'],
    [CapacityStatuses.FirstHalfLeave]: ['First Half Day Leave', 'Permiso de primera media jornada', 'Abwesenheit erste Tageshälfte', 'Congé première demi-journée', 'إجازة النصف الأول من اليوم'],
    [CapacityStatuses.SecondHalfLeave]: ['Second Half Day Leave', 'Permiso de segunda media jornada', 'Abwesenheit zweite Tageshälfte', 'Congé seconde demi-journée', 'إجازة النصف الثاني من اليوم'],
    [CapacityStatuses.Vacation]: ['Vacation', 'Vacaciones', 'Urlaub', 'Vacances', 'عطلة'],
    [CapacityStatuses.PublicHoliday]: ['Public Holiday', 'Día festivo', 'Feiertag', 'Jour férié', 'عطلة رسمية'],
    [CapacityStatuses.OrganizationEvent]: ['Organization Event And Training', 'Evento y formación de la organización', 'Organisationsveranstaltung und Schulung', "Événement et formation de l'organisation", 'فعالية وتدريب المؤسسة'],
    [CapacityStatuses.Weekend]: ['Weekend', 'Fin de semana', 'Wochenende', 'Week-end', 'عطلة نهاية الأسبوع'],
  },
  headers: {
    Date: ['Date', 'Fecha', 'Datum', 'Date', 'التاريخ'],
    Status: ['Status', 'Estado', 'Status', 'Statut', 'الحالة'],
    EventHours: ['Event Hours', 'Horas del evento', 'Veranstaltungsstunden', "Heures d'événement", 'ساعات الفعالية'],
    EventMinutes: ['Event Minutes', 'Minutos del evento', 'Veranstaltungsminuten', "Minutes d'événement", 'دقائق الفعالية'],
    Available: ['Available Hours', 'Horas disponibles', 'Verfügbare Stunden', 'Heures disponibles', 'الساعات المتاحة'],
    OvertimeHours: ['Overtime Hours', 'Horas extra', 'Überstunden', 'Heures supplémentaires', 'ساعات العمل الإضافي'],
    OvertimeMinutes: ['Overtime Minutes', 'Minutos extra', 'Überstundenminuten', 'Minutes supplémentaires', 'دقائق العمل الإضافي'],
    Total: ['Total Hours', 'Horas totales', 'Gesamtstunden', 'Heures totales', 'إجمالي الساعات'],
  },
  monthTotals: ['Month Totals', 'Totales del mes', 'Monatssummen', 'Totaux du mois', 'إجماليات الشهر'],
};

/** "auditor-capacity_Amy-Elsner_2026-12.xlsx" (ASCII only, so it's the same in every language). */
export function capacityExportFileName(auditor: string, month: number, year: number): string {
  const safeName = auditor.trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'auditor';
  return `auditor-capacity_${safeName}_${year}-${String(month + 1).padStart(2, '0')}.xlsx`;
}

/** "Dec 2026" */
export function capacityPeriodShort(month: number, year: number): string {
  return `${CAPACITY_MONTH_SHORT_LABELS[month]} ${year}`;
}

/** "December 2026" */
export function capacityPeriodLong(month: number, year: number): string {
  return `${CAPACITY_MONTH_LABELS[month]} ${year}`;
}

/** "Organization Event And Training - 1.30 hrs" — minutes shown after the dot (5 min → 0.05). */
export function capacityEventLabel(hours: number, minutes: number): string {
  const status = CAPACITY_STATUS_LABELS[CapacityStatuses.OrganizationEvent];
  const time = formatEventTime(hours, minutes);
  return $localize`:@@audit.auditorCapacity.eventLabel:${status}:STATUS: - ${time}:TIME: hrs`;
}

/** "2 h" — event / overtime hour dropdown option. */
export function hourOptionLabel(hours: number): string {
  return $localize`:@@audit.auditorCapacity.hourOption:${hours}:HOURS: h`;
}

/** "05 min" — event / overtime minute dropdown option. */
export function minuteOptionLabel(minutes: string): string {
  return $localize`:@@audit.auditorCapacity.minuteOption:${minutes}:MINUTES: min`;
}

export function formatEventTime(hours: number, minutes: number): string {
  return `${hours}.${minutes.toString().padStart(2, '0')}`;
}
