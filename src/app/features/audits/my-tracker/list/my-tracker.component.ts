import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';

import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';

import { TooltipModule } from 'primeng/tooltip';

import {
  TRACKER_DEFAULT_LAYOUT,
  TRACKER_DEFAULT_TAB,
  TRACKER_DEFAULT_VIEW,
  TRACKER_LABELS,
  TRACKER_QUERY_PARAMS,
  TrackerLayout,
  TrackerLayouts,
  TrackerTab,
  TrackerTabs,
  TrackerView,
  TrackerViews,
} from './../constants/my-tracker.constants';
import type { TrackerSummary, TrackerSummaryCard } from './../models/my-tracker.model';
import { MyTrackerService } from './../services/my-tracker.service';
import { MyFindingsTabComponent } from './../com/my-findings-tab/my-findings-tab.component';
import { MyFollowUpsTabComponent } from './../com/my-follow-ups-tab/my-follow-ups-tab.component';

const TAB_VALUES = Object.values(TrackerTabs) as string[];
const VIEW_VALUES = Object.values(TrackerViews) as string[];

/**
 * My Tracker — findings and follow-ups where the logged-in user is the
 * Owner / Responsible Person. Tab and quick filter live in the URL
 * (?tab=follow-ups&view=overdue) so refresh, back and shared links keep them.
 */
@Component({
  selector: 'app-my-tracker',
  standalone: true,
  imports: [NgClass, TooltipModule, BackButtonComponent, DrawIconComponent, MyFindingsTabComponent, MyFollowUpsTabComponent],
  templateUrl: './my-tracker.component.html',
  styleUrl: './my-tracker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyTrackerComponent {

  private readonly route   = inject(ActivatedRoute);
  private readonly router  = inject(Router);
  private readonly service = inject(MyTrackerService);

  readonly Tabs = TrackerTabs;
  readonly Layouts = TrackerLayouts;

  /** List / grid toggle in the header — shared by both tabs. */
  readonly layout = signal<TrackerLayout>(TRACKER_DEFAULT_LAYOUT);

  private readonly params = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly tab = computed<TrackerTab>(() => {
    const t = this.params().get(TRACKER_QUERY_PARAMS.Tab);
    return t && TAB_VALUES.includes(t) ? (t as TrackerTab) : TRACKER_DEFAULT_TAB;
  });

  readonly view = computed<TrackerView>(() => {
    const v = this.params().get(TRACKER_QUERY_PARAMS.View);
    return v && VIEW_VALUES.includes(v) ? (v as TrackerView) : TRACKER_DEFAULT_VIEW;
  });

  readonly summary = signal<TrackerSummary | null>(null);

  readonly cards = computed<TrackerSummaryCard[]>(() => {
    const s = this.summary();
    return [
      { key: 'open-findings',     label: TRACKER_LABELS.OpenFindings,     icon: 'pi pi-exclamation-circle', tone: 'primary',
        tab: TrackerTabs.Findings,  view: TrackerViews.Active,  value: s?.findings.active ?? 0 },
      { key: 'overdue-findings',  label: TRACKER_LABELS.OverdueFindings,  icon: 'pi pi-clock',              tone: 'danger',
        tab: TrackerTabs.Findings,  view: TrackerViews.Overdue, value: s?.findings.overdue ?? 0 },
      { key: 'active-follow-ups', label: TRACKER_LABELS.ActiveFollowUps,  icon: 'pi pi-calendar-clock',     tone: 'primary',
        tab: TrackerTabs.FollowUps, view: TrackerViews.Active,  value: s?.followUps.active ?? 0 },
      { key: 'overdue-follow-ups', label: TRACKER_LABELS.OverdueFollowUps, icon: 'pi pi-calendar-times',    tone: 'danger',
        tab: TrackerTabs.FollowUps, view: TrackerViews.Overdue, value: s?.followUps.overdue ?? 0 },
    ];
  });

  constructor() {
    this.service.getSummary()
      .pipe(takeUntilDestroyed())
      .subscribe(s => this.summary.set(s));
  }

  setTab(tab: TrackerTab): void {
    if (tab !== this.tab()) this.updateUrl(tab, TRACKER_DEFAULT_VIEW);
  }

  setLayout(layout: TrackerLayout): void {
    this.layout.set(layout);
  }

  setView(view: TrackerView): void {
    this.updateUrl(this.tab(), view);
  }

  openCard(card: TrackerSummaryCard): void {
    this.updateUrl(card.tab, card.view);
  }

  isCardActive(card: TrackerSummaryCard): boolean {
    return card.tab === this.tab() && card.view === this.view();
  }

  private updateUrl(tab: TrackerTab, view: TrackerView): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        [TRACKER_QUERY_PARAMS.Tab]:  tab === TRACKER_DEFAULT_TAB ? null : tab,
        [TRACKER_QUERY_PARAMS.View]: view === TRACKER_DEFAULT_VIEW ? null : view,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
