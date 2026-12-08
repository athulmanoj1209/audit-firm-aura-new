import type { CapacityDayRow } from '../models/auditor-capacity.model';
import {
  CapacityStatuses,
  type CapacityStatus,
  CAPACITY_EVENT_MAX_HOURS,
  CAPACITY_EVENT_MINUTE_STEP,
  CAPACITY_EXCEL,
  CAPACITY_HOURS_BY_STATUS,
  CAPACITY_OVERTIME_MAX_HOURS,
  CAPACITY_OVERTIME_STATUSES,
  CAPACITY_WORKING_DAY_HOURS,
} from '../constants/auditor-capacity.constants';
import {
  CAPACITY_DATE_LOCALE,
  CAPACITY_EXCEL_LABELS,
  CAPACITY_STATUS_LABELS,
  capacityPeriodLong,
} from '../constants/auditor-capacity-labels.constants';
import {
  availableMinutesOf,
  canAddOvertime,
  formatMinutes,
  isWeekendIso,
  overtimeMinutesOf,
  parseIsoDate,
} from './auditor-capacity.helper';

/*
 * Exports the capacity table currently on the page (one auditor-month) to
 * Excel, keeping the page's rules so the file can be edited and imported back:
 *   - Date / calculated columns are locked (sheet protection);
 *   - Status is a dropdown; weekend rows are fixed;
 *   - Event / Overtime cells are dependent dropdowns that only offer "__"
 *     when the row's Status doesn't allow them;
 *   - Available / Total are formulas over hidden minute columns, shown in
 *     the page's format (presets as-is, otherwise hours.minutes).
 * ExcelJS is imported lazily so it's only downloaded when Export is used.
 */

const C = CAPACITY_EXCEL.Columns;
const NA = CAPACITY_EXCEL.NotApplicable;
const ALL_STATUSES = Object.values(CapacityStatuses) as CapacityStatus[];
const PICKABLE_STATUSES = ALL_STATUSES.filter((s) => s !== CapacityStatuses.Weekend);
const MINUTES = Array.from({ length: 60 / CAPACITY_EVENT_MINUTE_STEP }, (_, i) => i * CAPACITY_EVENT_MINUTE_STEP);
const upTo = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);
const statusLabel = (s: CapacityStatus) => CAPACITY_STATUS_LABELS[s];
/** Arabic build → sheets open right-to-left (column A on the right). Display only: cell addresses don't change, so the import is unaffected. */
const IS_RTL = CAPACITY_DATE_LOCALE.toLowerCase().startsWith('ar');

/* ── "Lists" sheet layout (absolute refs used by validations + formulas) ── */

const L = CAPACITY_EXCEL.SheetLists;
const lists = {
  /** A: every status label · B: its preset hours (VLOOKUP table). */
  lookup: `${L}!$A$1:$B$${ALL_STATUSES.length}`,
  /** C: statuses offered in the dropdown (no Weekend). */
  statuses: `${L}!$C$1:$C$${PICKABLE_STATUSES.length}`,
  /** D: event hours 0…9. */
  eventHours: `${L}!$D$1:$D$${CAPACITY_EVENT_MAX_HOURS + 1}`,
  /** E: minutes 0…55. */
  minutes: `${L}!$E$1:$E$${MINUTES.length}`,
  /** F: overtime hours 0…4. */
  overtimeHours: `${L}!$F$1:$F$${CAPACITY_OVERTIME_MAX_HOURS + 1}`,
  /** G1: "__" (not applicable). */
  na: `${L}!$G$1`,
  /** H1: 0 (only minute allowed at the hour cap). */
  zero: `${L}!$H$1`,
  /** I: statuses that allow overtime. */
  overtimeStatuses: `${L}!$I$1:$I$${CAPACITY_OVERTIME_STATUSES.length}`,
  /** J1: the event status label. */
  event: `${L}!$J$1`,
};

/** Excel formula: minutes in `ref` → page format ("9", "6.50"). */
const hm = (ref: string) => `INT(${ref}/60)&IF(MOD(${ref},60)=0,"","."&TEXT(MOD(${ref},60),"00"))`;
const isEventF = (r: number) => `$${C.Status}${r}=${lists.event}`;
const allowsOvertimeF = (r: number) => `COUNTIF(${lists.overtimeStatuses},$${C.Status}${r})>0`;

/** Page-style hours, cached as the formula result (Excel recalculates on open anyway). */
export function availableDisplay(row: CapacityDayRow): string | number {
  return row.status === CapacityStatuses.OrganizationEvent
    ? formatMinutes(availableMinutesOf(row))
    : CAPACITY_HOURS_BY_STATUS[row.status];
}

export function totalDisplay(row: CapacityDayRow): string | number {
  const ot = overtimeMinutesOf(row);
  return ot === 0 ? availableDisplay(row) : formatMinutes(availableMinutesOf(row) + ot);
}

const COLORS = {
  headerFill: 'FF1E3A8A',
  headerFont: 'FFFFFFFF',
  lockedFill: 'FFF1F5F9',
  weekendFill: 'FFE2E8F0',
  naFill: 'FFF1F5F9',
  naFont: 'FF94A3B8',
  invalidFill: 'FFFEE2E2',
  invalidFont: 'FFB91C1C',
  totalFill: 'FFE0E7FF',
  border: 'FFCBD5E1',
} as const;

type ExcelJsModule = typeof import('exceljs');

/**
 * Lazy-loads ExcelJS and returns its Workbook class. exceljs is a CommonJS
 * bundle, so behind a dynamic import its exports sit on `default` (named
 * `Workbook` is undefined) — read `default` first, fall back to the named export.
 */
export async function loadWorkbookClass(): Promise<ExcelJsModule['Workbook']> {
  const mod = (await import('exceljs')) as ExcelJsModule & { default?: ExcelJsModule };
  const Workbook = mod.default?.Workbook ?? mod.Workbook;
  if (typeof Workbook !== 'function') throw new Error('ExcelJS Workbook class could not be loaded');
  return Workbook;
}

/** Builds the .xlsx for the given page rows. */
export async function buildCapacityWorkbook(
  rows: CapacityDayRow[],
  auditorName: string,
  month: number,
  year: number,
): Promise<Blob> {
  const wb = new (await loadWorkbookClass())();
  wb.creator = 'CygnusAura';
  wb.created = new Date();
  wb.calcProperties.fullCalcOnLoad = true;

  /* ── Capacity (first tab, opens by default) ───────────────────────────── */
  const ws = wb.addWorksheet(CAPACITY_EXCEL.SheetCapacity, {
    views: [{ state: 'frozen', ySplit: CAPACITY_EXCEL.HeaderRow, rightToLeft: IS_RTL }],
  });

  /* ── Instructions ─────────────────────────────────────────────────────── */
  const info = wb.addWorksheet(CAPACITY_EXCEL.SheetInstructions, {
    views: [{ rightToLeft: IS_RTL }],
  });
  info.getColumn(1).width = 120;
  CAPACITY_EXCEL_LABELS.instructions(auditorName, capacityPeriodLong(month, year)).forEach((line, i) => {
    const cell = info.getCell(i + 1, 1);
    cell.value = line;
    if (i === 0) cell.font = { bold: true, size: 14 };
  });

  /* ── Lists (hidden) ───────────────────────────────────────────────────── */
  const ls = wb.addWorksheet(L, { state: 'hidden' });
  ALL_STATUSES.forEach((s, i) => {
    ls.getCell(`A${i + 1}`).value = statusLabel(s);
    ls.getCell(`B${i + 1}`).value = CAPACITY_HOURS_BY_STATUS[s];
  });
  PICKABLE_STATUSES.forEach((s, i) => (ls.getCell(`C${i + 1}`).value = statusLabel(s)));
  upTo(CAPACITY_EVENT_MAX_HOURS).forEach((h, i) => (ls.getCell(`D${i + 1}`).value = h));
  MINUTES.forEach((m, i) => (ls.getCell(`E${i + 1}`).value = m));
  upTo(CAPACITY_OVERTIME_MAX_HOURS).forEach((h, i) => (ls.getCell(`F${i + 1}`).value = h));
  ls.getCell('G1').value = NA;
  ls.getCell('H1').value = 0;
  CAPACITY_OVERTIME_STATUSES.forEach((s, i) => (ls.getCell(`I${i + 1}`).value = statusLabel(s)));
  ls.getCell('J1').value = statusLabel(CapacityStatuses.OrganizationEvent);
  await ls.protect(CAPACITY_EXCEL.ProtectPassword, {});

  /* ── Capacity: header ─────────────────────────────────────────────────── */
  const H = CAPACITY_EXCEL_LABELS.Headers;
  const columnSpec: [string, string, number][] = [
    [C.Date, H.Date, 20],
    [C.Status, H.Status, 34],
    [C.EventHours, H.EventHours, 13],
    [C.EventMinutes, H.EventMinutes, 15],
    [C.Available, H.Available, 16],
    [C.OvertimeHours, H.OvertimeHours, 16],
    [C.OvertimeMinutes, H.OvertimeMinutes, 18],
    [C.Total, H.Total, 13],
  ];
  const header = ws.getRow(CAPACITY_EXCEL.HeaderRow);
  for (const [col, title, width] of columnSpec) {
    ws.getColumn(col).width = width;
    const cell = header.getCell(col);
    cell.value = title;
    cell.font = { bold: true, color: { argb: COLORS.headerFont } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerFill } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  }
  header.height = 22;
  for (const col of [C.AvailableMinutes, C.OvertimeMinutesCalc, C.IsoDate]) ws.getColumn(col).hidden = true;

  const thin = { style: 'thin' as const, color: { argb: COLORS.border } };
  const border = { top: thin, left: thin, bottom: thin, right: thin };
  const solid = (argb: string) => ({ type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb } });

  const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  const first = CAPACITY_EXCEL.FirstDataRow;
  const last = first + sorted.length - 1;

  /* ── Capacity: one row per day, with the page's current values ────────── */
  sorted.forEach((row, i) => {
    const r = first + i;
    const weekend = isWeekendIso(row.date);
    const isEvent = row.status === CapacityStatuses.OrganizationEvent;
    const overtimeOk = canAddOvertime(row);

    const set = (col: string, value: unknown) => {
      const cell = ws.getCell(`${col}${r}`);
      cell.value = value as never;
      cell.border = border;
      return cell;
    };

    /** Unlocked dropdown cell (weekend rows stay locked, no dropdown). */
    const editable = (col: string, value: unknown, formula: string, error: string) => {
      const cell = set(col, value);
      if (weekend) return cell;
      cell.protection = { locked: false };
      cell.dataValidation = {
        type: 'list', allowBlank: false, formulae: [formula],
        showErrorMessage: true, errorStyle: 'stop',
        errorTitle: CAPACITY_EXCEL_LABELS.InvalidValueTitle, error,
      };
      return cell;
    };

    // Date (locked) + hidden ISO date for the import.
    set(C.Date, parseIsoDate(row.date).toLocaleDateString(CAPACITY_DATE_LOCALE, {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
    }));
    ws.getCell(`${C.IsoDate}${r}`).value = row.date;

    editable(C.Status, statusLabel(row.status), lists.statuses, CAPACITY_EXCEL_LABELS.InvalidStatus);

    // Event time: values only on event rows; "__" (the only choice) otherwise.
    editable(
      C.EventHours, isEvent ? row.eventHours : NA,
      `IF(${isEventF(r)},${lists.eventHours},${lists.na})`, CAPACITY_EXCEL_LABELS.InvalidEvent,
    );
    editable(
      C.EventMinutes, isEvent ? row.eventMinutes : NA,
      `IF(NOT(${isEventF(r)}),${lists.na},IF(N($${C.EventHours}${r})>=${CAPACITY_EVENT_MAX_HOURS},${lists.zero},${lists.minutes}))`,
      CAPACITY_EXCEL_LABELS.InvalidEvent,
    );

    // Overtime: values only where the status allows it (max 4 h); "__" otherwise.
    editable(
      C.OvertimeHours, overtimeOk ? (row.overtimeHours ?? 0) : NA,
      `IF(${allowsOvertimeF(r)},${lists.overtimeHours},${lists.na})`, CAPACITY_EXCEL_LABELS.InvalidOvertime,
    );
    editable(
      C.OvertimeMinutes, overtimeOk ? (row.overtimeMinutes ?? 0) : NA,
      `IF(NOT(${allowsOvertimeF(r)}),${lists.na},IF(N($${C.OvertimeHours}${r})>=${CAPACITY_OVERTIME_MAX_HOURS},${lists.zero},${lists.minutes}))`,
      CAPACITY_EXCEL_LABELS.InvalidOvertime,
    );

    // Hidden minute helpers (numeric — feed Available / Total and the month totals).
    ws.getCell(`${C.AvailableMinutes}${r}`).value = {
      formula:
        `IFERROR(IF(${isEventF(r)},MAX(0,${CAPACITY_WORKING_DAY_HOURS * 60}-(N(${C.EventHours}${r})*60+N(${C.EventMinutes}${r}))),` +
        `VLOOKUP($${C.Status}${r},${lists.lookup},2,FALSE)*60),0)`,
      result: availableMinutesOf(row),
    };
    ws.getCell(`${C.OvertimeMinutesCalc}${r}`).value = {
      formula:
        `IF(${allowsOvertimeF(r)},MIN(${CAPACITY_OVERTIME_MAX_HOURS * 60},N(${C.OvertimeHours}${r})*60+N(${C.OvertimeMinutes}${r})),0)`,
      result: overtimeMinutesOf(row),
    };

    // Available / Total — page format (preset as-is; otherwise hours.minutes).
    set(C.Available, {
      formula: `IF(${isEventF(r)},${hm(`${C.AvailableMinutes}${r}`)},IFERROR(VLOOKUP($${C.Status}${r},${lists.lookup},2,FALSE),0))`,
      result: availableDisplay(row),
    });
    set(C.Total, {
      formula: `IF(${C.OvertimeMinutesCalc}${r}=0,${C.Available}${r},${hm(`(${C.AvailableMinutes}${r}+${C.OvertimeMinutesCalc}${r})`)})`,
      result: totalDisplay(row),
    });

    // Styling: centred numbers, locked cells shaded, weekend rows greyed.
    for (const [col] of columnSpec) {
      if (col !== C.Date && col !== C.Status) ws.getCell(`${col}${r}`).alignment = { horizontal: 'center' };
    }
    for (const col of [C.Available, C.Total]) ws.getCell(`${col}${r}`).font = { bold: true };
    for (const col of [C.Date, C.Available, C.Total]) ws.getCell(`${col}${r}`).fill = solid(COLORS.lockedFill);
    if (weekend) {
      for (const [col] of columnSpec) ws.getCell(`${col}${r}`).fill = solid(COLORS.weekendFill);
    }
  });

  /* ── Month totals ─────────────────────────────────────────────────────── */
  const t = last + 1;
  const sumAvail = `SUM(${C.AvailableMinutes}${first}:${C.AvailableMinutes}${last})`;
  const sumOt = `SUM(${C.OvertimeMinutesCalc}${first}:${C.OvertimeMinutesCalc}${last})`;
  const availTotal = sorted.reduce((s, row) => s + availableMinutesOf(row), 0);
  const otTotal = sorted.reduce((s, row) => s + overtimeMinutesOf(row), 0);
  ws.mergeCells(`${C.Date}${t}:${C.EventMinutes}${t}`);
  ws.getCell(`${C.Date}${t}`).value = CAPACITY_EXCEL_LABELS.MonthTotals;
  ws.getCell(`${C.Available}${t}`).value = { formula: hm(sumAvail), result: formatMinutes(availTotal) };
  ws.mergeCells(`${C.OvertimeHours}${t}:${C.OvertimeMinutes}${t}`);
  ws.getCell(`${C.OvertimeHours}${t}`).value = { formula: hm(sumOt), result: formatMinutes(otTotal) };
  ws.getCell(`${C.Total}${t}`).value = { formula: hm(`(${sumAvail}+${sumOt})`), result: formatMinutes(availTotal + otTotal) };
  for (const [col] of columnSpec) {
    const cell = ws.getCell(`${col}${t}`);
    cell.font = { bold: true };
    cell.fill = solid(COLORS.totalFill);
    // "Month Totals" label sits at the reading-start edge (right in Arabic).
    cell.alignment = { horizontal: col === C.Date ? (IS_RTL ? 'right' : 'left') : 'center' };
    cell.border = border;
  }

  /* ── Conditional formatting ───────────────────────────────────────────── */
  const naStyle = {
    font: { color: { argb: COLORS.naFont } },
    fill: { type: 'pattern' as const, pattern: 'solid' as const, bgColor: { argb: COLORS.naFill } },
  };
  const invalidStyle = {
    font: { color: { argb: COLORS.invalidFont }, bold: true },
    fill: { type: 'pattern' as const, pattern: 'solid' as const, bgColor: { argb: COLORS.invalidFill } },
  };
  ws.addConditionalFormatting({
    ref: `${C.EventHours}${first}:${C.EventMinutes}${last}`,
    rules: [
      // A value left behind after Status stopped being an event → red (the formulas ignore it).
      {
        type: 'expression', priority: 1, style: invalidStyle,
        formulae: [`AND($${C.Status}${first}<>${lists.event},${C.EventHours}${first}<>"${NA}")`],
      },
      { type: 'cellIs', priority: 2, operator: 'equal', formulae: [`"${NA}"`], style: naStyle },
    ],
  });
  ws.addConditionalFormatting({
    ref: `${C.OvertimeHours}${first}:${C.OvertimeMinutes}${last}`,
    rules: [
      {
        type: 'expression', priority: 3, style: invalidStyle,
        formulae: [`AND(COUNTIF(${lists.overtimeStatuses},$${C.Status}${first})=0,${C.OvertimeHours}${first}<>"${NA}")`],
      },
      { type: 'cellIs', priority: 4, operator: 'equal', formulae: [`"${NA}"`], style: naStyle },
    ],
  });

  /* ── Protect: only Status / Event / Overtime cells stay editable ──────── */
  await ws.protect(CAPACITY_EXCEL.ProtectPassword, {
    selectLockedCells: true,
    selectUnlockedCells: true,
    formatColumns: true,
  });

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], { type: CAPACITY_EXCEL.MimeType });
}

/** Triggers a browser download for `blob`. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
