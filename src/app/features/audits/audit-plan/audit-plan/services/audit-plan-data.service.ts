/**
 * Plan-level display helpers and dashboard aggregation helpers for audit plans.
 * They read MOCK_PLANS (../com/audit-plan-data.ts) or whatever plan array is
 * passed in.
 */

import { MOCK_PLANS } from '../com/audit-plan-data';
import {
  AUDIT_PLAN_DATE_FORMAT_OPTIONS,
  AUDIT_PLAN_DATE_LOCALE,
  AUDIT_PLAN_MONTH_YEAR_FORMAT_OPTIONS,
  AuditPlanStatuses,
  InstanceStatuses,
  RISK_LEVEL_ORDER,
  RiskRatings,
  type AuditPlanStatus,
  type RiskRating,
} from '../constants/audit-plan.constants';
import {
  AUDIT_PLAN_STATUS_PIE_CONFIG,
  UPCOMING_AUDIT_STATUS,
} from '../constants/audit-plan-labels.constants';
import { AUDIT_PLAN_EMPTY_VALUE } from '../constants/audit-plan-messages.constants';
import type { AuditPlan, AuditUnit, KpiSummary, OrgBreakdown, UpcomingAuditEntry } from '../models/audit-plan-data.model';

/** The plan a scope belongs to: its own `auditPlanId` when set, otherwise the
 *  first plan for its company/division names (and sub-division, when it has
 *  one) — the fallback covers the internal-audit seeds, whose plans are
 *  generated and so can't be referenced by a hardcoded id. */
export function findAuditPlanForScope(
  auditPlanId: string | null | undefined,
  organizationName: string,
  divisionName: string,
  subDivisionName: string | null | undefined,
): AuditPlan | undefined {
  if (auditPlanId) return MOCK_PLANS.find(p => p.id === auditPlanId);
  return MOCK_PLANS.find(p =>
    p.organizationName === organizationName &&
    p.divisionName === divisionName &&
    (!subDivisionName || p.subDivisions.some(d => d.name === subDivisionName)));
}

/* ── Plan-level display helpers (shared by list + dashboard) ────────────── */

export function planYear(p: AuditPlan): number {
  const d = p.startDate ?? p.endDate;
  return d ? new Date(d).getFullYear() : new Date().getFullYear();
}

export function planTitle(p: AuditPlan): string {
  return p.planName;
}

function formatDate(d?: Date): string {
  if (!d) return AUDIT_PLAN_EMPTY_VALUE;
  return new Date(d).toLocaleDateString(AUDIT_PLAN_DATE_LOCALE, AUDIT_PLAN_DATE_FORMAT_OPTIONS);
}

export function periodLabel(p: AuditPlan): string {
  return `${formatDate(p.startDate)} – ${formatDate(p.endDate)}`;
}

/** True when any scope or job anywhere in the plan is assigned to the given
 *  auditor (by display name). Used by the plan list to scope its table to a
 *  single auditor (e.g. via an `?auditorId=` query param coming from the
 *  overview dashboard's "My Active Audits" KPI card), and by the dashboard
 *  helpers below for the same auditor-scoped views. */
export function planHasAuditor(p: AuditPlan, auditorName: string): boolean {
  return p.subDivisions.some(d =>
    d.scopes.some(s => s.auditor === auditorName || s.jobs.some(j => j.auditor === auditorName)),
  );
}

// countActivePlansForAuditor / getActivePlansForAuditor / getAllPlansForAuditor
// (and the AuditorPlanRow shape they return) live in audit-plan-list.component.ts
// instead of here — auditor-overview-tab.component.ts and auditor-my-audits-scopes-tab.component.ts both
// import them from that component file, so they need to keep being exported
// from there, the same way the findings-list component keeps its own
// auditor-aggregation helpers rather than moving them into audit-finding-data.ts.

/* ── Dashboard aggregation helpers ────────────────────────────────────────
   Everything below reads MOCK_PLANS (or whatever plan array is passed in —
   swap the argument for a real API result later, the math doesn't change)
   and reduces it into the shapes the KPI cards / charts / drawers need. This
   replaces `audit-overview-tab.component.ts`'s old hardcoded `auditsByOrgSubDivision`,
   `auditsByOrgRisk`, `auditStatusData`, `upcomingAudits`, and `kpis` arrays.
   ────────────────────────────────────────────────────────────────────────── */

/** Distinct organizations, in first-appearance order (keeps chart legends stable run-to-run). */
export function getDistinctOrganizations(plans: AuditPlan[]): string[] {
  const seen: string[] = [];
  for (const p of plans) if (!seen.includes(p.organizationName)) seen.push(p.organizationName);
  return seen;
}

/** Distinct sub-division names actually in use across the plans, first-appearance order. */
export function getDistinctSubDivisions(plans: AuditPlan[]): string[] {
  const seen: string[] = [];
  for (const p of plans) for (const d of p.subDivisions) if (!seen.includes(d.name)) seen.push(d.name);
  return seen;
}

/**
 * KPI card values. "Total Audits" and "Overdue Audits" are counted at the
 * plan level (one plan = one company+division's whole-year audit engagement —
 * matches what the KPI's click-through filters on the plan list). "High-Risk
 * Scopes Not Started" is counted at the scope level: a High-risk scope where
 * every one of its jobs is still 'planned' (nothing completed, in progress,
 * or overdue yet).
 */
export function getKpiSummary(plans: AuditPlan[]): KpiSummary {
  const totalAudits = plans.length;
  const inProgressCount = plans.filter(p => p.status === AuditPlanStatuses.InProgress).length;
  const completedCount = plans.filter(p => p.status === AuditPlanStatuses.Completed).length;
  const overdueCount = plans.filter(p => p.status === AuditPlanStatuses.Overdue).length;
  const completionRatePct = totalAudits ? Math.round((completedCount / totalAudits) * 100) : 0;

  let highRiskNotStartedCount = 0;
  for (const p of plans) {
    for (const d of p.subDivisions) {
      for (const s of d.scopes) {
        if (s.risk === RiskRatings.High && s.jobs.length > 0 && s.jobs.every(j => j.status === InstanceStatuses.Planned)) {
          highRiskNotStartedCount++;
        }
      }
    }
  }

  return { totalAudits, inProgressCount, completedCount, completionRatePct, overdueCount, highRiskNotStartedCount };
}

/** Fixed display order + color for the plan-status pie (AUDIT_PLAN_STATUS_PIE_CONFIG).
 *  Colors mix the status palette (good/warning/serious/critical) for the
 *  semantically loaded states with two neutral categorical hues for the inert
 *  ones (Draft, Planned) — see the dataviz color-formula notes referenced in
 *  the overview component. */
const STATUS_PIE_CONFIG = AUDIT_PLAN_STATUS_PIE_CONFIG;

export function getStatusDistribution(plans: AuditPlan[]): { labels: string[]; data: number[]; colors: string[] } {
  const counts = new Map<AuditPlanStatus, number>();
  for (const p of plans) counts.set(p.status, (counts.get(p.status) ?? 0) + 1);

  // Only show statuses that actually occur, in the fixed order above.
  const present = STATUS_PIE_CONFIG.filter(c => (counts.get(c.key) ?? 0) > 0);
  return {
    labels: present.map(c => c.label),
    data: present.map(c => counts.get(c.key) ?? 0),
    colors: present.map(c => c.color),
  };
}

/**
 * Number of AUDITS (plans) per sub-division, one row per organization — matches
 * how "audits" are counted everywhere else (the plan list, the "Total
 * Audits" KPI: `plans.length`). A plan is counted once for each of its own
 * sub-divisions, so summing this chart's counts can exceed the plan total only
 * when a plan spans more than one sub-division (e.g. AP-001) — it can never
 * inflate further by a sub-division's scope count the way a scope-count tally
 * would.
 *
 * A division flagged `hasSubDivision: false` is planned on the division
 * itself, so it shows up here as an entry named after the division;
 * `isDivisionLevel[i]` is true for those entries so the chart can label them.
 */
export function getAuditsBySubDivision(plans: AuditPlan[]): { subDivisions: string[]; isDivisionLevel: boolean[]; breakdown: OrgBreakdown[] } {
  const subDivisions = getDistinctSubDivisions(plans);
  const orgs = getDistinctOrganizations(plans);

  const breakdown: OrgBreakdown[] = orgs.map(org => ({ org, counts: subDivisions.map(() => 0) }));
  const isDivisionLevel = subDivisions.map(() => false);
  const orgIndex = new Map(orgs.map((o, i) => [o, i]));
  const subDivisionIndex = new Map(subDivisions.map((d, i) => [d, i]));

  for (const p of plans) {
    const oi = orgIndex.get(p.organizationName)!;
    for (const d of p.subDivisions) {
      const di = subDivisionIndex.get(d.name)!;
      breakdown[oi].counts[di] += 1;
      if (d.isDivisionLevel || d.name === p.divisionName) isDivisionLevel[di] = true;
    }
  }

  return { subDivisions, isDivisionLevel, breakdown };
}

/**
 * Number of AUDITS (plans) per division, one row per organization. A plan
 * covers exactly one division (company + division + year), so each plan is
 * counted once — every division appears here whether or not it has
 * sub-divisions, and the counts always sum to the Total Audits KPI.
 */
export function getAuditsByDivision(plans: AuditPlan[]): { divisions: string[]; breakdown: OrgBreakdown[] } {
  const divisions: string[] = [];
  for (const p of plans) if (!divisions.includes(p.divisionName)) divisions.push(p.divisionName);
  const orgs = getDistinctOrganizations(plans);

  const breakdown: OrgBreakdown[] = orgs.map(org => ({ org, counts: divisions.map(() => 0) }));
  const orgIndex = new Map(orgs.map((o, i) => [o, i]));
  const divisionIndex = new Map(divisions.map((d, i) => [d, i]));

  for (const p of plans) {
    breakdown[orgIndex.get(p.organizationName)!].counts[divisionIndex.get(p.divisionName)!] += 1;
  }

  return { divisions, breakdown };
}

/**
 * Number of AUDITS (plans) per audit unit, one row per organization. Some
 * divisions have no sub-divisions and are audited as a whole, others are
 * audited per sub-division — each plan is counted on the unit it was actually
 * planned on. Sub-divisions are keyed by their parent division too, so two
 * divisions with a same-named sub-division never merge. Units are grouped by
 * division (first-appearance order), so a division's sub-divisions sit next
 * to each other.
 */
export function getAuditsByAuditUnit(plans: AuditPlan[]): { units: AuditUnit[]; breakdown: OrgBreakdown[] } {
  const unitsByDivision = new Map<string, AuditUnit[]>();
  const unitKey = (u: AuditUnit) => `${u.division}\u0000${u.subDivision ?? ''}`;
  const planUnits = (p: AuditPlan): AuditUnit[] =>
    p.subDivisions.map(d => ({
      division: p.divisionName,
      subDivision: d.isDivisionLevel || d.name === p.divisionName ? null : d.name,
    }));

  for (const p of plans) {
    const list = unitsByDivision.get(p.divisionName) ?? [];
    unitsByDivision.set(p.divisionName, list);
    for (const u of planUnits(p)) {
      if (!list.some(x => x.subDivision === u.subDivision)) list.push(u);
    }
  }
  // Division-level unit first within its division, then sub-divisions.
  const units = [...unitsByDivision.values()].flatMap(list =>
    [...list].sort((a, b) => Number(a.subDivision !== null) - Number(b.subDivision !== null)),
  );

  const orgs = getDistinctOrganizations(plans);
  const breakdown: OrgBreakdown[] = orgs.map(org => ({ org, counts: units.map(() => 0) }));
  const orgIndex = new Map(orgs.map((o, i) => [o, i]));
  const unitIndex = new Map(units.map((u, i) => [unitKey(u), i]));

  for (const p of plans) {
    const oi = orgIndex.get(p.organizationName)!;
    const seen = new Set<number>();
    for (const u of planUnits(p)) {
      const ui = unitIndex.get(unitKey(u))!;
      if (seen.has(ui)) continue;
      seen.add(ui);
      breakdown[oi].counts[ui] += 1;
    }
  }

  return { units, breakdown };
}

const RISK_LEVELS: RiskRating[] = RISK_LEVEL_ORDER;

/**
 * Number of AUDITS (plans) per risk rating, one row per organization — same
 * unit as the "Total Audits" KPI, so the counts sum to `plans.length`. A plan
 * has no risk rating of its own, so it is rated by its highest-risk scope
 * (High > Medium > Low). Counting scopes instead inflated the total — a
 * multi-scope plan like AP-001 was counted 8 times. A plan with no scopes
 * can't be rated and is left out.
 */
export function getAuditsByRisk(plans: AuditPlan[]): { riskLevels: RiskRating[]; breakdown: OrgBreakdown[] } {
  const orgs = getDistinctOrganizations(plans);
  const breakdown: OrgBreakdown[] = orgs.map(org => ({ org, counts: RISK_LEVELS.map(() => 0) }));
  const orgIndex = new Map(orgs.map((o, i) => [o, i]));
  const riskIndex = new Map(RISK_LEVELS.map((r, i) => [r, i]));

  for (const p of plans) {
    const scopeRiskIndexes = p.subDivisions.flatMap(d => d.scopes.map(s => riskIndex.get(s.risk)!));
    if (!scopeRiskIndexes.length) continue;
    // RISK_LEVELS is ordered highest first, so the smallest index is the highest risk.
    breakdown[orgIndex.get(p.organizationName)!].counts[Math.min(...scopeRiskIndexes)]++;
  }

  return { riskLevels: RISK_LEVELS, breakdown };
}

/**
 * Next-scheduled audits: every scope-month marked 'planned' (i.e. scheduled
 * but not yet started), across every plan, sorted to the nearest first.
 *
 * Note: the mock plans' calendars sit in 2024/2025 while "today" may be
 * later than that — so "upcoming" here means "next on each plan's own
 * calendar," not "after today's real-world date." Once this reads from a
 * live API the plans themselves will carry the current year and a literal
 * `>= today` filter can be added here.
 */
export function getUpcomingAudits(plans: AuditPlan[], limit = 5): UpcomingAuditEntry[] {
  const entries: { date: Date; entry: UpcomingAuditEntry }[] = [];

  for (const p of plans) {
    const year = planYear(p);
    for (const d of p.subDivisions) {
      for (const s of d.scopes) {
        s.months.forEach((status, monthIndex) => {
          if (status !== InstanceStatuses.Planned) return;
          const date = new Date(year, monthIndex, 1);
          entries.push({
            date,
            entry: {
              name: s.name,
              subDivision: `${p.organizationName} · ${d.name}`,
              auditor: s.auditor,
              date: date.toLocaleDateString(AUDIT_PLAN_DATE_LOCALE, AUDIT_PLAN_MONTH_YEAR_FORMAT_OPTIONS),
              status: UPCOMING_AUDIT_STATUS.Label,
              statusClass: UPCOMING_AUDIT_STATUS.Class,
            },
          });
        });
      }
    }
  }

  entries.sort((a, b) => a.date.getTime() - b.date.getTime());
  return entries.slice(0, limit).map(e => e.entry);
}
