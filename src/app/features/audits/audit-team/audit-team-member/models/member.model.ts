/** Short reference to another member (reporting line / direct reports). */
export interface MemberRef {
  id: string;
  name: string;
  title: string;
  avatarUrl?: string;
}

/** One audit-team member as the members listing and its drawers use it. */
export interface Member {
  id: string;
  name: string;
  designation: string;
  yearsOfExperience: number;
  expertise: string;
  email: string;
  phone: string;
  workloadPct: number;
  hourlyCostRate: number;
  assignedHours: number;
  totalCapacityHours: number;
  avatarUrl?: string;
  blocked: boolean;
  createdAt: Date;

  // Extended profile fields
  subDivision?: string;
  company?: string;
  division?: string;
  region?: string;
  teamsZoomId?: string;
  assignedSubDivisions?: string[];
  reportsTo?: MemberRef;
  directReports?: MemberRef[];
}

/**
 * A member as written in the per-client seed files: the reporting line is
 * given by id only (`reportsToId`); `buildMemberRoster` fills in `reportsTo`
 * and `directReports` so names/titles can never drift out of sync.
 */
export type MemberSeed = Omit<Member, 'reportsTo' | 'directReports' | 'avatarUrl'> & {
  reportsToId?: string;
};
