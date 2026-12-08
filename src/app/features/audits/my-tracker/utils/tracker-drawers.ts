import { findingCreatedBy } from '@/app/features/audits/audit-execution/findings/services/audit-finding-data.service';
import type { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import type { FindingProfileData } from '@/app/features/audits/audit-execution/findings/profile/findings-profile.component';

/** Same field mapping the Findings list uses when it opens the profile drawer. */
export function toFindingProfileData(f: RichAuditFinding): FindingProfileData {
  return {
    id:                   f.id,
    title:                f.title,
    severity:             f.severity,
    status:               f.status,
    subDivision:          f.subDivision,
    scope:                f.scope,
    subscope:             f.subscope,
    taskId:               f.taskId,
    company:              f.company,
    division:             f.division,
    risk:                 f.risk,
    dueDate:              f.dueDate,
    createdAt:            f.createdAt,
    createdBy:            findingCreatedBy(f),
    owner:                f.owner,
    description:          f.description,
    observationIds:       f.observationIds,
    documents:            f.documents,
    financialImpact:      f.financialImpact,
    isRepeated:           f.isRepeated,
    flaggedForEscalation: f.flaggedForEscalation,
    daysOverdue:          f.daysOverdue,
  };
}
