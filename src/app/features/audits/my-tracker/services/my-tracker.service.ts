import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { Observable, forkJoin, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

import { RichAuditFinding } from '@/app/features/audits/audit-execution/findings/models/audit-finding.model';
import {
  MOCK_FINDINGS,
  AuditFollowupPlan,
  FindingOwner,
  MOCK_PLANS,
} from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import {
  CLOSED_STATUSES,
  OVERDUE_STATUSES,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { selectUserId, selectUserUserName } from '@/app/state/user/user.selector';

import { CLOSED_PLAN_STATUSES, TRACKER_SAMPLE_OWNER } from '../constants/my-tracker.constants';
import type { MyFinding, MyFollowUp, TrackerSummary } from '../models/my-tracker.model';
import { countTrackerRows, trackerFlags } from '../utils/tracker-flags';

/**
 * Data for the "My Tracker" page: findings and follow-ups where the logged-in
 * user is the Owner / Responsible Person.
 *
 * Mock now, HTTP later. In production the API must work out "me" from the
 * access token — never send a user id from the client, or anyone could read
 * another person's items by changing it.
 */
@Injectable({ providedIn: 'root' })
export class MyTrackerService {

  private readonly http  = inject(HttpClient);
  private readonly store = inject(Store);

  private readonly userId   = this.store.selectSignal(selectUserId);
  private readonly userName = this.store.selectSignal(selectUserUserName);

  getMyFindings(): Observable<MyFinding[]> {
    // -------- PROD --------
    // return this.http.get<MyFinding[]>('/api/my-tracker/findings');
    // ----------------------
    const owner = this.resolveMockOwner();
    const now = new Date();
    const rows = MOCK_FINDINGS
      .filter(f => owner.isFindingMine(f))
      .map(f => this.toMyFinding(f, now));
    return of(rows).pipe(delay(150));
  }

  getMyFollowUps(): Observable<MyFollowUp[]> {
    // -------- PROD --------
    // return this.http.get<MyFollowUp[]>('/api/my-tracker/follow-ups');
    // ----------------------
    const owner = this.resolveMockOwner();
    const now = new Date();
    const rows = MOCK_PLANS
      .filter(p => owner.isFollowUpMine(p))
      .map(p => this.toMyFollowUp(p, now));
    return of(rows).pipe(delay(150));
  }

  /** Counts for the summary cards and tab badges. */
  getSummary(): Observable<TrackerSummary> {
    // -------- PROD --------
    // return this.http.get<TrackerSummary>('/api/my-tracker/summary');
    // ----------------------
    return forkJoin([this.getMyFindings(), this.getMyFollowUps()]).pipe(
      map(([findings, followUps]) => ({
        findings:  countTrackerRows(findings),
        followUps: countTrackerRows(followUps),
      })),
    );
  }

  /** Full finding record for the profile drawer (follow-up rows link to it). */
  getFindingById(id: string): RichAuditFinding | undefined {
    return MOCK_FINDINGS.find(f => f.id === id);
  }

  /* ---------------- Mapping ---------------- */

  private toMyFinding(f: RichAuditFinding, now: Date): MyFinding {
    const closed = CLOSED_STATUSES.includes(f.status);
    return { ...f, ...trackerFlags(f.dueDate, closed, OVERDUE_STATUSES.includes(f.status), now) };
  }

  private toMyFollowUp(p: AuditFollowupPlan, now: Date): MyFollowUp {
    const closed = CLOSED_PLAN_STATUSES.includes(p.status);
    return {
      ...p,
      ...trackerFlags(p.endDate, closed, false, now),
      findingTitle: p.findingId ? this.getFindingById(p.findingId)?.title : undefined,
    };
  }

  /* ---------------- Mock identity ---------------- */

  /**
   * Matches mock owners against the logged-in user (store id or name). The
   * mock data doesn't contain real users, so when nothing matches it falls
   * back to TRACKER_SAMPLE_OWNER so the page still has rows to show.
   */
  private resolveMockOwner(): {
    isFindingMine: (f: RichAuditFinding) => boolean;
    isFollowUpMine: (p: AuditFollowupPlan) => boolean;
  } {
    const id = this.userId();
    const name = normaliseName(this.userName());
    const isMe = (o?: FindingOwner) =>
      !!o && ((id != null && o.id === String(id)) || (!!name && normaliseName(o.fullName) === name));

    const ownsAny = MOCK_FINDINGS.some(f => isMe(f.owner)) || MOCK_PLANS.some(p => isMe(p.owner));
    if (ownsAny) {
      return { isFindingMine: f => isMe(f.owner), isFollowUpMine: p => isMe(p.owner) };
    }
    return {
      isFindingMine:  f => f.owner?.id === TRACKER_SAMPLE_OWNER.findingOwnerId,
      isFollowUpMine: p => p.owner?.id === TRACKER_SAMPLE_OWNER.followUpOwnerId,
    };
  }
}

function normaliseName(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}
