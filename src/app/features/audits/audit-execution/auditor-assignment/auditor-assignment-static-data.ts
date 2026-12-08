// Job-assignment in-memory store (until the API is wired in). Each record is
// the whole preparer + reviewer team of one job, with every auditor's hours
// entered per day (byDay) and summed per month (byMonth). Read and changed
// through services/job-assignment.service.ts.
import type { JobAssignmentRecord } from './models/job-assignment.model';

export const JOB_ASSIGNMENT_RECORDS: JobAssignmentRecord[] = [];
