import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { NextAuditCycle } from '@/app/features/admin/look-up/next-audit-cycle/models/next-audit-cycle.model';  // ← adjust path
import { ToastService } from '@/app/shared/components/toast/services/toast.service';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { NEXT_AUDIT_CYCLE_FORM_LABELS, NEXT_AUDIT_CYCLE_LABELS, NEXT_AUDIT_CYCLE_STATUS_LABELS, nextAuditCycleAddedMessage, nextAuditCycleAddMultipleLabel, nextAuditCycleMultipleAddedMessage, nextAuditCycleUpdatedMessage } from '../constants/next-audit-cycle-labels.constants';

interface PendingEntry {
  name:        string;
  description: string;
  isActive:    boolean;
}

@Component({
  selector: 'app-next-audit-cycle-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    ToggleSwitchModule,DrawIconComponent
  ],
  templateUrl: './next-audit-cycle.component.html',
  styleUrls:   ['./next-audit-cycle.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NextAuditCycleFormComponent implements OnInit, OnChanges {

  private readonly fb = inject(FormBuilder);

  @Input() item: NextAuditCycle | null = null;
  @Input() visible = false;

  @Output() save  = new EventEmitter<NextAuditCycle[]>();
  @Output() close = new EventEmitter<void>();
   private readonly toast = inject(ToastService);

  form!: FormGroup;
  submitting  = signal(false);
  pendingList = signal<PendingEntry[]>([]);

  readonly pendingCount = computed(() => this.pendingList().length);
  readonly labels = NEXT_AUDIT_CYCLE_LABELS;
  readonly formLabels = NEXT_AUDIT_CYCLE_FORM_LABELS;

  get isEditMode(): boolean { return !!this.item?.id; }
  get nameLen():    number  { return this.form?.get('name')?.value?.length ?? 0; }
  get descLen():    number  { return this.form?.get('description')?.value?.length ?? 0; }

  get headerTitle(): string {
    return this.isEditMode ? this.formLabels.EditTitle : this.formLabels.AddTitle;
  }

  get headerSubtitle(): string {
    return this.isEditMode ? this.formLabels.EditSubtitle : this.formLabels.AddSubtitle;
  }

  addMultipleLabel(count: number): string {
    return nextAuditCycleAddMultipleLabel(count);
  }

  statusLabel(isActive: boolean): string {
    return isActive ? NEXT_AUDIT_CYCLE_STATUS_LABELS.Active : NEXT_AUDIT_CYCLE_STATUS_LABELS.Inactive;
  }

  ngOnInit(): void {
    if (!this.form) this.initForm();
  }

  ngOnChanges(): void {
    if (this.visible) this.initForm();
  }

  private initForm(): void {
    this.submitting.set(false);
    this.pendingList.set([]);

    this.form = this.fb.group({
      name:        [this.item?.name        ?? '', [Validators.required, Validators.maxLength(100)]],
      description: [this.item?.description ?? '', [Validators.maxLength(500)]],
      isActive:    [this.item?.isActive    ?? true],
    });
  }

  addToList(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue();
    this.pendingList.update(list => [
      ...list,
      { name: v.name.trim(), description: v.description?.trim() || '', isActive: v.isActive },
    ]);

    this.form.reset({ name: '', description: '', isActive: true });
    this.form.markAsUntouched();
    this.form.markAsPristine();
  }

  removePending(i: number): void {
    this.pendingList.update(list => list.filter((_, idx) => idx !== i));
  }

  submit(): void {
    if (this.isEditMode) {
      this.form.markAllAsTouched();
      if (this.form.invalid) return;

      this.submitting.set(true);
      setTimeout(() => {
        const v = this.form.getRawValue();
        const payload: NextAuditCycle = {
          id:          this.item!.id,
          name:        v.name.trim(),
          description: v.description?.trim() || undefined,
          isActive:    v.isActive,
          createdAt:   this.item!.createdAt,
          updatedAt:   new Date(),
        };
        this.submitting.set(false);
        this.toast.success(nextAuditCycleUpdatedMessage(payload.name));
        this.save.emit([payload]);
      }, 400);

    } else if (this.pendingList().length > 0) {
      this.submitting.set(true);
      setTimeout(() => {
        const now = new Date();
        const payloads: NextAuditCycle[] = this.pendingList().map(entry => ({
          id:          crypto.randomUUID(),
          name:        entry.name,
          description: entry.description || undefined,
          isActive:    entry.isActive,
          createdAt:   now,
          updatedAt:   now,
        }));
        this.submitting.set(false);
         this.toast.success(payloads.length > 1
            ? nextAuditCycleMultipleAddedMessage(payloads.length)
            : nextAuditCycleAddedMessage(payloads[0].name));
        this.save.emit(payloads);
      }, 400);

    } else {
      // No staged items — submit current form directly
      this.form.markAllAsTouched();
      if (this.form.invalid) return;

      this.submitting.set(true);
      setTimeout(() => {
        const v = this.form.getRawValue();
        const now = new Date();
        const payload: NextAuditCycle = {
          id:          crypto.randomUUID(),
          name:        v.name.trim(),
          description: v.description?.trim() || undefined,
          isActive:    v.isActive,
          createdAt:   now,
          updatedAt:   now,
        };
        this.submitting.set(false);
         this.toast.success(nextAuditCycleAddedMessage(payload.name));
        this.save.emit([payload]);
      }, 400);
    }
  }

  onClose(): void { this.close.emit(); }

  invalid(field: string): boolean {
    const c = this.form?.get(field);
    return !!(c?.invalid && (c.dirty || c.touched));
  }
}