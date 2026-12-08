import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ConfirmActionDialogComponent } from '@/app/shared/components/confirm-action-dialog/com/confirm-action-dialog.component';
import { AreaOfExpertiseFormComponent } from '../manage/areas-of-expertise.component';
import { AreaOfExpertise, MOCK_AREAS_OF_EXPERTISE } from '@/app/features/admin/look-up/areas-of-expertise/models/areas-of-expertise.model';
import { PaginationBarComponent } from '@/app/shared/components/pagination-bar/pagination-bar.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { LookupViewDialogComponent } from '@/app/shared/components/lookup-view-dialog/lookup-view-dialog.component';
import { AREA_OF_EXPERTISE_LABELS, AREA_OF_EXPERTISE_STATUS_LABELS, areaOfExpertiseActivatedMessage, areaOfExpertiseDeactivatedMessage, areaOfExpertiseDeleteConfirmation, areaOfExpertiseRemovedMessage } from '../constants/areas-of-expertise-labels.constants';
import { BackButtonComponent } from '@/app/shared/components/back-button/back-button.component';



@Component({
  selector: 'app-area-of-expertise-list',
  standalone: true,
  imports: [
    BackButtonComponent,
    ConfirmActionDialogComponent,
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    TooltipModule,
    ConfirmDialogModule,
    ToastModule,
    AreaOfExpertiseFormComponent,
    LookupViewDialogComponent,
    PaginationBarComponent,
  
    DrawIconComponent,],
  providers: [ConfirmationService, MessageService],
  templateUrl: './areas-of-expertise-list.component.html',
  styleUrls: ['./areas-of-expertise-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AreaOfExpertiseListComponent implements OnInit {

  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService      = inject(MessageService);

  items        = signal<AreaOfExpertise[]>([]);
  searchQuery  = signal('');
  sortField   = signal<string>('name');
  sortDir     = signal<'asc' | 'desc'>('asc');
  private readonly locale = inject(LOCALE_ID);

  // ── Pagination ─────────────────────────────────────────────────────────────
  readonly pageSize    = signal(10);
  readonly currentPage = signal(1);

  /** Options for the "items per page" dropdown in the pagination footer. */
  readonly pageSizeOptions: number[] = [10, 25, 50, 100];
  readonly labels = AREA_OF_EXPERTISE_LABELS;

  showDialog  = signal(false);
  editingItem = signal<AreaOfExpertise | null>(null);

  showView  = signal(false);
  viewItem  = signal<AreaOfExpertise | null>(null);

  displayConfirmation = signal(false);
  confirmationAction  = signal<'Activate' | 'Deactivate'>('Deactivate');
  confirmationTarget  = signal<AreaOfExpertise | null>(null);


  readonly filtered = computed(() => {
    let list = [...this.items()];
    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        i => i.name.toLowerCase().includes(q) ||
             i.description?.toLowerCase().includes(q)
      );
    }
    const field = this.sortField();
    const dir   = this.sortDir() === 'asc' ? 1 : -1;
    list.sort((a: any, b: any) => {
      if (field === 'createdAt') return dir * (+new Date(a.createdAt) - +new Date(b.createdAt));
      return dir * String(a.name).localeCompare(String(b.name));
    });
    return list;
  });

  /** The current page slice. */
  readonly paginated = computed(() => {
    const all  = this.filtered();
    const size = this.pageSize();
    const max  = Math.max(1, Math.ceil(all.length / size));
    const page = Math.min(this.currentPage(), max);
    return all.slice((page - 1) * size, page * size);
  });

  ngOnInit(): void { this.items.set(MOCK_AREAS_OF_EXPERTISE); }

  openAdd(): void { this.editingItem.set(null); this.showDialog.set(true); }

  openEdit(item: AreaOfExpertise, e: MouseEvent): void {
    e.stopPropagation();
    this.editingItem.set(item);
    this.showDialog.set(true);
  }

  onFormSave(results: AreaOfExpertise[]): void {
    if (this.editingItem()) {
      const result = results[0];
      this.items.update(list => list.map(i => i.id === result.id ? result : i));
     // this.messageService.add({ severity: 'success', summary: 'Updated', detail: `"${result.name}" updated.` });
    } else {
      this.items.update(list => [...results, ...list]);
      const detail = results.length === 1
        ? `"${results[0].name}" added.`
        : `${results.length} areas of expertise added.`;
      //this.messageService.add({ severity: 'success', summary: 'Created', detail });
    }
    this.showDialog.set(false);
  }

  onFormClose(): void { this.showDialog.set(false); }

  openView(item: AreaOfExpertise, e: MouseEvent): void {
    e.stopPropagation();
    this.viewItem.set(item);
    this.showView.set(true);
  }

  closeView(): void { this.showView.set(false); }

  promptToggle(item: AreaOfExpertise, e: MouseEvent): void {
    e.stopPropagation();
    this.confirmationTarget.set(item);
    this.confirmationAction.set(item.isActive ? 'Deactivate' : 'Activate');
    this.displayConfirmation.set(true);
  }

  closeConfirmation(): void { this.displayConfirmation.set(false); }

  confirmToggleBlocked(): void {
    const target = this.confirmationTarget();
    if (!target) return;
    const updated: AreaOfExpertise = { ...target, isActive: !target.isActive, updatedAt: new Date() };
    this.items.update(list => list.map(i => i.id === updated.id ? updated : i));
    const label = updated.isActive ? this.labels.Activated : this.labels.Deactivated;
    const detail = updated.isActive
      ? areaOfExpertiseActivatedMessage(updated.name)
      : areaOfExpertiseDeactivatedMessage(updated.name);
    this.messageService.add({ severity: 'success', summary: label, detail });
    this.displayConfirmation.set(false);
  }

  confirmDelete(item: AreaOfExpertise, e: MouseEvent): void {
    e.stopPropagation();
    this.confirmationService.confirm({
      target:                  e.target as EventTarget,
      message: areaOfExpertiseDeleteConfirmation(item.name),
      icon:                    'pi pi-exclamation-triangle',
      acceptButtonStyleClass:  'p-button-danger p-button-sm',
      rejectButtonStyleClass:  'p-button-text p-button-sm',
      accept: () => {
        this.items.update(list => list.filter(i => i.id !== item.id));
        this.messageService.add({ severity: 'info', summary: this.labels.Deleted, detail: areaOfExpertiseRemovedMessage(item.name), });
      },
    });
  }

  onSearch(val: string): void                { this.searchQuery.set(val); this.currentPage.set(1); }
  toggleSort(field: string): void {
    if (this.sortField() === field) {
      this.sortDir.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
  }

  /** <app-pagination-bar> emits a zero-based page index. */
  onPageChange(page: number): void {
    this.currentPage.set(page + 1);
  }

  /** Called when the "items per page" dropdown changes. Resets to page 1
   *  so the visible slice stays consistent with the new page size. */
  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  formatDate(d: Date): string {
    return new Date(d).toLocaleDateString(this.locale, { day: '2-digit', month: 'short', year: 'numeric' });
  }

  statusLabel(isActive: boolean): string {
    return isActive ? AREA_OF_EXPERTISE_STATUS_LABELS.Active : AREA_OF_EXPERTISE_STATUS_LABELS.Inactive;
  }
}