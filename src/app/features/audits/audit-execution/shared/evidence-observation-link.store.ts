// Single source of truth for Evidence <-> Observation links.
//
// The two directions are kept separately, as two independent fields:
//   - evidence.observationIds  — the observations an evidence item was created from
//                                (edited in the Add/Edit Evidence drawer);
//   - observation.evidenceIds  — the evidence an observation was created from
//                                (edited in the Add/Edit Observation drawer).
//
// Rules:
//   - the Evidence drawer offers only observations whose evidenceIds is empty
//     (an observation created from evidence can't be a source for evidence);
//   - the Observation drawer offers only evidence whose observationIds is empty
//     (evidence created from an observation can't be a source for an observation);
//   - the Finding drawer offers, when raised from Evidence, evidence that has
//     observationIds; when raised from Observation, observations that have
//     evidenceIds.
// Items already on the record being edited stay selectable so they can be kept
// or removed.
//
// This file imports data files only, never components, so it can't create
// a circular import between the evidence and observation features.

import { EVIDENCE_SEED } from '../evidence/data/evidence-static.data';
import { ORG_MOCK } from '../observation/data/observation-static.data';

export interface LinkOption { label: string; value: string; }

/** A linked record as shown in a profile drawer. */
export interface LinkedItem { id: string; title: string; }

interface CatalogItem { title: string; isActive: boolean; }

const evidenceCatalog = new Map<string, CatalogItem>(
  EVIDENCE_SEED.map(e => [e.id, { title: e.title, isActive: e.isActive !== false }]),
);

const observationCatalog = new Map<string, CatalogItem>(
  ORG_MOCK.map(o => [o.id, { title: o.title, isActive: o.isActive !== false }]),
);

/** evidence id -> its own observationIds. */
const evidenceObservationIds = new Map<string, string[]>(
  EVIDENCE_SEED.map(e => [e.id, unique(e.observationIds ?? [])]),
);

/** observation id -> its own evidenceIds. */
const observationEvidenceIds = new Map<string, string[]>(
  ORG_MOCK.map(o => [o.id, unique(o.evidenceIds ?? [])]),
);

function unique(ids: string[]): string[] {
  return Array.from(new Set(ids));
}

/* ── Catalog ─────────────────────────────────────────────────── */

/** Adds or updates an evidence item so it can be offered in the other drawers. */
export function registerEvidence(id: string, title: string, isActive = true): void {
  evidenceCatalog.set(id, { title, isActive });
}

/** Adds or updates an observation so it can be offered in the other drawers. */
export function registerObservation(id: string, title: string, isActive = true): void {
  observationCatalog.set(id, { title, isActive });
}

/* ── Read ────────────────────────────────────────────────────── */

/** The evidence item's own observationIds. */
export function observationIdsForEvidence(evidenceId: string): string[] {
  return [...(evidenceObservationIds.get(evidenceId) ?? [])];
}

/** The observation's own evidenceIds. */
export function evidenceIdsForObservation(observationId: string): string[] {
  return [...(observationEvidenceIds.get(observationId) ?? [])];
}

/** Observations linked to one evidence item, with titles, for the Evidence profile. */
export function linkedObservationsForEvidence(evidenceId: string): LinkedItem[] {
  return observationIdsForEvidence(evidenceId)
    .map(id => ({ id, title: observationCatalog.get(id)?.title ?? '' }));
}

/** Evidence items linked to one observation, with titles, for the Observation profile. */
export function linkedEvidenceForObservation(observationId: string): LinkedItem[] {
  return evidenceIdsForObservation(observationId)
    .map(id => ({ id, title: evidenceCatalog.get(id)?.title ?? '' }));
}

/** True when `id` is a known evidence item (used to read older finding records). */
export function isEvidenceId(id: string): boolean {
  return evidenceCatalog.has(id);
}

/* ── Options: Evidence / Observation drawers ─────────────────── */

/**
 * Observations the Evidence drawer may offer: active ones whose evidenceIds is
 * empty, plus any already on `evidenceId` (the record being edited).
 */
export function availableObservationOptions(evidenceId?: string): LinkOption[] {
  const own = new Set(evidenceId ? observationIdsForEvidence(evidenceId) : []);
  return Array.from(observationCatalog.entries())
    .filter(([id, o]) => own.has(id) || (o.isActive && evidenceIdsForObservation(id).length === 0))
    .map(([id, o]) => ({ label: `${id} — ${o.title}`, value: id }));
}

/**
 * Evidence the Observation drawer may offer: active items whose observationIds
 * is empty, plus any already on `observationId` (the record being edited).
 */
export function availableEvidenceOptions(observationId?: string): LinkOption[] {
  const own = new Set(observationId ? evidenceIdsForObservation(observationId) : []);
  return Array.from(evidenceCatalog.entries())
    .filter(([id, e]) => own.has(id) || (e.isActive && observationIdsForEvidence(id).length === 0))
    .map(([id, e]) => ({ label: `${id} — ${e.title}`, value: id }));
}

/* ── Options: Finding drawer ─────────────────────────────────── */

/**
 * Evidence that has observationIds — what the Finding drawer lists when the
 * finding is raised from Evidence. `keep` (ids already on the finding being
 * edited) stay listed even if their links were removed since.
 */
export function linkedEvidenceOptions(keep: string[] = []): LinkOption[] {
  const keepSet = new Set(keep);
  return Array.from(evidenceCatalog.entries())
    .filter(([id]) => keepSet.has(id) || observationIdsForEvidence(id).length > 0)
    .map(([id, e]) => ({ label: `${id} — ${e.title}`, value: id }));
}

/**
 * Observations that have evidenceIds — what the Finding drawer lists when the
 * finding is raised from Observation. `keep` behaves as above.
 */
export function linkedObservationOptions(keep: string[] = []): LinkOption[] {
  const keepSet = new Set(keep);
  return Array.from(observationCatalog.entries())
    .filter(([id]) => keepSet.has(id) || evidenceIdsForObservation(id).length > 0)
    .map(([id, o]) => ({ label: `${id} — ${o.title}`, value: id }));
}

/* ── Write ───────────────────────────────────────────────────── */

/** Replaces one evidence item's observationIds. */
export function setEvidenceLinks(evidenceId: string, observationIds: string[]): void {
  evidenceObservationIds.set(evidenceId, unique(observationIds));
}

/** Replaces one observation's evidenceIds. */
export function setObservationLinks(observationId: string, evidenceIds: string[]): void {
  observationEvidenceIds.set(observationId, unique(evidenceIds));
}
