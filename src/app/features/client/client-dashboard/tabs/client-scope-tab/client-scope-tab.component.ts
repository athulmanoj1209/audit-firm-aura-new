import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import {
  ClientDashboardDetailDrawerComponent,
  DashboardDetailDrawerData,
} from '../../com/client-dashboard-detail/client-dashboard-detail.component';
import { ScopeItem, ScopeStats } from '../../models/client-dashboard.model';
import { CLIENT_DASHBOARD_SCOPE_LABELS, CLIENT_DASHBOARD_SCOPE_STATUS_LABELS, clientDashboardMyScopeTitle, clientDashboardScopeItemsCountLabel, clientDashboardScopeSummaryTitle } from '../../constants/client-dashboard-labels.constants';

/** Which unit the Scope summary list groups by. */
type UnitView = 'division' | 'subDivision';

@Component({
  selector: 'app-client-scope-tab',
  standalone: true,
  imports: [CommonModule, CardModule, TagModule, ButtonModule, ProgressBarModule, TooltipModule, DrawIconComponent],
  templateUrl: './client-scope-tab.component.html',
  styleUrls: ['./client-scope-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientScopeTabComponent {
  @Input() isCfo = true;
  @Input() scopes: ScopeItem[] = [];
  /** Computed by the parent, which also derives its scope KPIs from it. */
  @Input() scopeStats: ScopeStats = { total: 0, completed: 0, onTrack: 0, atRisk: 0, avgProgress: 0 };

  /** A scope stat card was clicked — `status` is the scope-summary filter to open with, if any. */
  @Output() openScopeSummary = new EventEmitter<string | undefined>();

  // The Scope summary shows only its first PREVIEW_COUNT items; "View all" opens
  // ClientDashboardDetailDrawerComponent, which lists every item with pagination.
  readonly PREVIEW_COUNT = 5;

  readonly labels = CLIENT_DASHBOARD_SCOPE_LABELS;

  readonly myScopeLabel = this.labels.MyScope;
  readonly scopeSummaryLabel = this.labels.ScopeSummary;
  readonly itSecurityAssessmentLabel = this.labels.ItSecurityAssessment;
  readonly scopeItemsLabel = this.labels.ScopeItems;
  readonly divisionsLabel = this.labels.Divisions;
  readonly subDivisionsLabel = this.labels.SubDivisions;
  readonly viewAllLabel = this.labels.ViewAll;

  readonly unitViews: { key: UnitView; label: string }[] = [
    { key: 'division', label: this.labels.Division },
    { key: 'subDivision', label: this.labels.SubDivision },
  ];

  readonly scopeSeverity: Record<string, 'danger' | 'warn' | 'success' | 'info' | 'secondary'> = {
    'On track': 'success',
    'In progress': 'info',
    'At risk': 'warn',
    Delayed: 'danger',
    Completed: 'success',
    'Not started': 'danger',
    Pending: 'warn',
    // Without these, a scope tagged Overdue/Planned would render its p-tag with no severity at
    // all (blank styling) instead of a colour matching audit-scope-summary.component.ts's own.
    Overdue: 'danger',
    Planned: 'secondary',
  };

  readonly progressColor: Record<string, string> = {
    'On track': '#1D9E75',
    'In progress': '#378ADD',
    'At risk': '#EF9F27',
    Delayed: '#E24B4A',
    Completed: '#1D9E75',
    'Not started': '#E24B4A',
    Pending: '#EF9F27',
    // Same reasoning as scopeSeverity above: without these the progress bar for an
    // Overdue/Planned scope would fall back to the CSS default (--bar-color unset).
    Overdue: '#E24B4A',
    Planned: '#94a3b8',
  };

  scopeListView: UnitView = 'subDivision';

  private readonly drawer = inject(RightDrawerService);

  /** The Scope summary list: CFO view splits it by the toggle; the Sub-Division Head
   *  view keeps its own (already sub-division-scoped) list. */
  get listedScopes(): ScopeItem[] {
    if (!this.isCfo) return this.scopes;
    return this.scopes.filter(s => !!s.divisionLevel === (this.scopeListView === 'division'));
  }

  /** The Scope summary card's preview — the first few of `listedScopes`. */
  get previewScopes(): ScopeItem[] {
    return this.listedScopes.slice(0, this.PREVIEW_COUNT);
  }

  setScopeListView(view: UnitView): void {
    this.scopeListView = view;
  }

  scopeStatusLabel(status: string): string {
    return CLIENT_DASHBOARD_SCOPE_STATUS_LABELS[status] ?? status;
  }

  openScopesDetail(): void {
    const cfo = this.isCfo;
    const unitsLabel = this.scopeListView === 'division' ? this.labels.Divisions : this.labels.SubDivisions;
    this.drawer.open<void, DashboardDetailDrawerData>(ClientDashboardDetailDrawerComponent, {
      width: '820px',
      data: {
        title: cfo ? clientDashboardScopeSummaryTitle(this.labels.ScopeSummary, unitsLabel) : clientDashboardMyScopeTitle(this.labels.MyScope, this.labels.ItSecurityAssessment),
        subtitle: clientDashboardScopeItemsCountLabel(this.listedScopes.length),
        entityLabel: this.labels.ScopeItems,
        // Progress per scope, each bar in its status colour (same palette as the card's progress bars).
        chart: {
          labelKey: 'name',
          horizontal: true,
          percent: true,
          series: [{ key: 'progress', label: this.labels.Progress, color: '#378ADD' }],
          colorBy: { key: 'status', colors: this.progressColor },
        },
        columns: [
          { key: 'name', label: this.labels.Scope },
          ...(cfo && this.scopeListView === 'subDivision' ? [{ key: 'subDivision', label: this.labels.SubDivision }] : []),
          ...(cfo ? [{ key: 'division', label: this.labels.Division }] : []),
          { key: 'progress', label: this.labels.Progress, numeric: true, percent: true, },
          { key: 'status', label: this.labels.Status, tag: true, },
        ],
        rows: this.listedScopes.map(s => ({
          name: s.name,
          subDivision: s.ownSubDivision ?? s.subDivision ?? '—',
          division: s.division ?? '—',
          progress: s.progress,
          status: s.status,
        })),
        tagSeverity: this.scopeSeverity,
      },
    });
  }
}
