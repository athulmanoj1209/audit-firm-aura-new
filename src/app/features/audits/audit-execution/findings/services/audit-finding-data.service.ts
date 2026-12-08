/**
 * Display and dashboard helpers for audit findings. They read MOCK_FINDINGS
 * (./audit-finding.service.ts) or whatever finding array is passed in.
 */

import type { AuditFinding, FindingSeverity, FindingStatus } from './audit-finding.service';
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import { ORG_STATIC_DATA_INTERNAL_AUDIT } from '../../../Org-data-internal-audit';
import { ORG_STATIC_DATA } from '../../../organization/company/company-org-data';
import {
  CLOSED_STATUSES,
  CRITICAL_HIGH_SEVERITIES,
  FindingStatuses,
  IN_PROGRESS_BUCKET_STATUSES,
  MS_PER_DAY,
  OVERDUE_STATUSES,
} from '../constants/findings.constants';
import {
  FINDING_SEVERITY_LABELS,
  FINDING_STATUS_LABELS,
  OPEN_SEVERITY_PIE_SEVERITIES,
} from '../constants/findings-labels.constants';
import { FINDING_EMPTY_VALUE, FINDING_UNASSIGNED_LABEL } from '../constants/findings-messages.constants';
import type {
  FindingKpiSummary,
  FindingRowLike,
  FindingUnit,
  FindingUnitStatusBreakdown,
  OrgAssignmentCombo,
  RichAuditFinding,
  SubDivisionStatusBreakdown,
} from '../models/audit-finding.model';

// NOTE: this file must not import ../audit-finding-data.ts at runtime — that
// file imports daysFromToday from here, and a cycle would break module load.

/** Date `offset` days from today (negative = past) — keeps the recent team
 *  findings in audit-finding-data.ts in the same aging buckets whenever the
 *  app is run. */
export function daysFromToday(offset: number): Date {
  return new Date(Date.now() + offset * MS_PER_DAY);
}

/* ── Internal-audit mode remapping ─────────────────────────────────────────
 * In internal-audit mode the same findings as AUDIT_FIRM_MOCK_FINDINGS (same
 * ids, titles, severities, statuses, dates, owners, descriptions, documents,
 * etc.) are shown, with only `company` / `division` / `subDivision` / `scope`
 * / `subscope` overwritten with real combos cycled from the ACTIVE
 * internal-audit org's own directory (ORG_STATIC_DATA_INTERNAL_AUDIT), so a
 * KPI card, the findings list, and the finding-profile drawer all agree with
 * each other AND with the Company/Division/Sub-Division/Scope/Sub-Scope filter
 * dropdowns, for WHICHEVER org INTERNAL_AUDIT_CLIENT_KEY_VALUE picks — same
 * reasoning as observation-list.component.ts's internalAuditOrgFields() /
 * INTERNAL_AUDIT_SCOPE_COMBOS.
 * ────────────────────────────────────────────────────────────────────── */

/**
 * Flattens ORG_STATIC_DATA_INTERNAL_AUDIT into one {company, division,
 * subDivision, scope, subscope} combo per real top-level scope/sub-scope
 * pair — a scope with no sub-scopes yields one combo with subscope:
 * undefined; one with sub-scopes yields one combo per sub-scope instead.
 * Mirrors observation-list.component.ts's flattenScopeCombos().
 */
function flattenOrgAssignmentCombos(companies: typeof ORG_STATIC_DATA_INTERNAL_AUDIT): OrgAssignmentCombo[] {
  const combos: OrgAssignmentCombo[] = [];
  companies.forEach(company => company.divisions.forEach(division => division.subDivisions.forEach(subDivision => {
    subDivision.scopes.forEach(scope => {
      if (scope.subScopes?.length) {
        scope.subScopes.forEach(sub => combos.push({
          company: company.companyName, division: division.divisionName, subDivision: subDivision.subDivisionName,
          scope: scope.scopeName, subscope: sub.subScopeName,
        }));
      } else {
        combos.push({
          company: company.companyName, division: division.divisionName, subDivision: subDivision.subDivisionName,
          scope: scope.scopeName,
        });
      }
    });
  })));
  return combos;
}

const INTERNAL_AUDIT_ASSIGNMENT_COMBOS: OrgAssignmentCombo[] =
  CLIENT_MODE_VALUE === 'internal-audit' ? flattenOrgAssignmentCombos(ORG_STATIC_DATA_INTERNAL_AUDIT) : [];

/** Remaps one finding onto the internal-audit org's directory (see above). */
export function toInternalAuditFinding(f: RichAuditFinding, index: number): RichAuditFinding {
  if (INTERNAL_AUDIT_ASSIGNMENT_COMBOS.length === 0) return f;
  const assignment = INTERNAL_AUDIT_ASSIGNMENT_COMBOS[index % INTERNAL_AUDIT_ASSIGNMENT_COMBOS.length];
  return {
    ...f,
    company: assignment.company,
    division: assignment.division,
    subDivision: assignment.subDivision,
    scope: assignment.scope,
    subscope: assignment.subscope,
  };
}

/**
 * Name shown in a finding's "Created By" field. Seed findings don't record a
 * creator, so fall back to the auditor who raised the finding.
 */
export function findingCreatedBy(f: AuditFinding): string | undefined {
  return f.createdBy ?? f.assignedAuditor?.fullName;
}

/* ── Shared display helpers ───────────────────────────────────────────── */

export function severityLabel(s: FindingSeverity): string {
  return FINDING_SEVERITY_LABELS[s] ?? s;
}

export function statusLabel(s: FindingStatus): string {
  return FINDING_STATUS_LABELS[s] ?? s;
}

/**
 * Days a finding has been outstanding: the real `daysOverdue` figure for
 * overdue/escalated findings, or days elapsed since it was raised
 * (`createdAt`) otherwise. Used for both a findings table's "Age (days)"
 * column and an aging-bucket chart, so the two are never computed two
 * different ways.
 *
 * Note: the mock findings' `createdAt`/`dueDate` values assume "today" is
 * sometime around Q1–Q2 2026 — if the real current date is later than that,
 * every open finding's computed age will skew high (toward the oldest
 * bucket) until real data replaces these mock rows. Same caveat as
 * `audit-plan-data.ts`'s "upcoming audits" helper.
 */
export function findingAgeDays(f: RichAuditFinding, now: Date = new Date()): number {
  if (f.daysOverdue !== undefined) return f.daysOverdue;
  if (!f.createdAt) return 0;
  return Math.max(0, Math.floor((now.getTime() - f.createdAt.getTime()) / MS_PER_DAY));
}

/* ── Dashboard aggregation helpers ────────────────────────────────────────
   Everything below reads `MOCK_FINDINGS` (or whatever finding array is
   passed in — swap the argument for a real API result later) and reduces it
   into the shapes the Audit Findings dashboard's KPI cards / charts need.
   ────────────────────────────────────────────────────────────────────────── */

/**
 * Statuses that count as "still active / not yet resolved" for KPI-level
 * cards and charts (Open Findings count, severity pie, aging chart, etc).
 * This is the BROAD sense of "open" — everything except `closed` and
 * `rejected`. It's deliberately different from the single literal status
 * value `'open'` (one specific status among eight): a finding that's
 * `in-progress`, `responded`, `verified`, `overdue`, or `escalated` hasn't
 * been closed out yet either, and KPI cards/charts that claim to summarise
 * "open findings" need to include them or they under-count and disagree
 * with what a user can see by eye in the findings list (e.g. 3 medium-
 * severity findings sitting in `responded`/`verified`/`in-progress` used to
 * vanish from the "Open Findings by Severity" pie entirely under the old,
 * narrower `status === 'open'` filter).
 *
 * ACTIVE_STATUSES itself lives in ../constants/findings.constants.ts.
 */

export function isOpenFinding(f: RichAuditFinding): boolean {
  return !CLOSED_STATUSES.includes(f.status);
}

/** Same broad "open" test as `isOpenFinding`, applied to a display row's
 *  already-stringified `statusClass` (which holds the same `FindingStatus`
 *  value) — used where a component only has the flattened `FindingRowLike`
 *  shape, not the original `RichAuditFinding`. */
export function isOpenStatusClass(statusClass: string): boolean {
  return !(CLOSED_STATUSES as string[]).includes(statusClass);
}

/**
 * The NARROW "open" test — exactly the literal `'open'` status, not the
 * broader "not yet closed" set `isOpenFinding` covers. Used by the Audit
 * Findings *dashboard*'s "Open Findings" KPI and the severity pie / aging
 * chart / "Critical-High Open" count it feeds, so those numbers agree with
 * the "Findings by Sub-Division" chart's own `status === 'open'` bucket (see
 * `getSubDivisionStatusBreakdown` below) instead of silently folding in-progress/
 * overdue/escalated findings into "open" the way the findings LIST page's
 * Open/Closed side-stat intentionally does via `isOpenFinding`.
 */
export function isStrictlyOpenFinding(f: RichAuditFinding): boolean {
  return f.status === FindingStatuses.Open;
}

export function getFindingKpiSummary(findings: RichAuditFinding[]): FindingKpiSummary {
  const total    = findings.length;
  const open     = findings.filter(isStrictlyOpenFinding).length;
  const closed   = findings.filter(f => CLOSED_STATUSES.includes(f.status)).length;
  const overdue  = findings.filter(f => OVERDUE_STATUSES.includes(f.status)).length;
  const repeated = findings.filter(f => f.isRepeated).length;
  // Broad "open" on purpose (see `isOpenFinding`) — unlike the "Open Findings"
  // KPI above, "Critical/High Open" means any not-yet-closed critical/high
  // finding (risk still outstanding), so overdue/in-progress/etc. count too.
  const criticalHighOpen = findings.filter(
    f => isOpenFinding(f) && CRITICAL_HIGH_SEVERITIES.includes(f.severity),
  ).length;
  return {
    total, open, closed, overdue, repeated, criticalHighOpen,
    closureRatePct: total ? Math.round((closed / total) * 100) : 0,
  };
}

/** Severity breakdown of OPEN findings only (narrow `status === 'open'`
 *  sense — see `isStrictlyOpenFinding`), in the fixed Critical/High/Medium
 *  order the pie's legend swatches use. A Low-severity open finding, if one
 *  ever appears, won't get its own slice — same constraint the legend
 *  already had (it only defines 3 swatches). */
export function getOpenSeverityBreakdown(findings: RichAuditFinding[]): { labels: string[]; data: number[] } {
  const open = findings.filter(isStrictlyOpenFinding);
  return {
    labels: OPEN_SEVERITY_PIE_SEVERITIES.map(s => FINDING_SEVERITY_LABELS[s]),
    data: OPEN_SEVERITY_PIE_SEVERITIES.map(s => open.filter(f => f.severity === s).length),
  };
}

/** Buckets OPEN findings (narrow `status === 'open'` sense — see
 *  `isStrictlyOpenFinding`) by `findingAgeDays` into the given boundaries
 *  (only `min`/`max` are read, so this accepts the host component's own
 *  `AgingBucket` type without this file needing to import it). */
export function getOpenAgingCounts(
  findings: RichAuditFinding[],
  buckets: { min: number; max: number | null }[],
  now: Date = new Date(),
): number[] {
  const open = findings.filter(isStrictlyOpenFinding);
  return buckets.map(b => open.filter(f => {
    const age = findingAgeDays(f, now);
    return age >= b.min && (b.max === null || age <= b.max);
  }).length);
}

export function getDistinctCompanies(findings: RichAuditFinding[]): string[] {
  const seen: string[] = [];
  for (const f of findings) if (f.company && !seen.includes(f.company)) seen.push(f.company);
  return seen;
}

export function getDistinctSubDivisions(findings: RichAuditFinding[]): string[] {
  const seen: string[] = [];
  for (const f of findings) if (!seen.includes(f.subDivision)) seen.push(f.subDivision);
  return seen;
}

/** Divisions flagged `hasSubDivision: false` in the active org directory,
 *  keyed `company\u0000division` — audited (and so raising findings) as a whole. */
const DIVISION_LEVEL_KEYS = new Set(
  (CLIENT_MODE_VALUE === 'internal-audit' ? ORG_STATIC_DATA_INTERNAL_AUDIT : ORG_STATIC_DATA)
    .flatMap(c => c.divisions
      .filter(d => d.hasSubDivision === false)
      .map(d => `${c.companyName}\u0000${d.divisionName}`)),
);

/**
 * Where a finding actually sits. A finding on a division flagged
 * `hasSubDivision: false` (or with no sub-division recorded) belongs to the
 * division itself — any `subDivision` it still carries is ignored, same rule
 * `withDivisionLevel` applies to audit plans in audit-plan-data.ts.
 */
export function getFindingUnit(f: { company?: string; division?: string; subDivision?: string | null }): FindingUnit {
  const division = f.division || FINDING_UNASSIGNED_LABEL;
  const divisionLevel = !f.subDivision || DIVISION_LEVEL_KEYS.has(`${f.company ?? ''}\u0000${division}`);
  return { division, subDivision: divisionLevel ? null : f.subDivision! };
}

/** Same 4 display buckets as `getSubDivisionStatusBreakdown` (see its doc comment). */
function bucketStatuses(findings: RichAuditFinding[]): Omit<SubDivisionStatusBreakdown, 'subDivision'> {
  return {
    open:       findings.filter(f => f.status === FindingStatuses.Open).length,
    overdue:    findings.filter(f => OVERDUE_STATUSES.includes(f.status)).length,
    closed:     findings.filter(f => CLOSED_STATUSES.includes(f.status)).length,
    inProgress: findings.filter(f => IN_PROGRESS_BUCKET_STATUSES.includes(f.status)).length,
  };
}

/**
 * Per-unit finding counts in the same 4 status buckets, for either view of
 * the "Findings by …" chart. The two views split the findings between them —
 * each finding lands in exactly one (see `getFindingUnit`):
 *  - 'division': only division-level findings — one entry per division
 *    audited as a whole (no sub-divisions).
 *  - 'subDivision': only sub-division findings — one entry per sub-division,
 *    keyed by its division too, so same-named sub-divisions of different
 *    divisions never merge.
 * Units keep first-appearance order, sub-divisions grouped by division.
 */
export function getFindingStatusBreakdownByUnit(
  findings: RichAuditFinding[],
  view: 'division' | 'subDivision',
): FindingUnitStatusBreakdown[] {
  const inView = findings
    .map(f => ({ f, u: getFindingUnit(f) }))
    .filter(({ u }) => (view === 'division') === (u.subDivision === null));

  const unitsByDivision = new Map<string, FindingUnit[]>();
  for (const { u } of inView) {
    const list = unitsByDivision.get(u.division) ?? [];
    unitsByDivision.set(u.division, list);
    if (!list.some(x => x.subDivision === u.subDivision)) list.push(u);
  }
  const units = [...unitsByDivision.values()].flat();

  return units.map(unit => ({
    unit,
    ...bucketStatuses(inView
      .filter(({ u }) => u.division === unit.division && u.subDivision === unit.subDivision)
      .map(({ f }) => f)),
  }));
}

/**
 * Per-sub-division finding counts bucketed into 4 DISPLAY buckets — Open /
 * Overdue / Closed / In Progress. This is a coarser grouping than the KPI
 * summary's exact predicates: the other `FindingStatus` values not covered
 * by "open" / "overdue-or-escalated" / "closed" (namely in-progress,
 * responded, verified, and rejected) all have to land somewhere for this
 * chart's stacked bar to actually sum to the true total, so they're grouped
 * into "In Progress" (with `rejected` folded into "Closed" — no further
 * action pending, same as a closed finding). This bucketing exists ONLY for
 * this chart's segments; it doesn't change what counts as "open" or
 * "closed" for `getFindingKpiSummary`.
 */
export function getSubDivisionStatusBreakdown(findings: RichAuditFinding[], subDivisions: string[]): SubDivisionStatusBreakdown[] {
  return subDivisions.map(subDivision => {
    const subDivisionFindings = findings.filter(f => f.subDivision === subDivision);
    return { subDivision, ...bucketStatuses(subDivisionFindings) };
  });
}

export function toFindingRow(f: RichAuditFinding, now: Date = new Date()): FindingRowLike {
  return {
    id: f.id,
    finding: f.title,
    company: f.company ?? FINDING_UNASSIGNED_LABEL,
    division: f.division,
    scope: f.scope ?? FINDING_EMPTY_VALUE,
    subscope: f.subscope,
    subDivision: f.subDivision,
    severity: severityLabel(f.severity),
    severityClass: f.severity,
    status: statusLabel(f.status),
    statusClass: f.status,
    dueDate: f.dueDate.toISOString().slice(0, 10),
    ageDays: findingAgeDays(f, now),
    repeated: f.isRepeated ?? false,
  };
}
