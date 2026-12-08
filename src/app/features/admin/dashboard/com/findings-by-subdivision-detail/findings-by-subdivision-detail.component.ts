import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  QueryList,
  ViewChildren,
  computed,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { LayoutService } from '@/app/layout/service/layout.service';
import { getFindingUnit } from '@/app/features/audits/audit-execution/findings/services/audit-finding-data.service';
import { FindingSortMode, FindingUnitPage, FindingsBySubdivisionDetailData, SubdivisionFindingRow } from '@/app/features/admin/dashboard/models/dashboard-finding.model';
import { DASHBOARD_FINDING_STATUS_LABELS, DASHBOARD_RISK_LEVEL_LABELS, DASHBOARD_SUB_DIVISION_DETAIL_LABELS, DASHBOARD_THEME_FALLBACK_COLORS } from '../../constants/dashboard-labels.constants';
import { dashboardFindingsBySubDivisionTooltipMessage, dashboardSubDivisionTabTitle } from '../../constants/dashboard-messages.constants';
import { DashboardFindingSortModes } from '../../constants/dashboard.constants';

const SEVERITY_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/**
 * Full "Findings by Division / Sub-Division" breakdown — same drill-down pattern as
 * AuditsBySubDivisionDetailComponent on the overview page: one division or sub-division per
 * page, and the chart on that page breaks the unit's findings down by
 * COMPANY (x-axis) and STATUS (stacked Open/Overdue/Closed segments), while
 * the table below lists every individual finding with its company attached.
 * That's the three dimensions this view now covers — division / sub-division (the page),
 * company, and status — drawn straight from the same `findings` list
 * backing the main table, so it can never disagree with it.
 *
 * Opened from AuditFindingsTabComponent as a right-side drawer when the user
 * clicks the "Findings by Sub-Division" chart on the main page.
 */
@Component({
  selector: 'app-findings-by-subdivision-detail',
  standalone: true,
  imports: [CommonModule, ChartModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './findings-by-subdivision-detail.component.html',
  styleUrls: ['./findings-by-subdivision-detail.component.scss'],
})
export class FindingsBySubdivisionDetailComponent implements AfterViewInit {

  private readonly drawerRef = inject(DrawerRef);
  readonly data = inject(DRAWER_DATA) as FindingsBySubdivisionDetailData;

  private readonly layoutService = inject(LayoutService);

  /** Re-reads the app's CSS theme variables whenever dark mode toggles, so
   *  Chart.js configs below (which can't consume `var(--...)` directly)
   *  stay in sync instead of baking in light-mode-only hex at load time. */
  private readonly themeColors = computed(() => {
    this.layoutService.layoutConfig().darkTheme;
    const ds = getComputedStyle(document.documentElement);
    return {
      surfaceCard: ds.getPropertyValue('--surface-card').trim() || DASHBOARD_THEME_FALLBACK_COLORS.SurfaceCard,
      surfaceBorder: ds.getPropertyValue('--surface-border').trim() || DASHBOARD_THEME_FALLBACK_COLORS.SurfaceBorder,
      text: ds.getPropertyValue('--text-color').trim() || DASHBOARD_THEME_FALLBACK_COLORS.Text,
      textSecondary: ds.getPropertyValue('--text-color-secondary').trim() || DASHBOARD_THEME_FALLBACK_COLORS.TextSecondary,
    };
  });

  @ViewChildren('tabBtn') private readonly tabButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  /** Which sub-division "page" we're on — this is the whole pagination model. */
  subdivisionIndex = this.data.startIndex ?? 0;
  readonly DashboardFindingSortModes = DashboardFindingSortModes;
  sort: FindingSortMode = DashboardFindingSortModes.Age;
  search = '';

  /* Status colors match the main "Findings by Sub-Division" grouped chart
   * (findingsByOrgData in audit-findings-tab.component.ts) so the same status
   * always reads as the same color everywhere on the page. */
  private readonly statusColors: Record<string, string> = {
    open: '#FFC000',
    overdue: '#FF5050',
    closed: '#70AD47',
  };

  readonly divisionCount = this.data.pages.filter(p => p.kind === 'division').length;
  readonly subDivisionCount = this.data.pages.length - this.divisionCount;

  get currentPage(): FindingUnitPage {
    return this.data.pages[this.subdivisionIndex];
  }

  /** "Division" / "Sub-Division" — what the current page is. */
  get unitLabel(): string {
    return this.currentPage.kind === 'division'
      ? DASHBOARD_SUB_DIVISION_DETAIL_LABELS.Division
      : DASHBOARD_SUB_DIVISION_DETAIL_LABELS.SubDivision;
  }

  /** Tooltip for a pager tab. */
  pageTabTitle(page: FindingUnitPage): string {
    return page.kind === 'division'
      ? DASHBOARD_SUB_DIVISION_DETAIL_LABELS.TabTitleDivision
      : dashboardSubDivisionTabTitle(page.division ?? '');
  }

  severityDisplay(row: SubdivisionFindingRow): string {
    return DASHBOARD_RISK_LEVEL_LABELS[row.severityClass] ?? row.severity;
  }

  statusDisplay(row: SubdivisionFindingRow): string {
    return DASHBOARD_FINDING_STATUS_LABELS[row.statusClass] ?? row.status;
  }

  get totalPages(): number {
    return this.data.pages.length;
  }

  get isFirstPage(): boolean {
    return this.subdivisionIndex === 0;
  }

  get isLastPage(): boolean {
    return this.subdivisionIndex === this.totalPages - 1;
  }

  /** Findings that sit exactly on the current page's unit (see `getFindingUnit`). */
  private findingsInCurrentSubdivision(): SubdivisionFindingRow[] {
    const page = this.currentPage;
    return this.data.findings.filter(f => {
      const unit = getFindingUnit(f);
      return unit.division === page.division && unit.subDivision === page.subDivision;
    });
  }

  get totalInSubdivision(): number {
    return this.findingsInCurrentSubdivision().length;
  }

  /** Every finding in the current sub-division, filtered + sorted. */
  get rows(): SubdivisionFindingRow[] {
    let list = this.findingsInCurrentSubdivision();

    const q = this.search.trim().toLowerCase();
    if (q) {
      list = list.filter(f =>
        f.finding.toLowerCase().includes(q) ||
        f.scope.toLowerCase().includes(q) ||
        f.company.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q),
      );
    }

    return [...list].sort((a, b) => {
      if (this.sort === DashboardFindingSortModes.Age) return b.ageDays - a.ageDays;
      if (this.sort === DashboardFindingSortModes.Severity) return SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      if (this.sort === DashboardFindingSortModes.Company) return a.company.localeCompare(b.company) || b.ageDays - a.ageDays;
      return a.finding.localeCompare(b.finding);
    });
  }

  /** Companies that actually have a finding in the current sub-division, kept
   *  in the canonical `data.companies` order so a company's x-axis position
   *  stays stable across sub-division pages instead of reshuffling. */
  get companiesInCurrentSubdivision(): string[] {
    const present = new Set(this.findingsInCurrentSubdivision().map(f => f.company));
    return this.data.companies.filter(c => present.has(c));
  }

  /** Widens the chart instead of crushing bars when a sub-division has many companies. */
  get chartMinWidthPx(): number {
    return Math.max(480, this.companiesInCurrentSubdivision.length * 70);
  }

  get showScrollHint(): boolean {
    return this.companiesInCurrentSubdivision.length > 8;
  }

  /** Company × status counts, computed straight from `findings` — kept
   *  independent of the overview chart's own (separately-sourced, still-mock)
   *  numbers so this drawer's chart and table can never disagree with
   *  each other. */
  get chartData() {
    const companies = this.companiesInCurrentSubdivision;
    const subdivisionFindings = this.findingsInCurrentSubdivision();
    const countFor = (company: string, statusClass: string) =>
      subdivisionFindings.filter(f => f.company === company && f.statusClass === statusClass).length;

    /* maxBarThickness/categoryPercentage keep bars from ballooning out when
     * a sub-division page has only 1-2 companies inside this wide drawer —
     * same spacing rule as the main "Findings by Sub-Division" preview chart. */
    return {
      labels: companies,
      datasets: [
        { label: DASHBOARD_FINDING_STATUS_LABELS['open'],    data: companies.map(c => countFor(c, 'open')),    backgroundColor: this.statusColors['open'],    borderRadius: 4, maxBarThickness: 56, categoryPercentage: 0.35, barPercentage: 0.4 },
        { label: DASHBOARD_FINDING_STATUS_LABELS['overdue'], data: companies.map(c => countFor(c, 'overdue')), backgroundColor: this.statusColors['overdue'], borderRadius: 4, maxBarThickness: 56, categoryPercentage: 0.35, barPercentage: 0.4 },
        { label: DASHBOARD_FINDING_STATUS_LABELS['closed'],  data: companies.map(c => countFor(c, 'closed')),  backgroundColor: this.statusColors['closed'],  borderRadius: 4, maxBarThickness: 56, categoryPercentage: 0.35, barPercentage: 0.4 },
      ],
    };
  }

  /** Grouped (not stacked) — matches the main "Findings by Sub-Division"
   *  preview chart: each company gets 3 side-by-side bars, one per status,
   *  instead of one stacked bar per company. Grouped makes the exact count
   *  for each status readable at a glance instead of requiring a hover to
   *  read a segment sitting on top of another. */
  readonly barOptions = computed(() => {
    const c = this.themeColors();
    return {
      plugins: {
        legend: {
          display: true, // 3 status series now share the chart — legend distinguishes them
          position: 'bottom' as const,
          labels: { boxWidth: 10, font: { size: 11 }, padding: 12, color: c.textSecondary },
        },
        tooltip: {
          backgroundColor: c.surfaceCard,
          titleColor: c.text,
          bodyColor: c.text,
          padding: 10,
          cornerRadius: 6,
          callbacks: {
            label: (item: any) => dashboardFindingsBySubDivisionTooltipMessage(item.dataset.label, item.parsed.y),
          },
        },
      },
      scales: {
        x: { stacked: false, grid: { display: false }, ticks: { font: { size: 11 } } },
        y: { stacked: false, beginAtZero: true, grid: { color: c.surfaceBorder }, ticks: { font: { size: 11 }, precision: 0 } },
      },
      responsive: true,
      maintainAspectRatio: false,
    };
  });

  /** The drawer can open on a later page (see `startIndex`) — show its tab. */
  ngAfterViewInit(): void {
    this.scrollActiveTabIntoView();
  }

  goToSubdivision(index: number): void {
    this.subdivisionIndex = index;
    this.scrollActiveTabIntoView();
  }

  prevSubdivision(): void {
    if (!this.isFirstPage) this.subdivisionIndex -= 1;
    this.scrollActiveTabIntoView();
  }

  nextSubdivision(): void {
    if (!this.isLastPage) this.subdivisionIndex += 1;
    this.scrollActiveTabIntoView();
  }

  /** Brings the active tab into view when the tab strip is too narrow to show them all at once. */
  private scrollActiveTabIntoView(): void {
    this.tabButtons?.get(this.subdivisionIndex)?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  }

  setSort(mode: FindingSortMode): void {
    this.sort = mode;
  }

  onSearchChange(value: string): void {
    this.search = value;
  }

  close(): void {
    this.drawerRef.close();
  }
}