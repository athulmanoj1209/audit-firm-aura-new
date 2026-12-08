import { Component, ElementRef, Injector, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { FileUploadModule, FileSelectEvent } from 'primeng/fileupload';

import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { ClosureReviewPanelComponent } from '@/app/shared/components/closure-review/com/closure-review-panel.component';
import { ClosureReviewState } from '@/app/shared/components/closure-review/state/closure-review-state';
import { focusFirstInvalid } from '@/app/shared/utils/focus-first-invalid';
import {
  ClosureReviewActions,
  type ClosureReviewAction,
  type ClosureReviewContext,
  type ClosureReviewOutcome,
} from '@/app/shared/components/closure-review/models/closure-review.model';
import { UserService } from '@/app/features/user/users/services/users.service';
import { RichAuditFinding } from '../../models/audit-finding.model';
import {
  FINDING_CURRENT_USER_OWNER,
  FINDING_FILE_SIZE_BASE,
  FINDING_FILE_SIZE_UNITS,
  FINDING_INITIALS_WORD_COUNT,
  FINDING_UPLOAD,
  FindingStatuses,
} from '../../constants/findings.constants';
import { FINDING_SEVERITY_LABELS, FINDING_STATUS_LABELS } from '../../constants/findings-labels.constants';
import { FINDING_EMPTY_VALUE, FINDING_FORM_PLACEHOLDERS } from '../../constants/findings-messages.constants';
import {
  CLOSABLE_FINDING_STATUSES,
  EVIDENCE_REQUIRED_CLOSURE_TYPES,
  FINDING_CLOSURE_ERRORS,
  FINDING_CLOSURE_ORG_LEVELS,
  FINDING_CLOSURE_PLACEHOLDERS,
  type FindingClosureOrgLevel,
  FINDING_CLOSURE_LIMITS,
  FINDING_CLOSURE_NOT_VERIFIED_NOTE,
  FINDING_CLOSURE_RESULT_TYPE,
  FINDING_CLOSURE_TYPE_OPTIONS,
  FINDING_VERIFICATION_METHOD_OPTIONS,
  FindingClosureTypes,
  findingClosureRiskCountLabel,
  findingClosureRisksBlockedNote,
  findingMatchCountLabel,
  type FindingClosureType,
} from '../../constants/finding-closure.constants';
import {
  closureRiskLevelLabel,
  closureRiskLevelSeverity,
  closureRiskStatusLabel,
  closureRiskStatusSeverity,
  closureRiskTypeLabel,
  risksLinkedToFinding,
} from '@/app/features/audits/audit-plan/risk/services/risk-closure-links.service';

// ── Contracts ────────────────────────────────────────────────────────────────

export interface FindingClosureDrawerData {
  /** Findings to choose from. Already-closed / rejected ones are filtered out. */
  findings: RichAuditFinding[];
  /** Pre-fills Company → Sub-scope and the finding (when opened from a row action). */
  selectedId?: string;
  /** Opens the drawer in review mode for a closure request on `selectedId`. */
  review?: ClosureReviewContext;
  /** The closure as submitted (review mode). */
  prefill?: FindingClosurePrefill;
}

/** Closure values the drawer is opened with in review mode. */
export interface FindingClosurePrefill {
  closureType:         FindingClosureType;
  remarks:             string;
  verificationMethod?: string;
  verifiedOn?:         Date;
  riskAcceptedById?:   string;
  riskReviewDate?:     Date;
  supersededById?:     string;
}

interface Option { label: string; value: string; }

/** Closure fields tracked for the review's "changed by reviewer" list. */
const REVIEW_TRACKED_FIELDS: Record<string, string> = {
  closureType:        $localize`:@@audit.findings.closure.closureType:Closure Type`,
  verificationMethod: $localize`:@@audit.findings.closure.verificationMethod:Verification Method`,
  verifiedOn:         $localize`:@@audit.findings.closure.verifiedOn:Verified On`,
  riskAcceptedBy:     $localize`:@@audit.findings.closure.acceptedBy:Risk Accepted By`,
  riskReviewDate:     $localize`:@@audit.findings.closure.reviewDate:Risk Accepted Date`,
  supersededById:     $localize`:@@audit.findings.closure.supersededBy:Superseded By`,
  remarks:            $localize`:@@audit.findings.closure.remarks:Closure Remarks`,
};

export interface FindingClosureResult {
  type:                typeof FINDING_CLOSURE_RESULT_TYPE;
  findingId:           string;
  closureType:         FindingClosureType;
  remarks:             string;
  evidence:            File[];
  closedAt:            Date;
  closedBy:            string;
  verificationMethod?: string;
  verifiedOn?:         Date;
  /** Id of the user who accepted the risk. */
  riskAcceptedById?:   string;
  /** Full name of the user who accepted the risk. */
  riskAcceptedBy?:     string;
  riskReviewDate?:     Date;
  supersededById?:     string;
  /** Present when the drawer was opened in review mode. */
  review?:             ClosureReviewOutcome;
}

// ── Component ────────────────────────────────────────────────────────────────

@Component({
  selector:    'app-finding-closure',
  standalone:  true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, SelectModule, DatePickerModule, InputTextModule, TextareaModule, TooltipModule, FileUploadModule, TagModule,
    DrawIconComponent, ClosureReviewPanelComponent,
  ],
  templateUrl: './finding-closure.component.html',
  styleUrl:    './finding-closure.component.scss',
})
export class FindingClosureComponent implements OnInit {
  private readonly drawerRef = inject(DrawerRef) as DrawerRef<FindingClosureResult>;
  private readonly fb        = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly host      = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector  = inject(Injector);
  readonly data = (inject(DRAWER_DATA, { optional: true }) ?? { findings: [] }) as FindingClosureDrawerData;

  // ── Review mode ─────────────────────────────────────────────────────────
  // Opened from the admin Closure Requests queue: the finding is fixed, the
  // closure details stay editable while pending, and the footer shows only
  // Approve / Reject. A reviewed request opens read-only.
  readonly reviewState = new ClosureReviewState(this.data.review);
  readonly isReview    = this.reviewState.isReview;
  readonly readOnly    = this.reviewState.readOnly;
  readonly ReviewActions = ClosureReviewActions;

  // ── Template constants ──────────────────────────────────────────────────
  readonly closureTypeOptions  = FINDING_CLOSURE_TYPE_OPTIONS;
  readonly verificationOptions = FINDING_VERIFICATION_METHOD_OPTIONS;
  readonly ClosureTypes        = FindingClosureTypes;
  readonly limits              = FINDING_CLOSURE_LIMITS;
  readonly errors              = FINDING_CLOSURE_ERRORS;
  readonly upload              = FINDING_UPLOAD;
  readonly notVerifiedNote     = FINDING_CLOSURE_NOT_VERIFIED_NOTE;
  readonly emptyValue          = FINDING_EMPTY_VALUE;
  readonly currentUser         = FINDING_CURRENT_USER_OWNER;

  readonly today = new Date();
  readonly maxReviewDate = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() + FINDING_CLOSURE_LIMITS.RiskReviewMaxMonths);
    return d;
  })();

  readonly matchCountLabel     = findingMatchCountLabel;
  readonly orgPlaceholders     = FINDING_FORM_PLACEHOLDERS;
  readonly closurePlaceholders = FINDING_CLOSURE_PLACEHOLDERS;
  readonly riskCountLabel      = findingClosureRiskCountLabel;
  readonly riskStatusLabel     = closureRiskStatusLabel;
  readonly riskStatusSeverity  = closureRiskStatusSeverity;
  readonly riskLevelLabel      = closureRiskLevelLabel;
  readonly riskLevelSeverity   = closureRiskLevelSeverity;
  readonly riskTypeLabel       = closureRiskTypeLabel;

  /** All (non-deleted) users, sorted by name — options for "Risk Accepted By". */
  readonly userOptions = toSignal(
    this.userService.getAll().pipe(map(users => [...users].sort((a, b) => a.fullName.localeCompare(b.fullName)))),
    { initialValue: [] },
  );

  /** Findings that can still be closed (plus, in review mode, the finding under review). */
  readonly closableFindings: RichAuditFinding[] =
    (this.data.findings ?? []).filter(f =>
      CLOSABLE_FINDING_STATUSES.includes(f.status) || (this.isReview && f.id === this.data.selectedId));

  readonly form = this.fb.group({
    // Locate the finding: Company → Division → Sub-Division → Scope → Sub-scope → Finding.
    company:            [null as string | null, Validators.required],
    division:           [{ value: null as string | null, disabled: true }, Validators.required],
    subDivision:        [{ value: null as string | null, disabled: true }, Validators.required],
    scope:              [{ value: null as string | null, disabled: true }, Validators.required],
    subscope:           [{ value: null as string | null, disabled: true }],
    findingId:          [{ value: null as string | null, disabled: true }, Validators.required],
    // Closure details.
    closureType:        [FindingClosureTypes.Remediated as FindingClosureType, Validators.required],
    verificationMethod: [null as string | null],
    verifiedOn:         [null as Date | null],
    riskAcceptedBy:     [null as string | null],
    riskReviewDate:     [null as Date | null],
    supersededById:     [null as string | null],
    remarks:            ['', [Validators.required, Validators.maxLength(FINDING_CLOSURE_LIMITS.RemarksMax)]],
  });

  /** Whole form value (including disabled controls), re-read on every change. */
  readonly value = toSignal(
    this.form.valueChanges.pipe(startWith(null), map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  private readonly findingId   = computed(() => this.value().findingId);
  private readonly closureType = computed(() => this.value().closureType);
  private readonly remarks     = computed(() => this.value().remarks);

  // ── Org cascade ─────────────────────────────────────────────────────────
  // Options at each level are the distinct values found on closable findings
  // that match every level picked above it, so every choice leads to at
  // least one finding. A level with no values (e.g. a division without
  // sub-divisions) is skipped.

  /** True when finding `f` matches every picked level before index `upto`. */
  private matchesLevels(f: RichAuditFinding, upto: number): boolean {
    const v = this.value();
    return FINDING_CLOSURE_ORG_LEVELS.slice(0, upto).every(level => !v[level] || f[level] === v[level]);
  }

  private levelOptions(level: FindingClosureOrgLevel): Option[] {
    const i = FINDING_CLOSURE_ORG_LEVELS.indexOf(level);
    const names = new Set<string>();
    for (const f of this.closableFindings) {
      const name = f[level];
      if (name && this.matchesLevels(f, i)) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b)).map(n => ({ label: n, value: n }));
  }

  readonly companyOptions     = computed(() => this.levelOptions('company'));
  readonly divisionOptions    = computed(() => this.levelOptions('division'));
  readonly subDivisionOptions = computed(() => this.levelOptions('subDivision'));
  readonly scopeOptions       = computed(() => this.levelOptions('scope'));
  readonly subscopeOptions    = computed(() => this.levelOptions('subscope'));

  /** A level counts as done when it has a value, or has nothing to pick. */
  private readonly divisionDone    = computed(() => !!this.value().division);
  private readonly subDivisionDone = computed(() => this.divisionDone() && (!!this.value().subDivision || this.subDivisionOptions().length === 0));
  private readonly scopeDone       = computed(() => this.subDivisionDone() && (!!this.value().scope || this.scopeOptions().length === 0));

  /** Findings under the picked Company → Sub-scope; the Finding dropdown's options. */
  readonly matchingFindings = computed(() =>
    this.scopeDone() ? this.closableFindings.filter(f => this.matchesLevels(f, FINDING_CLOSURE_ORG_LEVELS.length)) : [],
  );

  /** Enables each dropdown once its parent is picked; empty levels stay disabled (and so aren't validated). */
  private readonly enableEffect = effect(() => {
    const v = this.value();
    const c = this.form.controls;
    const toggle = (ctrl: AbstractControl, on: boolean) => {
      if (on && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!on && ctrl.enabled) ctrl.disable({ emitEvent: false });
    };
    // Review mode: the finding under review can't be changed.
    if (this.isReview) {
      for (const level of [...FINDING_CLOSURE_ORG_LEVELS, 'findingId'] as const) toggle(c[level], false);
      return;
    }
    toggle(c.division,    !!v.company);
    toggle(c.subDivision, this.divisionDone() && this.subDivisionOptions().length > 0);
    toggle(c.scope,       this.subDivisionDone() && this.scopeOptions().length > 0);
    toggle(c.subscope,    this.scopeDone() && this.subscopeOptions().length > 0);
    toggle(c.findingId,   this.scopeDone());
  });

  readonly selectedFinding = computed(() => this.closableFindings.find(f => f.id === this.findingId()) ?? null);

  /** Risk Register risks linked to the selected finding, open first. */
  readonly linkedRisks = computed(() => {
    const f = this.selectedFinding();
    return f ? risksLinkedToFinding(f.id) : [];
  });

  /** Linked risks that are still open (not closed / deactivated). */
  readonly openRiskCount = computed(() => this.linkedRisks().filter(r => r.isOpen).length);

  /** Reason the selected finding cannot be closed (open linked risks), or null when it can. */
  readonly closeBlockedNote = computed(() => {
    const risks = this.openRiskCount();
    return risks ? findingClosureRisksBlockedNote(risks) : null;
  });

  /** Placeholder for the Sub-Division / Scope / Sub-scope / Finding dropdowns, by state. */
  readonly subDivisionPlaceholder = computed(() =>
    !this.divisionDone() ? this.orgPlaceholders.DivisionFirst
      : this.subDivisionOptions().length ? this.orgPlaceholders.Subdivision : this.orgPlaceholders.NoSubdivisions);
  readonly scopePlaceholder = computed(() =>
    !this.subDivisionDone() ? this.orgPlaceholders.SubdivisionFirst : this.orgPlaceholders.Scope);
  readonly subscopePlaceholder = computed(() =>
    !this.scopeDone() ? this.orgPlaceholders.ScopeFirst
      : this.subscopeOptions().length ? this.closurePlaceholders.AllSubscopes : this.orgPlaceholders.NoSubscopes);
  readonly findingPlaceholder = computed(() =>
    this.scopeDone() ? this.closurePlaceholders.Finding : this.closurePlaceholders.ScopeFirst);

  /** Other findings this one can be merged into (Superseded). */
  /**
   * Findings in the same Company → Division → Sub-Division as the selected
   * path (any scope), excluding the finding being closed.
   */
  readonly supersedeOptions = computed(() => {
    const upToSubDivision = FINDING_CLOSURE_ORG_LEVELS.indexOf('subDivision') + 1;
    return this.closableFindings.filter(f => f.id !== this.findingId() && this.matchesLevels(f, upToSubDivision));
  });

  readonly isRemediated   = computed(() => this.closureType() === FindingClosureTypes.Remediated);
  readonly isRiskAccepted = computed(() => this.closureType() === FindingClosureTypes.RiskAccepted);
  readonly isSuperseded   = computed(() => this.closureType() === FindingClosureTypes.Superseded);
  readonly evidenceRequired = computed(() => EVIDENCE_REQUIRED_CLOSURE_TYPES.includes(this.closureType() as FindingClosureType));
  readonly isNotVerified  = computed(() => {
    const f = this.selectedFinding();
    return !!f && f.status !== FindingStatuses.Verified;
  });
  readonly remarksLength = computed(() => this.remarks()?.length ?? 0);

  readonly evidence = signal<File[]>([]);
  submitted = false;

  ngOnInit(): void {
    this.syncConditionalValidators(this.form.controls.closureType.value as FindingClosureType);
    this.form.controls.closureType.valueChanges.subscribe(v => this.syncConditionalValidators(v as FindingClosureType));

    // Changing a level clears every level below it, and the finding.
    const cascade = [...FINDING_CLOSURE_ORG_LEVELS, 'findingId'] as const;
    cascade.slice(0, -1).forEach((level, i) => {
      this.form.controls[level].valueChanges.subscribe(() => {
        for (const below of cascade.slice(i + 1)) this.form.controls[below].setValue(null, { emitEvent: false });
      });
    });

    // Row action: pre-fill the whole path. Keys are patched in this order so
    // each level's reset fires before its own value is set.
    const pre = this.closableFindings.find(f => f.id === this.data.selectedId);
    if (pre) {
      this.form.patchValue({
        company:     pre.company ?? null,
        division:    pre.division ?? null,
        subDivision: pre.subDivision || null,
        scope:       pre.scope ?? null,
        subscope:    pre.subscope ?? null,
        findingId:   pre.id,
      });
    }

    if (this.isReview) this.prefillForReview();
  }

  /** Fills the closure details as submitted, records them for change tracking, and locks a reviewed request. */
  private prefillForReview(): void {
    const p = this.data.prefill;
    if (p) {
      // Closure type first: it resets the fields it doesn't use.
      this.form.controls.closureType.setValue(p.closureType);
      this.form.patchValue({
        verificationMethod: p.verificationMethod ?? null,
        verifiedOn:         p.verifiedOn ?? null,
        riskAcceptedBy:     p.riskAcceptedById ?? null,
        riskReviewDate:     p.riskReviewDate ?? null,
        supersededById:     p.supersededById ?? null,
        remarks:            p.remarks,
      });
    }
    this.reviewState.captureInitial(this.closureValues());
    // emitEvent: false, or each control's valueChanges would fire the
    // Company → … → Finding cascade above and clear the finding.
    if (this.readOnly) this.form.disable({ emitEvent: false });
  }

  /** The closure fields tracked for review changes. */
  private closureValues(): Record<string, unknown> {
    const v = this.form.getRawValue() as Record<string, unknown>;
    return Object.fromEntries(Object.keys(REVIEW_TRACKED_FIELDS).map(k => [k, v[k]]));
  }

  /** Required fields change with the closure type. */
  private syncConditionalValidators(type: FindingClosureType): void {
    const c = this.form.controls;
    const set = (ctrl: AbstractControl, required: boolean, extra: ValidatorFn[] = []) => {
      ctrl.setValidators(required ? [Validators.required, ...extra] : null);
      if (!required) ctrl.reset(null, { emitEvent: false });
      ctrl.updateValueAndValidity({ emitEvent: false });
    };
    set(c.verificationMethod, type === FindingClosureTypes.Remediated);
    set(c.verifiedOn,         type === FindingClosureTypes.Remediated);
    set(c.riskAcceptedBy,     type === FindingClosureTypes.RiskAccepted);
    set(c.riskReviewDate,     type === FindingClosureTypes.RiskAccepted);
    set(c.supersededById,     type === FindingClosureTypes.Superseded);
  }

  // ── Selection helpers ───────────────────────────────────────────────────
  isClosureType(v: FindingClosureType): boolean { return this.closureType() === v; }

  setClosureType(v: FindingClosureType): void {
    this.form.controls.closureType.setValue(v);
    this.form.controls.closureType.markAsTouched();
  }

  isInvalid(name: string): boolean {
    const ctrl = this.form.get(name);
    return !!ctrl && ctrl.invalid && (this.submitted || ctrl.touched);
  }

  get evidenceInvalid(): boolean {
    const count = this.evidence().length + this.reviewState.storedEvidence().length;
    return this.submitted && this.evidenceRequired() && count === 0;
  }

  // ── Evidence ────────────────────────────────────────────────────────────
  onFilesSelected(event: FileSelectEvent): void {
    const incoming = Array.from(event.files as FileList | File[]);
    const existing = new Set(this.evidence().map(f => `${f.name}_${f.size}`));
    this.evidence.update(list => [...list, ...incoming.filter(f => !existing.has(`${f.name}_${f.size}`))]);
  }

  removeFile(index: number): void {
    this.evidence.update(list => list.filter((_, i) => i !== index));
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return `0 ${FINDING_FILE_SIZE_UNITS[0]}`;
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(FINDING_FILE_SIZE_BASE)), FINDING_FILE_SIZE_UNITS.length - 1);
    return `${(bytes / Math.pow(FINDING_FILE_SIZE_BASE, i)).toFixed(i ? 1 : 0)} ${FINDING_FILE_SIZE_UNITS[i]}`;
  }

  // ── Display helpers ─────────────────────────────────────────────────────
  severityLabel(f: RichAuditFinding): string { return FINDING_SEVERITY_LABELS[f.severity] ?? f.severity; }
  statusLabel(f: RichAuditFinding): string   { return FINDING_STATUS_LABELS[f.status] ?? f.status; }

  initials(name?: string): string {
    return (name ?? '').split(' ').slice(0, FINDING_INITIALS_WORD_COUNT).map(w => w[0] ?? '').join('').toUpperCase();
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.closeBlockedNote()) return;
    if (this.form.invalid || this.evidenceInvalid) return this.focusFirstError();
    this.drawerRef.close(this.buildResult());
  }

  /** Scrolls to and focuses the first field with a validation error. */
  private focusFirstError(): void {
    focusFirstInvalid(this.host.nativeElement, this.injector);
  }

  /**
   * Review mode. Approving needs a valid closure (the reviewer's edits are
   * saved); rejecting only needs comments (edits are discarded).
   */
  onReview(action: ClosureReviewAction): void {
    this.submitted = true;
    const commentsValid = this.reviewState.validateComments(action);
    if (action === ClosureReviewActions.Approve) {
      this.form.markAllAsTouched();
      if (this.closeBlockedNote()) return;
      if (this.form.invalid || this.evidenceInvalid || !commentsValid) return this.focusFirstError();
    } else if (!commentsValid) {
      return this.focusFirstError();
    }
    this.drawerRef.close({
      ...this.buildResult(),
      review: this.reviewState.outcome(action, this.currentUser.fullName, this.closureValues(), REVIEW_TRACKED_FIELDS, this.evidence()),
    });
  }

  private buildResult(): FindingClosureResult {
    const v = this.form.getRawValue();
    const acceptedBy = this.userOptions().find(u => u.id === v.riskAcceptedBy);
    return {
      type:               FINDING_CLOSURE_RESULT_TYPE,
      findingId:          v.findingId!,
      closureType:        v.closureType!,
      remarks:            v.remarks!.trim(),
      evidence:           this.evidence(),
      closedAt:           new Date(),
      closedBy:           this.currentUser.fullName,
      verificationMethod: v.verificationMethod ?? undefined,
      verifiedOn:         v.verifiedOn ?? undefined,
      riskAcceptedById:   acceptedBy?.id,
      riskAcceptedBy:     acceptedBy?.fullName,
      riskReviewDate:     v.riskReviewDate ?? undefined,
      supersededById:     v.supersededById ?? undefined,
    };
  }

  onCancel(): void { this.drawerRef.close(null); }
}
