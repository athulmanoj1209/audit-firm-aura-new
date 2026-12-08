import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { getAuditTeamMember, getAuditTeamMembers } from '@/app/features/admin/auditor-dashboard/data/audit-team.data';
import { AuditorTrackerService } from '../services/auditor-tracker.service';
import { AuditorTrackerCurrentComponent } from '../com/current/auditor-tracker-current.component';
import { AuditorTrackerHistoryComponent } from '../com/history/auditor-tracker-history.component';
import { AuditorTrackerDownloadComponent } from '../com/download/auditor-tracker-download.component';
import {
  AUDITOR_TRACKER_QUERY_PARAMS as QP,
  AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS,
  AUDITOR_TRACKER_WORKLOAD_SEVERITY,
  AuditorTrackerDatasets,
  AuditorTrackerViews,
  AuditorWorkloadLevels,
  type AuditorTrackerDataset,
  type AuditorTrackerView,
  type AuditorWorkloadLevel,
} from '../constants/auditor-tracker.constants';

interface TrackerViewDef {
  id: AuditorTrackerView;
  label: string;
  icon: string;
  count: number | null;
}

const VIEW_VALUES = Object.values(AuditorTrackerViews) as string[];

/**
 * Auditor Work Tracker — lets the Head of Audit pick any audit-team member
 * and see their work in three tabs:
 *  - Current: open work (KPIs + Overview / Tasks / RFIs / … sub-tabs);
 *  - Completed / History: everything they have finished;
 *  - Download: an Excel / CSV extract by dataset, type, status and dates.
 * This shell owns the auditor picker, profile strip and tab switch, builds
 * the data once per auditor and hands it to the active tab. Auditor and tab
 * live in the URL (?auditorId=&view=) so a view can be shared or bookmarked.
 */
@Component({
  selector: 'app-auditor-tracker',
  standalone: true,
  imports: [
    FormsModule, SelectModule, TagModule, TooltipModule, BackButtonComponent,
    AuditorTrackerCurrentComponent, AuditorTrackerHistoryComponent, AuditorTrackerDownloadComponent,
  ],
  templateUrl: './auditor-tracker.component.html',
  styleUrl: './auditor-tracker.component.scss',
})
export class AuditorTrackerComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tracker = inject(AuditorTrackerService);

  readonly Views = AuditorTrackerViews;
  readonly UPCOMING_WINDOW_DAYS = AUDITOR_TRACKER_UPCOMING_WINDOW_DAYS;

  /* ── Auditor picker ─────────────────────────────────────────────── */

  readonly members = getAuditTeamMembers();
  readonly auditorOptions = this.members.map(m => ({ label: `${m.name} — ${m.designation}`, value: m.id }));

  /* ── URL state ──────────────────────────────────────────────────── */

  private readonly queryParams = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  readonly auditorId = computed(() => {
    const id = this.queryParams().get(QP.AuditorId);
    return id && this.members.some(m => m.id === id) ? id : this.members[0].id;
  });

  readonly activeView = computed<AuditorTrackerView>(() => {
    const view = this.queryParams().get(QP.View) ?? '';
    return (VIEW_VALUES.includes(view) ? view : AuditorTrackerViews.Ongoing) as AuditorTrackerView;
  });

  /** Dataset the Download tab opens on — "completed" when reached from History. */
  readonly downloadPreset = signal<AuditorTrackerDataset>(AuditorTrackerDatasets.All);

  /* ── Data (built once per auditor, shared by every tab) ─────────── */

  private readonly auditor = computed(() => getAuditTeamMember(this.auditorId()) ?? this.members[0]);
  readonly snapshot = computed(() => this.tracker.getSnapshot(this.auditor()));
  readonly records = computed(() => this.tracker.getRecords(this.auditor()));
  readonly completedCount = computed(() => this.records().filter(r => !r.isOpen).length);

  readonly views = computed<TrackerViewDef[]>(() => [
    { id: AuditorTrackerViews.Ongoing, label: $localize`:@@audit.auditorTracker.viewCurrent:Ongoing`, icon: 'pi pi-clock', count: this.snapshot().openItemCount },
    { id: AuditorTrackerViews.History, label: $localize`:@@audit.auditorTracker.viewHistory:Completed`, icon: 'pi pi-history', count: this.completedCount() },
    { id: AuditorTrackerViews.Download, label: $localize`:@@audit.auditorTracker.viewDownload:Download`, icon: 'pi pi-download', count: null },
  ]);

  /** What makes up "Open work items" — shown as a tooltip on the profile strip. */
  readonly openItemsBreakdown = computed(() => {
    const s = this.snapshot();
    return [
      `${$localize`:@@audit.auditorTracker.assignedScopes:Assigned Scopes`}: ${s.scopes.length}`,
      `${$localize`:@@audit.auditorTracker.assignedSubScopes:Assigned Sub-scopes`}: ${s.subScopes.length}`,
      `${$localize`:@@audit.auditorTracker.tabTasks:Tasks`}: ${s.tasks.length}`,
      `${$localize`:@@audit.auditorTracker.tabRfis:RFIs`}: ${s.rfis.length}`,
      `${$localize`:@@audit.auditorTracker.tabFindings:Findings`}: ${s.findings.length}`,
      `${$localize`:@@audit.auditorTracker.tabRecommendations:Recommendations`}: ${s.recommendations.length}`,
      `${$localize`:@@audit.auditorTracker.tabWorkingPapers:Working Papers`}: ${s.workingPapers.length}`,
    ].join('\n');
  });

  readonly workloadLevelLabel = computed(() => {
    const labels: Record<AuditorWorkloadLevel, string> = {
      [AuditorWorkloadLevels.Light]: $localize`:@@audit.auditorTracker.workloadLight:Light workload`,
      [AuditorWorkloadLevels.Balanced]: $localize`:@@audit.auditorTracker.workloadBalanced:Balanced workload`,
      [AuditorWorkloadLevels.Heavy]: $localize`:@@audit.auditorTracker.workloadHeavy:Heavy workload`,
    };
    return labels[this.snapshot().workloadLevel];
  });

  readonly workloadSeverity = computed(() => AUDITOR_TRACKER_WORKLOAD_SEVERITY[this.snapshot().workloadLevel]);

  /* ── Navigation ─────────────────────────────────────────────────── */

  onAuditorChange(auditorId: string): void {
    this.updateQuery({ [QP.AuditorId]: auditorId, [QP.Filter]: null });
  }

  selectView(view: AuditorTrackerView): void {
    if (view === AuditorTrackerViews.Download) this.downloadPreset.set(AuditorTrackerDatasets.All);
    this.updateQuery({ [QP.View]: view === AuditorTrackerViews.Ongoing ? null : view });
  }

  /** History's "Download history" link — opens Download pre-set to completed work. */
  downloadHistory(): void {
    this.downloadPreset.set(AuditorTrackerDatasets.Completed);
    this.updateQuery({ [QP.View]: AuditorTrackerViews.Download });
  }

  private updateQuery(params: Record<string, string | null>): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: params, queryParamsHandling: 'merge', replaceUrl: true });
  }

  initials(name: string): string {
    return name.split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  }
}
