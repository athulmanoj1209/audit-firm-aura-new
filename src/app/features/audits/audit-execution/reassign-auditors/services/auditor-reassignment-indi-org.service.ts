// Builds the "Reassign Auditor Workload" auditor picker and workload for
// internal-audit mode from the active client's static seed
// (SCOPE_INDI_ORG_COMPANIES, DIVISION_INDI_ORG_COMPANIES and the auditor
// directory in ../auditor-reassignment-indi-org.adapter.ts), instead of a live
// multi-company workload API.
//
// Rules:
// - Only scopes whose workflowStatus is REASSIGNABLE_SCOPE_STATUS (Approved)
//   are eligible for reassignment.
// - A scope generates one job per occurrence of its `auditFrequency`
//   (FREQUENCY_JOB_COUNT: annually → 1, quarterly → 4, monthly → 12), not one
//   per entry in `scope.tasks[]`. Quarterly / monthly jobs get a "– Q1" /
//   "– M1" style suffix (FREQUENCY_JOB_SUFFIXES) so the rows are distinguishable.
// - divisionName comes from DIVISION_INDI_ORG_COMPANIES by divisionCode (the
//   source of truth), not from the scope seed's own division objects.
// - Company / division / sub-division ids are stable sequential numbers, since
//   WorkloadItem types them as `number`.
//
// NOTE: AuditorReassignmentService.getAuditors() / getWorkload() have their own
// internal-audit code paths (INDI_ORG_AUDITORS / a private buildIndiOrgWorkload),
// and that is what the Reassign Auditors screen currently calls. Nothing
// imports the functions below yet; the service-side version also predates the
// frequency-based job-count rule above. Keep only one of the two once confirmed.

import { SCOPE_INDI_ORG_COMPANIES } from '@/app/features/audits/audit-plan/scope/audit-scope-static-indi-org.data';
import { DIVISION_INDI_ORG_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-indi-org.data';
import { INTERNAL_AUDIT_CLIENT_KEY_VALUE } from '@/app/core/config/client-mode';
import type { ScopeJobFrequency } from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import { AUDITOR_DIRECTORY_BY_CLIENT } from '../auditor-reassignment-indi-org.adapter';
import type {
  AssignmentRole,
  AuditorOption,
  IndiOrgAuditor,
  IndiOrgWorkloadRow,
  WorkloadItem,
} from '../models/auditor-reassignment.model';
import {
  AssignmentRoles,
  DEFAULT_JOB_COUNT,
  FREQUENCY_JOB_COUNT,
  FREQUENCY_JOB_SUFFIXES,
  ID_SEQUENCE_START,
  INITIALS_WORD_COUNT,
  REASSIGNABLE_SCOPE_STATUS,
} from '../constants/reassign-auditors.constants';
import {
  companyFallbackName,
  jobOccurrenceSuffix,
  missingDivisionCodeWarning,
  subDivisionFallbackName,
} from '../constants/reassign-auditors-messages.constants';

// ── Auditor directory (static-data logins → pickable AuditorOption) ──────────

/** The active client's directory, picked by INTERNAL_AUDIT_CLIENT_KEY_VALUE. */
const INDI_ORG_AUDITOR_DIRECTORY: IndiOrgAuditor[] = AUDITOR_DIRECTORY_BY_CLIENT[INTERNAL_AUDIT_CLIENT_KEY_VALUE];

function initialsOf(label: string): string {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .map(p => p[0])
    .join('')
    .slice(0, INITIALS_WORD_COUNT)
    .toUpperCase();
}

/** Build the auditor picker options directly from the internal-audit static seed's auditor logins. */
export function buildIndiOrgAuditorOptions(): AuditorOption[] {
  return INDI_ORG_AUDITOR_DIRECTORY.map(a => ({
    value: String(a.id),
    label: a.label,
    initials: initialsOf(a.label),
    role: a.role,
    email: a.email,
  }));
}

function loginForAuditorId(auditorId: number): string | undefined {
  return INDI_ORG_AUDITOR_DIRECTORY.find(a => a.id === auditorId)?.login;
}

// ── Division display names: sourced from DIVISION_INDI_ORG_COMPANIES ───────────
//
// divisionCode → divisionName, built once — mirrors
// getIndiOrgDivisionNameLookup() in auditor-reassignment.service.ts.

let _divisionNameByCodeCache: Map<string, string> | null = null;
const _warnedMissingDivision = new Set<string>();

function getDivisionNameLookup(): Map<string, string> {
  if (_divisionNameByCodeCache) return _divisionNameByCodeCache;

  const map = new Map<string, string>();
  for (const company of DIVISION_INDI_ORG_COMPANIES) {
    for (const division of company.divisions) {
      map.set(division.divisionCode, division.divisionName);
    }
  }
  _divisionNameByCodeCache = map;
  return map;
}

// ── Flattened (scope × occurrence × role × login) rows ──────────────────────

let _rowsCache: IndiOrgWorkloadRow[] | null = null;

/**
 * Flattens SCOPE_INDI_ORG_COMPANIES into one row per (login × scope ×
 * frequency-occurrence × role), computed once and cached. Only Approved
 * scopes are included. Company/division/sub-division nesting is only used to
 * REACH each scope — each scope's own `divisionCode` and `subDivisionName`
 * are used for division/sub-division identity.
 */
function getIndiOrgWorkloadRows(): IndiOrgWorkloadRow[] {
  if (_rowsCache) return _rowsCache;

  const rows: IndiOrgWorkloadRow[] = [];
  const divisionNameByCode = getDivisionNameLookup();

  let companySeq = 0;
  const divisionIdByCode = new Map<string, number>();
  const subDivisionIdByKey = new Map<string, number>();
  let nextDivisionId = 0;
  let nextSubDivisionId = 0;

  for (const company of SCOPE_INDI_ORG_COMPANIES) {
    companySeq += 1;
    const companyId = companySeq;
    const companyName = company.companyName || company.tag || companyFallbackName(companyId);

    for (const division of company.divisions) {
      for (const subDivision of division.subDivisions) {
        for (const scope of subDivision.scopes) {
          // Only approved scopes are eligible for reassignment.
          if (scope.workflowStatus !== REASSIGNABLE_SCOPE_STATUS) continue;

          const divisionCode = scope.divisionCode || division.divisionCode;
          const subDivisionName = scope.subDivisionName || subDivision.subDivisionName || subDivisionFallbackName(divisionCode);

          if (!divisionIdByCode.has(divisionCode)) divisionIdByCode.set(divisionCode, ++nextDivisionId);
          const divisionId = divisionIdByCode.get(divisionCode)!;

          const subDivisionKey = `${divisionCode}::${subDivisionName}`;
          if (!subDivisionIdByKey.has(subDivisionKey)) subDivisionIdByKey.set(subDivisionKey, ++nextSubDivisionId);
          const subDivisionId = subDivisionIdByKey.get(subDivisionKey)!;

          const divisionName = divisionNameByCode.get(divisionCode) || divisionCode;
          if (!divisionNameByCode.has(divisionCode) && !_warnedMissingDivision.has(divisionCode)) {
            _warnedMissingDivision.add(divisionCode);
            console.warn(missingDivisionCodeWarning(scope.id, divisionCode, divisionName));
          }

          const frequency = scope.auditFrequency as ScopeJobFrequency;
          const occurrences = FREQUENCY_JOB_COUNT[frequency] ?? DEFAULT_JOB_COUNT;
          const labels = FREQUENCY_JOB_SUFFIXES[frequency] ?? null;

          const pushOccurrences = (logins: string[] | undefined, role: AssignmentRole) => {
            (logins ?? []).forEach(login => {
              for (let i = 0; i < occurrences; i++) {
                const suffix = labels ? jobOccurrenceSuffix(labels[i]) : '';
                rows.push({
                  companyId, companyName,
                  divisionId, divisionName,
                  subDivisionId, subDivisionName,
                  scopeValue: scope.id, scopeLabel: scope.scopeName,
                  jobName: `${scope.scopeName}${suffix}`,
                  jobKey: `scope:${scope.id}:${role}:${login}:${i}`,
                  role, login,
                });
              }
            });
          };

          pushOccurrences(scope.assignedAuditors, AssignmentRoles.Preparer);
          pushOccurrences(scope.assignedReviewers, AssignmentRoles.Reviewer);
        }
      }
    }
  }

  _rowsCache = rows;
  return rows;
}

// Stable assignmentId/jobId per jobKey so re-selecting the same auditor keeps
// the same ids (staging/busy state is keyed by these numbers).
const _idCache = new Map<string, { assignmentId: number; jobId: number }>();
let _idSeq: number = ID_SEQUENCE_START.AdapterIndiOrg;
function idsFor(key: string): { assignmentId: number; jobId: number } {
  let ids = _idCache.get(key);
  if (!ids) {
    ids = { assignmentId: _idSeq++, jobId: _idSeq++ };
    _idCache.set(key, ids);
  }
  return ids;
}

/**
 * Build one auditor's full workload (as preparer AND reviewer) from the
 * internal-audit static seed. Only Approved scopes are included, and each
 * contributes one job per audit-frequency occurrence for every login listed
 * in that scope's `assignedAuditors` (preparer) / `assignedReviewers` (reviewer).
 */
export function buildIndiOrgWorkload(auditorId: number): WorkloadItem[] {
  const login = loginForAuditorId(auditorId);
  if (!login) return [];

  return getIndiOrgWorkloadRows()
    .filter(row => row.login === login)
    .map(row => {
      const ids = idsFor(row.jobKey);
      return {
        assignmentId: ids.assignmentId,
        companyId: row.companyId, companyName: row.companyName,
        divisionId: row.divisionId, divisionName: row.divisionName,
        subDivisionId: row.subDivisionId, subDivisionName: row.subDivisionName,
        scopeValue: row.scopeValue, scopeLabel: row.scopeLabel,
        jobId: ids.jobId, jobName: row.jobName,
        role: row.role,
      };
    });
}
