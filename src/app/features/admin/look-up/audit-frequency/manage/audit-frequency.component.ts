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
import type { FrequencyEntry } from '../models/audit-frequency.model';

import { AuditFrequencyModes, AuditFrequencyStatus, AuditFrequencyStatuses } from '../constants/audit-frequency.constants';

import { AUDIT_FREQUENCY_ERROR_MESSAGES } from '../constants/audit-frequency-messages.constants';
import { AUDIT_FREQUENCY_FORM_LABELS, AUDIT_FREQUENCY_LABELS, AUDIT_FREQUENCY_STATUS_LABELS } from '../constants/audit-frequency-labels.constants';

@Component({
  selector: 'app-audit-frequency',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, TextareaModule, TooltipModule, DividerModule, TagModule, ToggleSwitchModule, DrawIconComponent],
  templateUrl: './audit-frequency.component.html',
  styleUrl: './audit-frequency.component.scss',
})
export class AuditFrequencyComponent implements OnChanges {
  readonly errorMessages = AUDIT_FREQUENCY_ERROR_MESSAGES;
  @Input() mode: 'add' | 'edit' = 'add';
  @Input() editItem: FrequencyEntry | null = null;
  @Output() submitted = new EventEmitter<FrequencyEntry[]>();
  @Output() cancelled = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);

  entryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    statusActive: [true],
  });

  addedEntries: FrequencyEntry[] = [];

  readonly labels = AUDIT_FREQUENCY_LABELS;
  readonly formLabels = AUDIT_FREQUENCY_FORM_LABELS;

  get headerTitle(): string {
    return this.mode === AuditFrequencyModes.Edit ? this.formLabels.EditTitle : this.formLabels.AddTitle;
  }

  get headerSubtitle(): string {
    return this.mode === AuditFrequencyModes.Edit ? this.formLabels.EditSubtitle : this.formLabels.AddSubtitle;
  }

  get submitLabel(): string {
    return this.mode === AuditFrequencyModes.Edit ? this.labels.SaveChanges : this.formLabels.AddAuditFrequency;
  }

  statusLabel(status: AuditFrequencyStatus): string {
    return AUDIT_FREQUENCY_STATUS_LABELS[status];
  }

  get nameControl() { return this.entryForm.get('name')!; }
  get descControl() { return this.entryForm.get('description')!; }
  get statusControl() { return this.entryForm.get('statusActive')!; }
  get nameInvalid(): boolean { return this.nameControl.invalid && this.nameControl.touched; }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.mode === AuditFrequencyModes.Edit && this.editItem) {
      this.entryForm.patchValue({
        name: this.editItem.name,
        description: this.editItem.description,
        statusActive: this.editItem.status === AuditFrequencyStatuses.Active,
      });
      this.addedEntries = [];
    } else if (changes['mode']?.currentValue === 'add') {
      this.entryForm.reset({ statusActive: true });
      this.addedEntries = [];
    }
  }

  addEntry(): void {
    if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
    this.addedEntries.push({
      name: this.nameControl.value.trim(),
      description: (this.descControl.value ?? '').trim(),
      status: this.statusControl.value ? 'active' : 'inactive',
    });
    this.entryForm.reset({ statusActive: true });
  }

  removeEntry(index: number): void { this.addedEntries.splice(index, 1); }

  submit(): void {
    if (this.mode === AuditFrequencyModes.Edit) {
      if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
      this.submitted.emit([{
        name: this.nameControl.value.trim(),
        description: (this.descControl.value ?? '').trim(),
        status: this.statusControl.value ? 'active' : 'inactive',
      }]);
      this.reset();
    } else {
      if (this.addedEntries.length === 0) {
        if (this.entryForm.invalid) { this.entryForm.markAllAsTouched(); return; }
        this.submitted.emit([{
          name: this.nameControl.value.trim(),
          description: (this.descControl.value ?? '').trim(),
          status: this.statusControl.value ? 'active' : 'inactive',
        }]);
      } else {
        this.submitted.emit([...this.addedEntries]);
      }
      this.reset();
    }
  }

  cancel(): void { this.reset(); this.cancelled.emit(); }

  private reset(): void {
    this.entryForm.reset({ statusActive: true });
    this.addedEntries = [];
  }
}
