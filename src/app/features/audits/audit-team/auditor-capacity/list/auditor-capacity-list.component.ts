import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { MultiSelectModule } from 'primeng/multiselect';
import { PopoverModule } from 'primeng/popover';
import { InputTextModule } from 'primeng/inputtext';
import { AvatarModule } from 'primeng/avatar';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { ConfirmActionDialogComponent } from '@/app/shared/components/confirm-action-dialog/com/confirm-action-dialog.component';
import { MEMBER_STATIC_DATA } from '@/app/features/audits/audit-team/audit-team-member/member-static-data';
import { RightDrawerService } from '@/app/shared/components/right-drawer-host/services/right-drawer.service';
import { AuditorCapacityComponent, type AuditorCapacitySavedEvent } from '../manage/auditor-capacity.component';
import { AuditorCapacityProfileComponent } from '../profile/auditor-capacity-profile.component';
import type { CapacityListItem, CapacityModalTarget, CapacityProfileAction } from '../models/auditor-capacity.model';
import { deleteAuditorCapacity, listAuditorCapacities } from '../auditor-capacity-static-data';
import { assignedMinutesFor } from '@/app/features/audits/audit-execution/auditor-assignment/services/job-assignment.service';
import { capacityBandOf, formatMinutes, summarizeCapacity } from '../helper/auditor-capacity.helper';
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import { ORG_STATIC_DATA } from '@/app/features/audits/organization/company/company-org-data';
import type { OrgCompany } from '@/app/features/audits/organization/company/models/company-org-data.model';
import { ORG_STATIC_DATA_INTERNAL_AUDIT } from '@/app/features/audits/Org-data-internal-audit';
import {
  CapacityFilterKeys,
  CapacityModalModes,
  CapacityProfileActions,
  CapacityViewModes,
  type CapacityBand,
  type CapacityFilterKey,
  type CapacityModalMode,
  type CapacityViewMode,
  CAPACITY_DEFAULT_AVATAR_URL,
  CAPACITY_DIALOG,
  CAPACITY_DRAWER,
  CAPACITY_LIST_PAGE_SIZE,
  CAPACITY_OVER_THRESHOLD_PCT,
  CAPACITY_PAGE_SIZE_OPTIONS,
} from '../constants/auditor-capacity.constants';
import {
  CAPACITY_BAND_OPTIONS,
  CAPACITY_DATE_LOCALE,
  CAPACITY_FILTER_CHIP_LABELS,
  CAPACITY_LIST_LABELS,
  CAPACITY_MESSAGES,
  CAPACITY_MODAL_TITLES,
  CAPACITY_MONTH_LABELS,
  capacityPeriodLong,
  capacityPeriodShort,
} from '../constants/auditor-capacity-labels.constants';

/** Company → Division → Sub-Division directory behind the org filters (same source as the members listing). */
const ORG_DATA: OrgCompany[] =
  CLIENT_MODE_VALUE === 'internal-audit' ? ORG_STATIC_DATA_INTERNAL_AUDIT : ORG_STATIC_DATA;

type FilterOption = { label: string; value: string };

/** Case/whitespace-insensitive key — org-directory names vs. names stored on member records. */
const norm = (value: string | null | undefined): string => (value ?? '').trim().toLowerCase();

const toOptions = (values: Iterable<string>): FilterOption[] =>
  [...new Set(values)].sort((a, b) => a.localeCompare(b)).map((v) => ({ label: v, value: v }));

/** True when `value` matches one of the selected names (empty selection = match all). */
const matchesAny = (selected: string[], value: string | undefined): boolean =>
  selected.length === 0 || (!!value && selected.map(norm).includes(norm(value)));

@Component({
  selector: 'app-auditor-capacity-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, DialogModule, ToastModule, MultiSelectModule, PopoverModule,
    InputTextModule, AvatarModule, TagModule, TooltipModule,
    BackButtonComponent, DrawIconComponent, PaginationBarComponent, ConfirmActionDialogComponent,
    AuditorCapacityComponent,
  ],
  providers: [MessageService],
  templateUrl: './auditor-capacity-list.component.html',
  styleUrl: './auditor-capacity-list.component.scss',
})
export class AuditorCapacityListComponent {
  private readonly messageService = inject(MessageService);
  private readonly drawer = inject(RightDrawerService);

  readonly CapacityViewModes = CapacityViewModes;
  readonly listLabels = CAPACITY_LIST_LABELS;
  readonly dialogStyle = { width: CAPACITY_DIALOG.Width, maxWidth: CAPACITY_DIALOG.MaxWidth };
  readonly pageSizeOptions = CAPACITY_PAGE_SIZE_OPTIONS;
  readonly overThreshold = CAPACITY_OVER_THRESHOLD_PCT;

  // ── Data ───────────────────────────────────────────────────────────────────

  /** Active client's audit team (member static data). */
  private readonly members = new Map(MEMBER_STATIC_DATA.map((m) => [m.id, m]));

  /** Re-read from the store after save / delete. */
  private readonly records = signal(listAuditorCapacities());

  readonly items = computed<CapacityListItem[]>(() =>
    this.records().map((record) => {
      const member = this.members.get(record.auditorId);
      const summary = summarizeCapacity(record);
      const assignedMinutes = assignedMinutesFor(record.auditorId, record.month, record.year);
      return {
        record,
        auditorName: member?.name ?? record.auditorId,
        designation: member?.designation ?? '',
        avatarUrl: member?.avatarUrl || CAPACITY_DEFAULT_AVATAR_URL,
        company: member?.company,
        division: member?.division,
        subDivision: member?.subDivision,
        periodLabel: capacityPeriodShort(record.month, record.year),
        summary,
        assignedMinutes,
        remainingMinutes: Math.max(0, summary.totalMinutes - assignedMinutes),
        band: capacityBandOf(summary.capacityPct),
      };
    }),
  );

  // ── Filters ────────────────────────────────────────────────────────────────

  readonly searchQuery = signal('');
  readonly selectedAuditors = signal<string[]>([]);
  readonly selectedCompanies = signal<string[]>([]);
  readonly selectedDivisions = signal<string[]>([]);
  readonly selectedSubDivisions = signal<string[]>([]);
  readonly selectedDesignations = signal<string[]>([]);
  readonly selectedBands = signal<CapacityBand[]>([]);
  readonly selectedMonths = signal<number[]>([]);
  readonly selectedYears = signal<number[]>([]);

  // Company / Division / Sub-Division options come from the org directory,
  // cascading Company → Division → Sub-Division like the members listing.

  /** Org companies narrowed to the selected companies (all when none selected). */
  private readonly orgCompanies = computed(() => {
    const picked = this.selectedCompanies();
    return picked.length ? ORG_DATA.filter((c) => matchesAny(picked, c.companyName)) : ORG_DATA;
  });

  /** Org divisions under the selected companies, narrowed to the selected divisions. */
  private readonly orgDivisions = computed(() => {
    const picked = this.selectedDivisions();
    return this.orgCompanies().flatMap((c) => c.divisions).filter((dv) => matchesAny(picked, dv.divisionName));
  });

  readonly companyFilterOptions = toOptions(ORG_DATA.map((c) => c.companyName));

  readonly divisionFilterOptions = computed(() =>
    toOptions(this.orgCompanies().flatMap((c) => c.divisions.map((dv) => dv.divisionName))),
  );

  readonly subDivisionFilterOptions = computed(() =>
    toOptions(
      this.orgDivisions()
        .filter((dv) => dv.hasSubDivision !== false)
        .flatMap((dv) => (dv.subDivisions ?? []).map((sd) => sd.subDivisionName)),
    ),
  );

  readonly designationFilterOptions = computed(() => toOptions(this.items().map((i) => i.designation).filter(Boolean)));

  readonly bandFilterOptions = CAPACITY_BAND_OPTIONS;

  onCompaniesChange(values: string[]): void {
    this.selectedCompanies.set(values);
    this.pruneOrgSelections();
    this.onFilterChange();
  }

  onDivisionsChange(values: string[]): void {
    this.selectedDivisions.set(values);
    this.pruneOrgSelections();
    this.onFilterChange();
  }

  /** Drop picked divisions / sub-divisions that the narrower parent selection no longer offers. */
  private pruneOrgSelections(): void {
    const divisions = new Set(this.divisionFilterOptions().map((o) => o.value));
    this.selectedDivisions.update((v) => v.filter((d) => divisions.has(d)));
    const subDivisions = new Set(this.subDivisionFilterOptions().map((o) => o.value));
    this.selectedSubDivisions.update((v) => v.filter((s) => subDivisions.has(s)));
  }

  readonly auditorFilterOptions = computed(() => {
    const seen = new Map<string, string>();
    this.items().forEach((i) => seen.set(i.record.auditorId, i.auditorName));
    return [...seen].map(([value, label]) => ({ label, value })).sort((a, b) => a.label.localeCompare(b.label));
  });
  readonly monthFilterOptions = CAPACITY_MONTH_LABELS.map((label, value) => ({ label, value }));
  readonly yearFilterOptions = computed(() =>
    [...new Set(this.items().map((i) => i.record.year))].sort((a, b) => b - a).map((y) => ({ label: String(y), value: y })),
  );

  readonly filteredItems = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const auditors = this.selectedAuditors();
    const companies = this.selectedCompanies();
    const divisions = this.selectedDivisions();
    const subDivisions = this.selectedSubDivisions();
    const designations = this.selectedDesignations();
    const bands = this.selectedBands();
    const months = this.selectedMonths();
    const years = this.selectedYears();
    return this.items().filter((i) =>
      (!q || i.auditorName.toLowerCase().includes(q)) &&
      (auditors.length === 0 || auditors.includes(i.record.auditorId)) &&
      matchesAny(companies, i.company) &&
      matchesAny(divisions, i.division) &&
      matchesAny(subDivisions, i.subDivision) &&
      (designations.length === 0 || designations.includes(i.designation)) &&
      (bands.length === 0 || bands.includes(i.band)) &&
      (months.length === 0 || months.includes(i.record.month)) &&
      (years.length === 0 || years.includes(i.record.year)),
    );
  });

  readonly activeFilterChips = computed(() => {
    const chips: { key: CapacityFilterKey; label: string }[] = [];
    const auditorNames = this.auditorFilterOptions().filter((o) => this.selectedAuditors().includes(o.value)).map((o) => o.label);
    if (auditorNames.length) chips.push({ key: CapacityFilterKeys.Auditors, label: `${CAPACITY_FILTER_CHIP_LABELS.auditors}: ${auditorNames.join(', ')}` });
    const listChip = (key: CapacityFilterKey, values: string[]) => {
      if (values.length) chips.push({ key, label: `${CAPACITY_FILTER_CHIP_LABELS[key]}: ${values.join(', ')}` });
    };
    listChip(CapacityFilterKeys.Companies, this.selectedCompanies());
    listChip(CapacityFilterKeys.Divisions, this.selectedDivisions());
    listChip(CapacityFilterKeys.SubDivisions, this.selectedSubDivisions());
    listChip(CapacityFilterKeys.Designations, this.selectedDesignations());
    listChip(
      CapacityFilterKeys.Bands,
      this.bandFilterOptions.filter((o) => this.selectedBands().includes(o.value)).map((o) => o.label),
    );
    if (this.selectedMonths().length) {
      chips.push({ key: CapacityFilterKeys.Months, label: `${CAPACITY_FILTER_CHIP_LABELS.months}: ${this.selectedMonths().map((m) => CAPACITY_MONTH_LABELS[m]).join(', ')}` });
    }
    if (this.selectedYears().length) chips.push({ key: CapacityFilterKeys.Years, label: `${CAPACITY_FILTER_CHIP_LABELS.years}: ${this.selectedYears().join(', ')}` });
    return chips;
  });
  readonly activeFilterCount = computed(() => this.activeFilterChips().length);

  removeFilter(key: CapacityFilterKey): void {
    if (key === CapacityFilterKeys.Auditors) this.selectedAuditors.set([]);
    if (key === CapacityFilterKeys.Companies) this.selectedCompanies.set([]);
    if (key === CapacityFilterKeys.Divisions) this.selectedDivisions.set([]);
    if (key === CapacityFilterKeys.SubDivisions) this.selectedSubDivisions.set([]);
    if (key === CapacityFilterKeys.Designations) this.selectedDesignations.set([]);
    if (key === CapacityFilterKeys.Bands) this.selectedBands.set([]);
    if (key === CapacityFilterKeys.Months) this.selectedMonths.set([]);
    if (key === CapacityFilterKeys.Years) this.selectedYears.set([]);
    this.resetPage();
  }

  clearFilters(): void {
    this.selectedAuditors.set([]);
    this.selectedCompanies.set([]);
    this.selectedDivisions.set([]);
    this.selectedSubDivisions.set([]);
    this.selectedDesignations.set([]);
    this.selectedBands.set([]);
    this.selectedMonths.set([]);
    this.selectedYears.set([]);
    this.searchQuery.set('');
    this.resetPage();
  }

  onFilterChange(): void {
    this.resetPage();
  }

  // ── KPI strip (follows the filters) ────────────────────────────────────────

  readonly kpis = computed(() => {
    const list = this.filteredItems();
    const sum = (pick: (i: CapacityListItem) => number) => list.reduce((s, i) => s + pick(i), 0);
    return {
      count: list.length,
      available: formatMinutes(sum((i) => i.summary.availableMinutes)),
      overtime: formatMinutes(sum((i) => i.summary.overtimeMinutes)),
      total: formatMinutes(sum((i) => i.summary.totalMinutes)),
    };
  });

  // ── View mode + pagination ─────────────────────────────────────────────────

  readonly viewMode = signal<CapacityViewMode>(CapacityViewModes.List);
  readonly pageSize = signal(CAPACITY_LIST_PAGE_SIZE);
  readonly currentPage = signal(0);

  readonly pagedItems = computed(() => {
    const start = this.currentPage() * this.pageSize();
    return this.filteredItems().slice(start, start + this.pageSize());
  });

  setViewMode(mode: CapacityViewMode): void {
    this.viewMode.set(mode);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  onRowsChange(rows: number): void {
    this.pageSize.set(rows);
    this.currentPage.set(0);
  }

  private resetPage(): void {
    this.currentPage.set(0);
  }

  // ── Display helpers ────────────────────────────────────────────────────────

  hours(minutes: number): string {
    return formatMinutes(minutes);
  }

  isOver(item: CapacityListItem): boolean {
    return item.summary.capacityPct > this.overThreshold;
  }

  /**
   * Blue part of the bar. Up to 100% it is simply the capacity %.
   * Above 100% the track stands for the total hours, so blue = the standard share (100 ÷ pct).
   */
  barWidth(item: CapacityListItem): number {
    const pct = item.summary.capacityPct;
    return this.isOver(item) ? (this.overThreshold / pct) * 100 : pct;
  }

  /** Orange part of the bar: the hours beyond the standard month (0 when not over). */
  extraBarWidth(item: CapacityListItem): number {
    return this.isOver(item) ? 100 - this.barWidth(item) : 0;
  }

  formatSavedAt(date: Date): string {
    return date.toLocaleDateString(CAPACITY_DATE_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  // ── Modal (add / edit / view) ──────────────────────────────────────────────

  readonly showCapacityModal = signal(false);
  readonly modalMode = signal<CapacityModalMode>(CapacityModalModes.Add);
  readonly modalTarget = signal<CapacityModalTarget | null>(null);
  readonly modalTitle = computed(() => CAPACITY_MODAL_TITLES[this.modalMode()]);

  openCapacityModal(): void {
    this.openModal(CapacityModalModes.Add, null);
  }

  /** Read-only profile in the right drawer; its footer can hand off to edit / delete. */
  async viewCapacity(item: CapacityListItem): Promise<void> {
    const ref = this.drawer.open<CapacityProfileAction, CapacityListItem>(AuditorCapacityProfileComponent, {
      width: CAPACITY_DRAWER.ProfileWidth,
      data: item,
    });
    const action = await ref.afterClosed;
    if (action?.kind === CapacityProfileActions.Edit) this.editCapacity(action.item);
    if (action?.kind === CapacityProfileActions.Delete) this.askDelete(action.item);
  }

  editCapacity(item: CapacityListItem): void {
    this.openModal(CapacityModalModes.Edit, this.targetOf(item));
  }

  private openModal(mode: CapacityModalMode, target: CapacityModalTarget | null): void {
    this.modalMode.set(mode);
    this.modalTarget.set(target);
    this.showCapacityModal.set(true);
  }

  private targetOf(item: CapacityListItem): CapacityModalTarget {
    return { auditorId: item.record.auditorId, month: item.record.month, year: item.record.year };
  }

  closeCapacityModal(): void {
    this.showCapacityModal.set(false);
  }

  onCapacitySaved(event: AuditorCapacitySavedEvent): void {
    this.messageService.add({
      severity: 'success',
      summary: CAPACITY_MESSAGES.SavedSummary,
      detail: CAPACITY_MESSAGES.savedDetail(event.auditorName, event.periodLabel),
    });
    // Re-read the static data so the new / edited capacity is listed, and
    // jump back to the first page so it's on screen.
    this.records.set(listAuditorCapacities());
    this.resetPage();
    this.closeCapacityModal();
  }

  // ── Delete ─────────────────────────────────────────────────────────────────

  readonly deleteTarget = signal<CapacityListItem | null>(null);
  readonly deleteItemName = computed(() => {
    const t = this.deleteTarget();
    return t ? CAPACITY_MESSAGES.deleteItemName(t.auditorName, capacityPeriodLong(t.record.month, t.record.year)) : '';
  });

  askDelete(item: CapacityListItem): void {
    this.deleteTarget.set(item);
  }

  cancelDelete(): void {
    this.deleteTarget.set(null);
  }

  confirmDelete(): void {
    const t = this.deleteTarget();
    if (!t) return;
    deleteAuditorCapacity(t.record.auditorId, t.record.month, t.record.year);
    this.records.set(listAuditorCapacities());
    this.deleteTarget.set(null);
    if (this.currentPage() > 0 && this.pagedItems().length === 0) {
      this.currentPage.update((p) => p - 1);
    }
    this.messageService.add({
      severity: 'success',
      summary: CAPACITY_MESSAGES.DeletedSummary,
      detail: CAPACITY_MESSAGES.deletedDetail(t.auditorName, capacityPeriodLong(t.record.month, t.record.year)),
    });
  }
}
