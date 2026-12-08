/* ── Risk → Division / Sub-Division rating sync ──────────────────────────
 * A division's / sub-division's `riskRating` is derived from the residual
 * exposure of the risks registered against it (calcAreaRating in
 * risk.model.ts). When a risk is closed, its residual comes from the control
 * effectiveness recorded on the Close Risk page.
 *
 * Risks reference their org unit by name (Risk.division === divisionName,
 * Risk.subDivision === subDivisionName), so matching is by name, narrowed by
 * company when the same division name exists under several companies.
 *
 * No backend yet: the org rosters are module-level arrays mutated in place
 * (same approach as division-static-data.ts / sub-division-static-data.ts), so
 * every org page shows the updated rating the next time it renders.
 */

import { DIVISION_STATIC_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-data';
import { SUB_DIVISION_STATIC_COMPANIES } from '@/app/features/audits/organization/sub-divisions/sub-division-static-data';
import { ResidualLevel, Risk, calcAreaRating } from '../models/risk.model';

/** Stored vs. derived rating of one org unit. */
export interface OrgRatingChange {
  name: string;
  /** Rating currently stored on the org record. */
  current: string;
  /** Rating derived from the unit's risks (unchanged when none contribute). */
  next: string;
  changed: boolean;
}

export interface OrgRatingImpact {
  /** Null when the risk's division is not found in the org roster. */
  division: OrgRatingChange | null;
  /** Null when the division has no sub-division of that name. */
  subDivision: OrgRatingChange | null;
}

interface Rated { riskRating: string; }
interface OrgCompany<D> { id: string; companyName: string; divisions: D[]; }
interface OrgDivision<S> { divisionName: string; subDivisions: S[]; }
interface OrgSubDivision extends Rated { subDivisionName: string; }

const norm = (s: string | null | undefined) => (s ?? '').trim().toLowerCase();

/** Divisions named like the risk's division, narrowed to its company when the name is ambiguous. */
function findDivisions<D extends { divisionName: string }>(companies: OrgCompany<D>[], risk: Risk): D[] {
  const hits = companies.flatMap(c =>
    c.divisions.filter(d => norm(d.divisionName) === norm(risk.division)).map(d => ({ c, d })));
  if (hits.length <= 1) return hits.map(h => h.d);
  const sameCompany = hits.filter(h => norm(h.c.id) === norm(risk.company) || norm(h.c.companyName) === norm(risk.company));
  return (sameCompany.length ? sameCompany : hits).map(h => h.d);
}

function findSubDivisions<S extends OrgSubDivision>(divisions: OrgDivision<S>[], risk: Risk): S[] {
  return divisions.flatMap(d => d.subDivisions.filter(s => norm(s.subDivisionName) === norm(risk.subDivision)));
}

/** Every org record the risk's division / sub-division appears as (both rosters). */
function locate(risk: Risk): { divisions: Rated[]; subDivisions: Rated[] } {
  const divisions = findDivisions(DIVISION_STATIC_COMPANIES, risk);
  return {
    divisions,
    subDivisions: [
      ...findSubDivisions(divisions, risk),
      ...findSubDivisions(findDivisions(SUB_DIVISION_STATIC_COMPANIES, risk), risk),
    ],
  };
}

function divisionLevel(risks: Risk[], risk: Risk): ResidualLevel | null {
  return calcAreaRating(risks.filter(r =>
    norm(r.company) === norm(risk.company) && norm(r.division) === norm(risk.division))).level;
}

function subDivisionLevel(risks: Risk[], risk: Risk): ResidualLevel | null {
  return calcAreaRating(risks.filter(r =>
    norm(r.company) === norm(risk.company) && norm(r.division) === norm(risk.division)
    && norm(r.subDivision) === norm(risk.subDivision))).level;
}

function toChange(name: string, records: Rated[], derived: ResidualLevel | null): OrgRatingChange | null {
  if (!records.length) return null;
  const current = records[0].riskRating;
  const next = derived ?? current;
  return { name, current, next, changed: next !== current };
}

/**
 * The ratings the division / sub-division of `risk` would get from `risks`.
 * Pass the register as it will be after the change (e.g. with the risk closed).
 */
export function previewOrgRatings(risks: Risk[], risk: Risk): OrgRatingImpact {
  const { divisions, subDivisions } = locate(risk);
  return {
    division:    toChange(risk.division, divisions, divisionLevel(risks, risk)),
    subDivision: toChange(risk.subDivision, subDivisions, subDivisionLevel(risks, risk)),
  };
}

/**
 * Writes the derived ratings onto the division / sub-division records of
 * `risk`. A rating is left as-is when no risk in that unit contributes any
 * more (all deactivated), since there is nothing to derive it from.
 */
export function applyOrgRatings(risks: Risk[], risk: Risk): OrgRatingImpact {
  const { divisions, subDivisions } = locate(risk);
  const divLevel = divisionLevel(risks, risk);
  const subLevel = subDivisionLevel(risks, risk);

  const impact: OrgRatingImpact = {
    division:    toChange(risk.division, divisions, divLevel),
    subDivision: toChange(risk.subDivision, subDivisions, subLevel),
  };

  if (divLevel) divisions.forEach(d => (d.riskRating = divLevel));
  if (subLevel) subDivisions.forEach(s => (s.riskRating = subLevel));
  return impact;
}
