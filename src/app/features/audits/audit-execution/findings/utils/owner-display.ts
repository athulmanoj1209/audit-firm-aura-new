/**
 * Display helpers for a finding's Owner / Responsible Person — shared by the
 * Add/Edit Finding drawer's Owner dropdown and the Finding profile so the
 * same person always gets the same initials and avatar colour.
 */

import type { User } from '@/app/features/user/users/services/users.service';
import type { FindingOwner } from '../services/audit-finding.service';

export const OWNER_TONE_COUNT = 6;

/** Import column header for the owner — shared by the importer(s) and template. */
export const OWNER_IMPORT_HEADER = 'Owner / Responsible Person*';

/**
 * Resolves an imported Owner cell (a user's full name or email, case- and
 * whitespace-insensitive) to a finding owner. Returns null when no active
 * user matches.
 */
export function resolveOwner(value: string, users: readonly User[]): FindingOwner | null {
  const key = (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!key) return null;
  const user = users.find(u =>
    u.status !== 'deleted' &&
    (u.fullName.trim().replace(/\s+/g, ' ').toLowerCase() === key || u.email.toLowerCase() === key),
  );
  return user ? { id: user.id, fullName: user.fullName, avatarUrl: user.avatarUrl } : null;
}

/** "Michael Chen" -> "MC", "Sarah" -> "S". */
export function ownerInitials(fullName: string): string {
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** Avatar colour bucket (0–5), stable per name. */
export function ownerTone(fullName: string): number {
  let h = 0;
  for (const ch of fullName ?? '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % OWNER_TONE_COUNT;
}
