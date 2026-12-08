import { Component, Output, EventEmitter, Input, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import type { OwnerEntry } from '../models/risk-owner.model';

import { RiskOwnerModes, RiskOwnerStatus, RiskOwnerStatuses } from '../constants/risk-owner.constants';

import { RISK_OWNER_ERROR_MESSAGES } from '../constants/risk-owner-messages.constants';
import { RISK_OWNER_FORM_LABELS, RISK_OWNER_LABELS, RISK_OWNER_STATUS_LABELS } from '../constants/risk-owner-labels.constants';

@Component({
  selector: 'app-risk-owner',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, TextareaModule, TooltipModule, DividerModule, TagModule, ToggleSwitchModule, DrawIconComponent],
  templateUrl: './risk-owner.component.html',
  styleUrl: './risk-owner.component.scss',
})
export class RiskOwnerComponent implements OnChanges {
  readonly errorMessages = RISK_OWNER_ERROR_MESSAGES;
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() editItem: OwnerEntry | null = null;
  @Output() submitted = new EventEmitter<OwnerEntry[]>();
  @Output() cancelled = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  entryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    statusActive: [true],
  });

  addedOwners: OwnerEntry[] = [];

  readonly labels = RISK_OWNER_LABELS;
  readonly formLabels = RISK_OWNER_FORM_LABELS;

  get headerTitle(): string {
    return this.mode === RiskOwnerModes.Edit ? this.formLabels.EditTitle : this.formLabels.AddTitle;
  }

  get headerSubtitle(): string {
    return this.mode === RiskOwnerModes.Edit ? this.formLabels.EditSubtitle : this.formLabels.AddSubtitle;
  }

  statusLabel(status: RiskOwnerStatus): string {
    return RISK_OWNER_STATUS_LABELS[status];
  }

  get nameControl() { return this.entryForm.get('name')!; }
  get descControl() { return this.entryForm.get('description')!; }
  get statusControl() { return this.entryForm.get('statusActive')!; }
  get nameInvalid(): boolean { return this.nameControl.invalid && this.nameControl.touched; }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.mode === RiskOwnerModes.Edit && this.editItem) {
      this.entryForm.patchValue({
        name: this.editItem.name,
        description: this.editItem.description,
        statusActive: this.editItem.status === RiskOwnerStatuses.Active,
      });
      this.addedOwners = [];
    } else if (changes['mode']?.currentValue === 'add') {
      this.entryForm.reset({ statusActive: true });
      this.addedOwners = [];
    }
  }

  addOwner(): void {
    if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
    this.addedOwners.push({
      name: this.nameControl.value.trim(),
      description: (this.descControl.value ?? '').trim(),
      status: this.statusControl.value ? 'active' : 'inactive',
    });
    this.entryForm.reset({ statusActive: true });
  }

  removeOwner(index: number): void { this.addedOwners.splice(index, 1); }

  submit(): void {
    if (this.mode === RiskOwnerModes.Edit) {
      if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
      this.submitted.emit([{
        name: this.nameControl.value.trim(),
        description: (this.descControl.value ?? '').trim(),
        status: this.statusControl.value ? 'active' : 'inactive',
      }]);
      this.reset();
    } else {
      if (this.addedOwners.length === 0) {
        if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
        this.submitted.emit([{
          name: this.nameControl.value.trim(),
          description: (this.descControl.value ?? '').trim(),
          status: this.statusControl.value ? 'active' : 'inactive',
        }]);
      } else {
        this.submitted.emit([...this.addedOwners]);
      }
      this.reset();
    }
  }

  cancel(): void { this.reset(); this.cancelled.emit(); }

  private reset(): void {
    this.entryForm.reset({ statusActive: true });
    this.addedOwners = [];
  }
}
