import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { DividerModule } from 'primeng/divider';

import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';

import {
  ExternalAuditDrawerModes,
  type ExternalAuditOpinion,
  type ExternalAuditReport,
  type ExternalAuditReportDrawerData,
  type ExternalAuditReportUploadResult,
  type ExternalAuditSelectOption,
  type ExternalAuditType,
  type ReportPeriod,
} from '../models/external-audit-report.model';
import {
  EXTERNAL_AUDIT_ACCEPTED_FILES,
  EXTERNAL_AUDIT_ERROR_MESSAGES,
  EXTERNAL_AUDIT_MAX_FILE_SIZE_MB,
  EXTERNAL_AUDIT_OPINION_OPTIONS,
  EXTERNAL_AUDIT_REPORT_TYPE_OPTIONS,
  EXTERNAL_AUDIT_TYPE_OPTIONS,
  externalAuditStartOfDay,
} from '../constants/external-audit.constants';
import {
  externalAuditCompanyOptions,
  externalAuditDivisionOptions,
} from '../shared/external-audit-reports.data';

// ── Date validators ─────────────────────────────────────────────────────────
// Cross-field checks read sibling controls through `control.parent`; the
// component re-runs them whenever a related date changes.

/** Date must not be later than today. */
const notInFutureValidator: ValidatorFn = (ctrl: AbstractControl): ValidationErrors | null => {
  const value = ctrl.value as Date | null;
  if (!value) return null;
  return externalAuditStartOfDay(value) > externalAuditStartOfDay(new Date()) ? { futureDate: true } : null;
};

/** Audit Period To must be on or after Audit Period From. */
const periodToAfterFromValidator: ValidatorFn = (ctrl: AbstractControl): ValidationErrors | null => {
  const to = ctrl.value as Date | null;
  const from = ctrl.parent?.get('auditPeriodFrom')?.value as Date | null;
  if (!to || !from) return null;
  return externalAuditStartOfDay(to) < externalAuditStartOfDay(from) ? { periodToBeforeFrom: true } : null;
};

/** Report can only be issued on or after the end of the audit period. */
const reportDateAfterPeriodValidator: ValidatorFn = (ctrl: AbstractControl): ValidationErrors | null => {
  const reportDate = ctrl.value as Date | null;
  const to = ctrl.parent?.get('auditPeriodTo')?.value as Date | null;
  if (!reportDate || !to) return null;
  return externalAuditStartOfDay(reportDate) < externalAuditStartOfDay(to) ? { reportBeforePeriodEnd: true } : null;
};

/**
 * Drawer opened from the External Audit Reports list to upload a report, or —
 * with `{ mode: 'edit', report }` as drawer data — to edit an existing one.
 * Closes with an ExternalAuditReportUploadResult on submit, or null when dismissed.
 */
@Component({
  selector: 'app-external-audit-report',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    DatePickerModule,
    DividerModule,
    DrawIconComponent,
  ],
  templateUrl: './external-audit-report.component.html',
  // Shares the Generate Report "Add Report" drawer's layout and form styles.
  styleUrls: [
    '../../audit-report/final-report/manage/final-report.component.scss',
    './external-audit-report.component.scss',
  ],
})
export class ExternalAuditReportComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly drawerRef = inject(DrawerRef) as DrawerRef<ExternalAuditReportUploadResult>;
  private readonly data = inject(DRAWER_DATA, { optional: true }) as ExternalAuditReportDrawerData | null;

  /** The report being edited; null when uploading a new one. */
  readonly editReport: ExternalAuditReport | null =
    this.data?.mode === ExternalAuditDrawerModes.Edit ? this.data.report ?? null : null;
  readonly isEdit = this.editReport != null;

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  form!: FormGroup;

  readonly companyOptions: ExternalAuditSelectOption<string>[] = externalAuditCompanyOptions();
  divisionOptions: ExternalAuditSelectOption<string>[] = [];
  readonly auditTypeOptions = EXTERNAL_AUDIT_TYPE_OPTIONS;
  readonly auditOpinionOptions = EXTERNAL_AUDIT_OPINION_OPTIONS;
  readonly reportTypeOptions = EXTERNAL_AUDIT_REPORT_TYPE_OPTIONS;

  readonly acceptedFiles = EXTERNAL_AUDIT_ACCEPTED_FILES;
  readonly maxFileSizeMb = EXTERNAL_AUDIT_MAX_FILE_SIZE_MB;
  readonly today = new Date();

  /** Latest selectable "From" date: the chosen "To" date, or today. */
  get periodFromMaxDate(): Date {
    return (this.form?.get('auditPeriodTo')?.value as Date | null) ?? this.today;
  }

  /** Earliest selectable "To" date: the chosen "From" date. */
  get periodToMinDate(): Date | null {
    return (this.form?.get('auditPeriodFrom')?.value as Date | null) ?? null;
  }

  /** Earliest selectable report date: the end of the audit period. */
  get reportDateMinDate(): Date | null {
    return (this.form?.get('auditPeriodTo')?.value as Date | null) ?? null;
  }

  isDragging = false;
  selectedFile: File | null = null;
  fileError: string | null = null;

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.form = this.fb.group({
      company:       [null, Validators.required],
      division:      [{ value: null, disabled: true }],
      title:         ['', [Validators.required, Validators.maxLength(200)]],
      auditFirm:     ['', [Validators.required, Validators.maxLength(200)]],
      leadAuditor:   ['', [Validators.required, Validators.maxLength(200)]],
      auditType:     [null, Validators.required],
      auditOpinion:  [null],
      auditScope:    ['', Validators.maxLength(500)],
      reportPeriod:    [null, Validators.required],
      auditPeriodFrom: [null, [Validators.required, notInFutureValidator]],
      auditPeriodTo:   [null, [Validators.required, notInFutureValidator, periodToAfterFromValidator]],
      reportDate:      [null, [Validators.required, notInFutureValidator, reportDateAfterPeriodValidator]],
      // When editing, the current file is kept unless a new one is chosen.
      file:          [null, this.isEdit ? [] : Validators.required],
      remarks:       ['', Validators.maxLength(1000)],
    });

    this.form.get('company')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe((companyId: string | null) => {
        this.divisionOptions = companyId ? externalAuditDivisionOptions(companyId) : [];
        const divisionCtrl = this.form.get('division')!;
        divisionCtrl.setValue(null, { emitEvent: false });
        if (companyId) divisionCtrl.enable({ emitEvent: false });
        else divisionCtrl.disable({ emitEvent: false });
      });

    // Re-run the cross-field date checks when the date they depend on changes.
    this.form.get('auditPeriodFrom')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => this.form.get('auditPeriodTo')!.updateValueAndValidity({ emitEvent: false }));

    this.form.get('auditPeriodTo')!.valueChanges.pipe(takeUntil(this.destroy$))
      .subscribe(() => this.form.get('reportDate')!.updateValueAndValidity({ emitEvent: false }));

    if (this.editReport) this.patchForEdit(this.editReport);
  }

  /** Fills the form with the report being edited. */
  private patchForEdit(r: ExternalAuditReport): void {
    // Company first: its valueChanges loads the division options and resets the division.
    this.form.get('company')!.setValue(r.companyId);
    this.form.patchValue({
      division: r.divisionId,
      title: r.title,
      auditFirm: r.auditFirm,
      leadAuditor: r.leadAuditor,
      auditType: r.auditType,
      auditOpinion: r.auditOpinion,
      auditScope: r.auditScope ?? '',
      reportPeriod: r.reportPeriod,
      auditPeriodFrom: r.auditPeriodFrom,
      auditPeriodTo: r.auditPeriodTo,
      reportDate: r.reportDate,
      remarks: r.remarks ?? '',
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── File handling ─────────────────────────────────────────────────────────
  triggerFileBrowse(): void {
    this.fileInputRef?.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setFile(input.files?.[0] ?? null);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    this.setFile(event.dataTransfer?.files?.[0] ?? null);
  }

  removeFile(): void {
    this.setFile(null);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private setFile(file: File | null): void {
    this.fileError = file ? this.validateFile(file) : null;
    const accepted = file && !this.fileError ? file : null;
    this.form.patchValue({ file: accepted });
    this.form.get('file')!.markAsTouched();
    this.selectedFile = accepted;
  }

  private validateFile(file: File): string | null {
    const ext = '.' + (file.name.split('.').pop() ?? '').toLowerCase();
    if (!this.acceptedFiles.split(',').includes(ext)) {
      return $localize`:@@audit.externalAudit.fileTypeInvalid:Only PDF, DOC, DOCX, XLS or XLSX files are allowed.`;
    }
    if (file.size > this.maxFileSizeMb * 1024 * 1024) {
      return $localize`:@@audit.externalAudit.fileTooLarge:File must be ${this.maxFileSizeMb}:max: MB or smaller.`;
    }
    return null;
  }

  // ── Validation helpers ────────────────────────────────────────────────────
  isFieldInvalid(controlName: string): boolean {
    const ctrl = this.form.get(controlName);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  getErrorMessage(controlName: string): string | null {
    if (!this.isFieldInvalid(controlName)) return null;
    const errors = this.form.get(controlName)!.errors;
    if (errors?.['required']) return EXTERNAL_AUDIT_ERROR_MESSAGES.Required;
    if (errors?.['maxlength']) return EXTERNAL_AUDIT_ERROR_MESSAGES.MaxLength(errors['maxlength'].requiredLength);
    if (errors?.['futureDate']) return EXTERNAL_AUDIT_ERROR_MESSAGES.FutureDate;
    if (errors?.['periodToBeforeFrom']) return EXTERNAL_AUDIT_ERROR_MESSAGES.PeriodToBeforeFrom;
    if (errors?.['reportBeforePeriodEnd']) return EXTERNAL_AUDIT_ERROR_MESSAGES.ReportBeforePeriodEnd;
    return EXTERNAL_AUDIT_ERROR_MESSAGES.Invalid;
  }

  // ── Submit / close ────────────────────────────────────────────────────────
  onClose(): void {
    this.drawerRef.close(null);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const v = this.form.getRawValue() as {
      company: string; division: string | null; title: string; auditFirm: string; leadAuditor: string;
      auditType: ExternalAuditType; auditOpinion: ExternalAuditOpinion | null; auditScope: string; reportPeriod: ReportPeriod; auditPeriodFrom: Date; auditPeriodTo: Date; reportDate: Date; file: File | null; remarks: string;
    };

    // In edit mode with no new file chosen, keep the report's current file.
    const fileName = v.file?.name ?? this.editReport?.fileName ?? '';
    const file = v.file ?? this.editReport?.file;

    // TODO: call the upload / update API here once available; the list applies the change on close.
    this.drawerRef.close({
      title: v.title.trim(),
      companyId: v.company,
      divisionId: v.division ?? null,
      auditFirm: v.auditFirm.trim(),
      leadAuditor: v.leadAuditor.trim(),
      auditType: v.auditType,
      auditOpinion: v.auditOpinion ?? null,
      auditScope: v.auditScope?.trim() || undefined,
      reportPeriod: v.reportPeriod,
      auditPeriodFrom: v.auditPeriodFrom,
      auditPeriodTo: v.auditPeriodTo,
      reportDate: v.reportDate,
      fileName,
      file,
      remarks: v.remarks?.trim() || undefined,
    });
  }
}
