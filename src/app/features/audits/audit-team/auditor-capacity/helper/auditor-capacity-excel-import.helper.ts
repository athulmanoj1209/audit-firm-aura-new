import type {
  CapacityDayRow,
  CapacityImportError,
  CapacityImportRawRow,
  CapacityImportResult,
} from '../models/auditor-capacity.model';
import {
  CapacityStatuses,
  type CapacityStatus,
  CAPACITY_EVENT_MAX_HOURS,
  CAPACITY_EVENT_MINUTE_STEP,
  CAPACITY_EXCEL,
  CAPACITY_OVERTIME_MAX_HOURS,
  CAPACITY_OVERTIME_STATUSES,
} from '../constants/auditor-capacity.constants';
import {
  CAPACITY_EXCEL_IMPORT_ALIASES,
  CAPACITY_EXCEL_LABELS,
  CAPACITY_MONTH_LABELS,
  CAPACITY_MONTH_SHORT_LABELS,
  CAPACITY_STATUS_LABELS,
  capacityPeriodLong,
} from '../constants/auditor-capacity-labels.constants';
import { isWeekendIso, parseIsoDate, toIsoDate } from './auditor-capacity.helper';
import { availableDisplay, loadWorkbookClass, totalDisplay } from './auditor-capacity-excel.helper';

/*
 * Imports a capacity Excel (the file exported from the modal) back into the table.
 *
 *   File ──read──▶ CapacityImportRawRow[] ──validate──▶ { rows: CapacityDayRow[], errors[] }
 *
 * Reading only copies cell values into an array; validation is a pure function
 * that applies the same rules as the modal table and collects EVERY problem,
 * so the caller can block the whole import and list all reasons at once.
 */

const C = CAPACITY_EXCEL.Columns;
const L = CAPACITY_EXCEL_LABELS;
const NA = CAPACITY_EXCEL.NotApplicable;
const ALIASES = CAPACITY_EXCEL_IMPORT_ALIASES;
const ENGLISH_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/* ── 1. Read: .xlsx → raw array ───────────────────────────────────────── */

/** ExcelJS cell value → plain value (formula → its cached result, rich text → text). */
function plainValue(value: unknown): unknown {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'object') {
    const v = value as { result?: unknown; richText?: { text: string }[]; text?: string; error?: string };
    if ('result' in v || 'formula' in v || 'sharedFormula' in v) return plainValue(v.result);
    if (v.richText) return v.richText.map((t) => t.text).join('');
    if (typeof v.text === 'string') return v.text;
    if (v.error) return v.error;
    return null;
  }
  return value;
}

const asText = (value: unknown): string => {
  const v = plainValue(value);
  if (v === null) return '';
  if (v instanceof Date) return toIsoDate(new Date(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate()));
  return String(v).trim();
};

/** yyyy-MM-dd that is a real calendar date, else null. */
function validIso(text: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  return toIsoDate(parseIsoDate(text)) === text ? text : null;
}

/** "Tue, 01 Dec 2026" (the Date column format) → ISO; null if unreadable. Fallback only — the hidden ISO column is the real key. */
function isoFromDateLabel(label: string): string | null {
  const m = /(\d{1,2})\.?\s+([^\s\d.,]+)\.?\s+(\d{4})/u.exec(label);
  if (!m) return validIso(label);
  const word = m[2].toLowerCase();
  const month = [...CAPACITY_MONTH_LABELS, ...CAPACITY_MONTH_SHORT_LABELS, ...ENGLISH_MONTHS]
    .findIndex((name) => name.toLowerCase() === word || name.slice(0, 3).toLowerCase() === word.slice(0, 3)) % 12;
  if (month < 0) return null;
  const day = Number(m[1]);
  const year = Number(m[3]);
  const date = new Date(year, month, day);
  return date.getMonth() === month ? toIsoDate(date) : null;
}

/** Reads the "Capacity" sheet into one raw entry per day row (file-level problems → errors). */
export async function readCapacityWorkbook(
  file: File,
): Promise<{ rows: CapacityImportRawRow[]; errors: CapacityImportError[] }> {
  const fail = (message: string) => ({ rows: [], errors: [{ excelRow: null, message }] });

  if (!file.name.toLowerCase().endsWith('.xlsx')) return fail(L.BadFile);

  const wb = new (await loadWorkbookClass())();
  try {
    await wb.xlsx.load(await file.arrayBuffer());
  } catch {
    return fail(L.BadFile);
  }

  const ws = wb.getWorksheet(CAPACITY_EXCEL.SheetCapacity);
  if (!ws) return fail(L.missingSheet(CAPACITY_EXCEL.SheetCapacity));

  // Headers must be untouched — the columns are the import contract (any app language is accepted).
  const header = ws.getRow(CAPACITY_EXCEL.HeaderRow);
  const headerErrors: CapacityImportError[] = [];
  for (const key of Object.keys(L.Headers) as (keyof typeof L.Headers)[]) {
    const found = asText(header.getCell(C[key]).value);
    if (![L.Headers[key], ...ALIASES.headers[key]].some((h) => sameText(h, found))) {
      headerErrors.push({ excelRow: CAPACITY_EXCEL.HeaderRow, message: L.badHeader(C[key], L.Headers[key], found) });
    }
  }
  if (headerErrors.length) return { rows: [], errors: headerErrors };

  const rows: CapacityImportRawRow[] = [];
  for (let r = CAPACITY_EXCEL.FirstDataRow; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const cell = (col: string) => row.getCell(col).value;
    const dateLabel = asText(cell(C.Date));
    const isoText = asText(cell(C.IsoDate));
    const status = asText(cell(C.Status));

    // Skip empty rows and the "Month Totals" row.
    if (!dateLabel && !isoText && !status) continue;
    if ([L.MonthTotals, ...ALIASES.monthTotals].some((t) => sameText(t, dateLabel))) continue;

    rows.push({
      excelRow: r,
      isoDate: validIso(isoText) ?? isoFromDateLabel(dateLabel),
      dateLabel,
      status,
      eventHours: plainValue(cell(C.EventHours)),
      eventMinutes: plainValue(cell(C.EventMinutes)),
      available: plainValue(cell(C.Available)),
      overtimeHours: plainValue(cell(C.OvertimeHours)),
      overtimeMinutes: plainValue(cell(C.OvertimeMinutes)),
      total: plainValue(cell(C.Total)),
    });
  }

  if (!rows.length) return fail(L.NoRows);
  return { rows, errors: [] };
}

/* ── 2. Validate: raw array → table rows (pure) ───────────────────────── */

/** Status label in any app language (or the code) → status code, case-insensitive. */
const STATUS_BY_TEXT = new Map<string, CapacityStatus>(
  (Object.entries(CAPACITY_STATUS_LABELS) as [CapacityStatus, string][]).flatMap(([code, label]) =>
    [label, code, ...ALIASES.statuses[code]].map((text) => [text.trim().toLowerCase(), code] as const),
  ),
);

/** Blank / "__" → null (not set); whole number ≥ 0 → number; anything else → invalid. */
type Parsed = { ok: true; value: number | null } | { ok: false; text: string };
function parseWhole(value: unknown): Parsed {
  if (value === null || value === undefined) return { ok: true, value: null };
  const text = String(value).trim();
  if (text === '' || text === NA) return { ok: true, value: null };
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) return { ok: true, value };
  if (/^\d+$/.test(text)) return { ok: true, value: Number(text) };
  return { ok: false, text };
}

/** Number / text cell → the page's display text ("9", "4.5", "6.30"); null when blank. */
function displayText(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  const text = typeof value === 'number' ? String(Number(value.toFixed(4))) : String(value).trim();
  return text === '' ? null : text;
}

const isMinuteStep = (m: number) => m >= 0 && m < 60 && m % CAPACITY_EVENT_MINUTE_STEP === 0;

/**
 * Applies the modal table's rules to every raw row and returns the rows to
 * insert plus every reason to block. `month` / `year` = the only importable period.
 */
export function validateCapacityImport(raw: CapacityImportRawRow[], month: number, year: number): CapacityImportResult {
  const rows: CapacityDayRow[] = [];
  const errors: CapacityImportError[] = [];
  const seen = new Set<string>();
  const period = capacityPeriodLong(month, year);

  for (const r of raw) {
    const before = errors.length;
    const add = (message: string) =>
      errors.push({ excelRow: r.excelRow, message: `${L.rowPrefix(r.excelRow, r.dateLabel)}: ${message}` });

    // Date: readable, next month only, once.
    const iso = r.isoDate;
    if (!iso) { add(L.InvalidDate); continue; }
    const d = parseIsoDate(iso);
    if (d.getMonth() !== month || d.getFullYear() !== year) { add(L.wrongMonth(period)); continue; }
    if (seen.has(iso)) { add(L.DuplicateDate); continue; }
    seen.add(iso);

    // Status (Sat/Sun are fixed as Weekend; blank on a weekend = Weekend).
    const weekend = isWeekendIso(iso);
    const status: CapacityStatus | undefined =
      weekend && !r.status ? CapacityStatuses.Weekend : STATUS_BY_TEXT.get(r.status.toLowerCase());
    if (!status) { add(L.unknownStatus(r.status)); continue; }
    if (weekend && status !== CapacityStatuses.Weekend) { add(L.WeekendFixed); continue; }
    if (!weekend && status === CapacityStatuses.Weekend) { add(L.WeekendNotPickable); continue; }
    const statusLabel = CAPACITY_STATUS_LABELS[status];

    // Event time.
    const isEvent = status === CapacityStatuses.OrganizationEvent;
    const eh = parseWhole(r.eventHours);
    const em = parseWhole(r.eventMinutes);
    let eventHours = 0;
    let eventMinutes = 0;
    if (!eh.ok) add(L.NotANumber(L.Headers.EventHours, eh.text));
    if (!em.ok) add(L.NotANumber(L.Headers.EventMinutes, em.text));
    if (eh.ok && em.ok) {
      if (isEvent) {
        eventHours = eh.value ?? 0;
        eventMinutes = em.value ?? 0;
        if (eventHours > CAPACITY_EVENT_MAX_HOURS) add(L.eventHoursRange(CAPACITY_EVENT_MAX_HOURS));
        else if (!isMinuteStep(eventMinutes)) add(L.minutesStep(L.Headers.EventMinutes, CAPACITY_EVENT_MINUTE_STEP));
        else if (eventHours === CAPACITY_EVENT_MAX_HOURS && eventMinutes > 0) add(L.eventAtMax(CAPACITY_EVENT_MAX_HOURS));
      } else if ((eh.value ?? 0) > 0 || (em.value ?? 0) > 0) {
        add(L.eventNotAllowed(statusLabel));
      }
    }

    // Overtime.
    const overtimeOk = CAPACITY_OVERTIME_STATUSES.includes(status);
    const oh = parseWhole(r.overtimeHours);
    const om = parseWhole(r.overtimeMinutes);
    let overtimeHours = 0;
    let overtimeMinutes = 0;
    if (!oh.ok) add(L.NotANumber(L.Headers.OvertimeHours, oh.text));
    if (!om.ok) add(L.NotANumber(L.Headers.OvertimeMinutes, om.text));
    if (oh.ok && om.ok) {
      if (overtimeOk) {
        overtimeHours = oh.value ?? 0;
        overtimeMinutes = om.value ?? 0;
        if (overtimeHours > CAPACITY_OVERTIME_MAX_HOURS) add(L.overtimeHoursRange(CAPACITY_OVERTIME_MAX_HOURS));
        else if (!isMinuteStep(overtimeMinutes)) add(L.minutesStep(L.Headers.OvertimeMinutes, CAPACITY_EVENT_MINUTE_STEP));
        else if (overtimeHours === CAPACITY_OVERTIME_MAX_HOURS && overtimeMinutes > 0) add(L.overtimeAtMax(CAPACITY_OVERTIME_MAX_HOURS));
      } else if ((oh.value ?? 0) > 0 || (om.value ?? 0) > 0) {
        add(L.overtimeNotAllowed(statusLabel));
      }
    }

    if (errors.length > before) continue;

    const day: CapacityDayRow = { date: iso, status, eventHours, eventMinutes, overtimeHours, overtimeMinutes };

    // Available / Total: recalculated here; the Excel values must agree (blank = not compared).
    const foundAvailable = displayText(r.available);
    const expectedAvailable = String(availableDisplay(day));
    if (foundAvailable !== null && foundAvailable !== expectedAvailable) {
      add(L.availableMismatch(foundAvailable, expectedAvailable, statusLabel));
    }
    const foundTotal = displayText(r.total);
    const expectedTotal = String(totalDisplay(day));
    if (foundTotal !== null && foundTotal !== expectedTotal) {
      add(L.totalMismatch(foundTotal, expectedTotal));
    }

    if (errors.length === before) rows.push(day);
  }

  return { rows, errors };
}
