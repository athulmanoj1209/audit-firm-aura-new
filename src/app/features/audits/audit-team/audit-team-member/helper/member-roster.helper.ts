import type { Member, MemberRef, MemberSeed } from '../models/member.model';
import { MEMBER_PLACEHOLDER_AVATAR_URL } from '../constants/audit-team-member.constants';

/**
 * Seed rows → full `Member` records: stamps the placeholder avatar and turns
 * each `reportsToId` into a `reportsTo` ref plus the manager's `directReports`.
 */
export function buildMemberRoster(seeds: MemberSeed[]): Member[] {
  const refOf = (s: MemberSeed): MemberRef => ({
    id: s.id,
    name: s.name,
    title: s.designation,
    avatarUrl: MEMBER_PLACEHOLDER_AVATAR_URL,
  });
  const byId = new Map(seeds.map((s) => [s.id, s]));

  return seeds.map(({ reportsToId, ...seed }) => {
    const manager = reportsToId ? byId.get(reportsToId) : undefined;
    const reports = seeds.filter((s) => s.reportsToId === seed.id).map(refOf);
    return {
      ...seed,
      avatarUrl: MEMBER_PLACEHOLDER_AVATAR_URL,
      ...(manager ? { reportsTo: refOf(manager) } : {}),
      ...(reports.length ? { directReports: reports } : {}),
    };
  });
}
