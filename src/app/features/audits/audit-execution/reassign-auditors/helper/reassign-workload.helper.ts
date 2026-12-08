// Reassign Auditors reads the same data as Assign Auditors / Auditor Capacity:
// the auditor list is the active client's audit team (MEMBER_STATIC_DATA) and
// an auditor's workload is the jobs saved for them on Assign Auditors
// (auditor-assignment-static-data.ts).
import { MEMBER_STATIC_DATA } from '@/app/features/audits/audit-team/audit-team-member/member-static-data';
import { formatMinutes } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { listJobAssignments } from '@/app/features/audits/audit-execution/auditor-assignment/services/job-assignment.service';
import type { AssignmentType } from '@/app/features/audits/audit-execution/auditor-assignment/constants/auditor-assignment.constants';
import { INITIALS_WORD_COUNT, STAGED_DATE_FORMAT_OPTIONS, type AssignmentRole } from '../constants/reassign-auditors.constants';
import { jobShareLabel } from '../constants/reassign-auditors-messages.constants';
import type { AuditorOption, WorkloadItem } from '../models/auditor-reassignment.model';

/** Active client's non-blocked team members, sorted by name. */
export function buildMemberAuditorOptions(): AuditorOption[] {
  return MEMBER_STATIC_DATA
    .filter((m) => !m.blocked)
    .map((m) => ({
      label: m.name,
      value: m.id,
      role: m.designation,
      email: m.email,
      initials: m.name.split(' ').slice(0, INITIALS_WORD_COUNT).map((w) => w[0]).join('').toUpperCase(),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Which saved job share a workload row stands for. */
export interface WorkloadRef {
  jobKey: string;
  type: AssignmentType;
}

// Stable numeric ids per (job × auditor × role) and per name — the
// reassignment UI keys staging / selection / grouping by numbers.
const assignmentIds = new Map<string, number>();
const refsById = new Map<number, WorkloadRef>();
const nameIds = new Map<string, number>();
let seq = 0;

function idFor(map: Map<string, number>, key: string): number {
  let id = map.get(key);
  if (id === undefined) {
    id = ++seq;
    map.set(key, id);
  }
  return id;
}

/** The saved job share behind a workload row's assignmentId. */
export function workloadRefOf(assignmentId: number): WorkloadRef | undefined {
  return refsById.get(assignmentId);
}

const fmtDate = (d: Date): string => d.toLocaleString(undefined, STAGED_DATE_FORMAT_OPTIONS);

/** One workload row per job share the auditor holds on Assign Auditors. */
export function buildJobWorkload(auditorId: string): WorkloadItem[] {
  return listJobAssignments().flatMap((job) =>
    job.auditors
      .filter((a) => a.auditorId === auditorId && a.minutes > 0)
      .map((a) => {
        const key = `${job.jobKey}|${a.auditorId}|${a.type}`;
        const assignmentId = idFor(assignmentIds, key);
        refsById.set(assignmentId, { jobKey: job.jobKey, type: a.type });
        // jobKey = company|division|subDivision|jobValue; jobValue = "<scope>::<period>".
        const jobValue = job.jobKey.split('|').slice(3).join('|');
        const scopeName = jobValue.split('::')[0] || job.scopes[0] || job.jobLabel;
        const subDivisionName = job.subDivision ?? job.division;
        return {
          assignmentId,
          companyId: idFor(nameIds, `c:${job.company}`),
          companyName: job.company,
          divisionId: idFor(nameIds, `d:${job.company}|${job.division}`),
          divisionName: job.division,
          subDivisionId: idFor(nameIds, `s:${job.company}|${job.division}|${subDivisionName}`),
          subDivisionName,
          scopeValue: scopeName,
          scopeLabel: scopeName,
          jobId: idFor(nameIds, `j:${job.jobKey}`),
          jobName: job.jobLabel,
          role: a.type as AssignmentRole,
          jobKey: job.jobKey,
          shareMinutes: a.minutes,
          shareLabel: jobShareLabel(formatMinutes(a.minutes), fmtDate(job.estimatedStart), fmtDate(job.estimatedEnd)),
        };
      }),
  );
}
