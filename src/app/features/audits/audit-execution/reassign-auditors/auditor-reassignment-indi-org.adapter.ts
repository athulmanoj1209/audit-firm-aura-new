// Static auditor directories for "Reassign Auditor Workload" in internal-audit
// mode. Static data only: the picker / workload builders that read it live in
// services/auditor-reassignment-indi-org.service.ts, and the IndiOrgAuditor
// model in models/auditor-reassignment.model.ts.

import type { InternalAuditClientKey } from '@/app/core/config/client-mode';
import type { IndiOrgAuditor } from './models/auditor-reassignment.model';

/**
 * One auditor directory per internal-audit client. Logins must match that
 * client's scope seed (assignedAuditors / assignedReviewers in
 * audit-scope-static-indi-org.data.ts / audit-scope-static-xyz-org.data.ts),
 * otherwise the picked auditor's workload comes back empty. Ids are synthetic
 * numbers (the picker/staging code types auditor ids as `number`), kept in
 * separate ranges per client so they never collide.
 */
export const AUDITOR_DIRECTORY_BY_CLIENT: Record<InternalAuditClientKey, IndiOrgAuditor[]> = {
  'dar-exchange': [
    { id: 9001, login: 'bob', label: 'Bob', role: 'Preparer', email: 'bob@darexchange.example' },
    { id: 9002, login: 'emma', label: 'Emma', role: 'Preparer', email: 'emma@darexchange.example' },
    { id: 9003, login: 'frank-chen', label: 'Frank Chen', role: 'Reviewer', email: 'frank.chen@darexchange.example' },
  ],
  'xyz-broadcast': [
    { id: 9101, login: 'bob', label: 'Bob', role: 'Preparer', email: 'bob@xyzbroadcast.example' },
    { id: 9102, login: 'emma', label: 'Emma', role: 'Preparer', email: 'emma@xyzbroadcast.example' },
    { id: 9103, login: 'frank-chen', label: 'Frank Chen', role: 'Reviewer', email: 'frank@xyzbroadcast.example' },
  ],
  'lulu-exchange': [
    { id: 9201, login: 'bob', label: 'Bob', role: 'Preparer', email: 'bob@luluexchange.example' },
    { id: 9202, login: 'emma', label: 'Emma', role: 'Preparer', email: 'emma@luluexchange.example' },
    { id: 9203, login: 'frank-chen', label: 'Frank Chen', role: 'Reviewer', email: 'frank.chen@luluexchange.example' },
  ],
};
