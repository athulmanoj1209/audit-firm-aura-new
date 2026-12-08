import { Component, ElementRef, Injector, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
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
import { RichAuditFinding } from '../../../audit-execution/findings/models/audit-finding.model';
import { AuditFollowupPlan } from '../../../audit-execution/findings/services/audit-finding.service';
import {
  FINDING_CURRENT_USER_OWNER,
  FINDING_FILE_SIZE_BASE,
  FINDING_FILE_SIZE_UNITS,
  FINDING_INITIALS_WORD_COUNT,
  FINDING_UPLOAD,
  type FindingSeverity,
  type PlanStatus,
} from '../../../audit-execution/findings/constants/findings.constants';
import { FINDING_SEVERITY_LABELS, FINDING_STATUS_LABELS } from '../../../audit-execution/findings/constants/findings-labels.constants';
import { FINDING_EMPTY_VALUE, FINDING_FORM_PLACEHOLDERS } from '../../../audit-execution/findings/constants/findings-messages.constants';
import {
  CLOSABLE_PLAN_STATUSES,
  DELIVERED_CLOSURE_OUTCOMES,
  FOLLOWUP_CANCELLATION_REASON_OPTIONS,
  FOLLOWUP_CLOSURE_ERRORS,
  FOLLOWUP_CLOSURE_LIMITS,
  FOLLOWUP_CLOSURE_ORG_LEVELS,
  FOLLOWUP_CLOSURE_OUTCOME_OPTIONS,
  FOLLOWUP_CLOSURE_PLACEHOLDERS,
  FOLLOWUP_CLOSURE_RESULT_STATUS,
  FOLLOWUP_CLOSURE_RESULT_TYPE,
  FOLLOWUP_CLOSURE_REVIEW_FIELD_LABELS,
  FOLLOWUP_EFFECTIVENESS_OPTIONS,
  FollowupClosureOutcomes,
  OPEN_PLAN_STATUSES,
  PLAN_STATUS_LABELS,
  RESOLVED_FINDING_STATUSES,
  followupFindingOpenNote,
  followupMatchCountLabel,
  followupOverdueLabel,
  type FollowupClosureOrgLevel,
  type FollowupClosureOutcome,
  type FollowupEffectivenessRating,
} from '../../constants/follow-up-closure.constants';

// ── Contracts ────────────────────────────────────────────────────────────────

export interface FollowupClosureDrawerData {
  /** All follow-ups. Only In Progress / On Hold ones linked to a finding can be closed. */
  plans: AuditFollowupPlan[];
  /** Findings that supply the Company → Division → Sub-Division path for each follow-up. */
  findings: RichAuditFinding[];
  /** Pre-fills the whole path and the follow-up (when opened from a row action). */
  selectedPlanId?: string;
  /** Opens the drawer in review mode for a closure request on `selectedPlanId`. */
  review?: ClosureReviewContext;
  /** The closure as submitted (review mode). */
  prefill?: FollowupClosurePrefill;
}

/** Closure values the drawer is opened with in review mode. */
export interface FollowupClosurePrefill {
  outcome:             FollowupClosureOutcome;
  remarks:             string;
  actualEndDate?:      Date;
  effectiveness?:      FollowupEffectivenessRating;
  carriedForwardToId?: string;
  supersededById?:     string;
  cancellationReason?: string;
}

interface Option { label: string; value: string; }

export interface FollowupClosureResult {
  type:                typeof FOLLOWUP_CLOSURE_RESULT_TYPE;
  planId:              string;
  findingId:           string;
  outcome:             FollowupClosureOutcome;
  /** Status the follow-up moves to. */
  newStatus:           PlanStatus;
  remarks:             string;
  evidence:            File[];
  closedAt:            Date;
  closedBy:            string;
  actualEndDate?:      Date;
  effectiveness?:      FollowupEffectivenessRating;
  carriedForwardToId?: string;
  supersededById?:     string;
  cancellationReason?: string;
  /** Present when the drawer was opened in review mode. */
  review?:             ClosureReviewOutcome;
}

const MS_PER_DAY = 86_400_000;

// ── Component ────────────────────────────────────────────────────────────────

@Component({
  selector:    'app-follow-up-closure',
  standalone:  true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, SelectModule, DatePickerModule, TextareaModule, TooltipModule, FileUploadModule,
    DrawIconComponent, ClosureReviewPanelComponent,
  ],
  templateUrl: './follow-up-closure.component.html',
  // Shares the Finding closure drawer's shell, form controls and closure cards.
  styleUrls: [
    '../../../audit-execution/findings/com/finding-closure/finding-closure.component.scss',
    './follow-up-closure.component.scss',
  ],
})
export class FollowupClosureComponent implements OnInit {
  private readonly drawerRef = inject(DrawerRef) as DrawerRef<FollowupClosureResult>;
  private readonly fb        = inject(FormBuilder);
  private readonly host      = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector  = inject(Injector);
  readonly data = (inject(DRAWER_DATA, { optional: true }) ?? { plans: [], findings: [] }) as FollowupClosureDrawerData;

  // ── Review mode ─────────────────────────────────────────────────────────
  // Opened from the admin Closure Requests queue: the follow-up is fixed, the
  // closure details stay editable while pending, and the footer shows only
  // Approve / Reject. A reviewed request opens read-only.
  readonly reviewState   = new ClosureReviewState(this.data.review);
  readonly isReview      = this.reviewState.isReview;
  readonly readOnly      = this.reviewState.readOnly;
  readonly ReviewActions = ClosureReviewActions;

  // ── Template constants ──────────────────────────────────────────────────
  readonly outcomeOptions       = FOLLOWUP_CLOSURE_OUTCOME_OPTIONS;
  readonly effectivenessOptions = FOLLOWUP_EFFECTIVENESS_OPTIONS;
  readonly reasonOptions        = FOLLOWUP_CANCELLATION_REASON_OPTIONS;
  readonly limits               = FOLLOWUP_CLOSURE_LIMITS;
  readonly errors               = FOLLOWUP_CLOSURE_ERRORS;
  readonly placeholders         = FOLLOWUP_CLOSURE_PLACEHOLDERS;
  readonly orgPlaceholders      = FINDING_FORM_PLACEHOLDERS;
  readonly upload               = FINDING_UPLOAD;
  readonly emptyValue           = FINDING_EMPTY_VALUE;
  readonly currentUser          = FINDING_CURRENT_USER_OWNER;
  readonly matchCountLabel      = followupMatchCountLabel;
  readonly overdueLabel         = followupOverdueLabel;

  readonly today = new Date();

  private readonly findingsById = new Map((this.data.findings ?? []).map(f => [f.id, f]));

  /**
   * Follow-ups that can be closed: right status and linked to a known finding
   * (in review mode the follow-up under review is always included).
   */
  readonly closablePlans: AuditFollowupPlan[] = (this.data.plans ?? []).filter(p =>
    (CLOSABLE_PLAN_STATUSES.includes(p.status) || (this.isReview && p.id === this.data.selectedPlanId))
    && !!p.findingId && this.findingsById.has(p.findingId));

  /** Findings with at least one closable follow-up; they drive the org cascade. */
  private readonly candidateFindings: RichAuditFinding[] = [...new Set(this.closablePlans.map(p => p.findingId!))]
    .map(id => this.findingsById.get(id)!);

  readonly form = this.fb.group({
    // Locate: Company → Division → Sub-Division → Finding → Follow-up.
    company:            [null as string | null, Validators.required],
    division:           [{ value: null as string | null, disabled: true }, Validators.required],
    subDivision:        [{ value: null as string | null, disabled: true }, Validators.required],
    findingId:          [{ value: null as string | null, disabled: true }, Validators.required],
    planId:             [{ value: null as string | null, disabled: true }, Validators.required],
    // Closure details.
    outcome:            [FollowupClosureOutcomes.Remediated as FollowupClosureOutcome, Validators.required],
    actualEndDate:      [null as Date | null],
    effectiveness:      [null as FollowupEffectivenessRating | null],
    carriedForwardToId: [null as string | null],
    supersededById:     [null as string | null],
    cancellationReason: [null as string | null],
    remarks:            ['', [Validators.required, Validators.maxLength(FOLLOWUP_CLOSURE_LIMITS.RemarksMax)]],
  });

  /** Whole form value (including disabled controls), re-read on every change. */
  readonly value = toSignal(
    this.form.valueChanges.pipe(startWith(null), map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  private readonly outcome = computed(() => this.value().outcome);

  // ── Org cascade ─────────────────────────────────────────────────────────
  // Each level lists the distinct values on candidate findings that match
  // every level above it, so every choice leads to a closable follow-up.
  // A level with no values (a division without sub-divisions) is skipped.

  private matchesLevels(f: RichAuditFinding, upto: number): boolean {
    const v = this.value();
    return FOLLOWUP_CLOSURE_ORG_LEVELS.slice(0, upto).every(level => !v[level] || f[level] === v[level]);
  }

  private levelOptions(level: FollowupClosureOrgLevel): Option[] {
    const i = FOLLOWUP_CLOSURE_ORG_LEVELS.indexOf(level);
    const names = new Set<string>();
    for (const f of this.candidateFindings) {
      const name = f[level];
      if (name && this.matchesLevels(f, i)) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b)).map(n => ({ label: n, value: n }));
  }

  readonly companyOptions     = computed(() => this.levelOptions('company'));
  readonly divisionOptions    = computed(() => this.levelOptions('division'));
  readonly subDivisionOptions = computed(() => this.levelOptions('subDivision'));

  private readonly divisionDone    = computed(() => !!this.value().division);
  private readonly subDivisionDone = computed(() =>
    this.divisionDone() && (!!this.value().subDivision || this.subDivisionOptions().length === 0));

  /** Finding dropdown options. */
  readonly matchingFindings = computed(() =>
    this.subDivisionDone()
      ? this.candidateFindings.filter(f => this.matchesLevels(f, FOLLOWUP_CLOSURE_ORG_LEVELS.length))
      : []);

  readonly selectedFinding = computed(() => this.findingsById.get(this.value().findingId ?? '') ?? null);

  /** Follow-up dropdown options: closable follow-ups on the picked finding. */
  readonly matchingPlans = computed(() => {
    const id = this.value().findingId;
    return id ? this.closablePlans.filter(p => p.findingId === id) : [];
  });

  readonly selectedPlan = computed(() => this.closablePlans.find(p => p.id === this.value().planId) ?? null);

  /** Enables each dropdown once its parent is picked; empty levels stay disabled (and so aren't validated). */
  private readonly enableEffect = effect(() => {
    const v = this.value();
    const c = this.form.controls;
    const toggle = (ctrl: AbstractControl, on: boolean) => {
      if (on && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!on && ctrl.enabled) ctrl.disable({ emitEvent: false });
    };
    // Review mode: the follow-up under review can't be changed.
    if (this.isReview) {
      for (const level of [...FOLLOWUP_CLOSURE_ORG_LEVELS, 'findingId', 'planId'] as const) toggle(c[level], false);
      return;
    }
    toggle(c.division,    !!v.company);
    toggle(c.subDivision, this.divisionDone() && this.subDivisionOptions().length > 0);
    toggle(c.findingId,   this.subDivisionDone());
    toggle(c.planId,      !!v.findingId);
  });

  readonly subDivisionPlaceholder = computed(() =>
    !this.divisionDone() ? this.orgPlaceholders.DivisionFirst
      : this.subDivisionOptions().length ? this.orgPlaceholders.Subdivision : this.orgPlaceholders.NoSubdivisions);
  readonly findingPlaceholder = computed(() =>
    this.subDivisionDone() ? this.placeholders.Finding : this.placeholders.SubDivisionFirst);
  readonly planPlaceholder = computed(() =>
    this.value().findingId ? this.placeholders.Followup : this.placeholders.FindingFirst);

  /**
   * Open follow-ups that can take over actions or replace this one: any
   * Draft / In Progress / On Hold follow-up except the one being closed,
   * those on the same finding listed first.
   */
  readonly otherOpenPlans = computed(() => {
    const current = this.selectedPlan();
    if (!current) return [];
    const open = (this.data.plans ?? []).filter(p => p.id !== current.id && OPEN_PLAN_STATUSES.includes(p.status));
    const sameFinding = (p: AuditFollowupPlan) => (p.findingId === current.findingId ? 0 : 1);
    return [...open].sort((a, b) => sameFinding(a) - sameFinding(b) || a.id.localeCompare(b.id));
  });

  /** Days the follow-up ran past its planned end (0 when on time). */
  readonly daysLate = computed(() => {
    const p = this.selectedPlan();
    if (!p) return 0;
    const end = this.value().actualEndDate ?? this.today;
    return Math.max(0, Math.floor((end.getTime() - p.endDate.getTime()) / MS_PER_DAY));
  });

  /** Note shown when the linked finding is not yet verified or closed. */
  readonly findingOpenNote = computed(() => {
    const f = this.selectedFinding();
    if (!this.selectedPlan() || !f || RESOLVED_FINDING_STATUSES.includes(f.status)) return null;
    return followupFindingOpenNote(f.id, this.findingStatusLabel(f));
  });

  readonly isDelivered   = computed(() => DELIVERED_CLOSURE_OUTCOMES.includes(this.outcome() as FollowupClosureOutcome));
  readonly isExceptions  = computed(() => this.outcome() === FollowupClosureOutcomes.Exceptions);
  readonly isSuperseded  = computed(() => this.outcome() === FollowupClosureOutcomes.Superseded);
  readonly isCancelled   = computed(() => this.outcome() === FollowupClosureOutcomes.Cancelled);
  readonly remarksLength = computed(() => this.value().remarks?.length ?? 0);

  readonly evidence = signal<File[]>([]);
  submitted = false;

  ngOnInit(): void {
    this.syncConditionalValidators(this.form.controls.outcome.value as FollowupClosureOutcome);
    this.form.controls.outcome.valueChanges.subscribe(v => this.syncConditionalValidators(v as FollowupClosureOutcome));

    // Changing a level clears every level below it.
    const cascade = [...FOLLOWUP_CLOSURE_ORG_LEVELS, 'findingId', 'planId'] as const;
    cascade.slice(0, -1).forEach((level, i) => {
      this.form.controls[level].valueChanges.subscribe(() => {
        for (const below of cascade.slice(i + 1)) this.form.controls[below].setValue(null, { emitEvent: false });
      });
    });

    // A finding with a single closable follow-up selects it straight away.
    this.form.controls.findingId.valueChanges.subscribe(id => {
      const plans = this.closablePlans.filter(p => p.findingId === id);
      if (plans.length === 1) this.form.controls.planId.setValue(plans[0].id);
    });

    // Picking another follow-up clears the fields that pointed at the old one.
    this.form.controls.planId.valueChanges.subscribe(() => {
      this.form.patchValue({ carriedForwardToId: null, supersededById: null }, { emitEvent: false });
    });

    // Row action: pre-fill the whole path. Keys are patched in this order so
    // each level's reset fires before its own value is set.
    const pre = this.closablePlans.find(p => p.id === this.data.selectedPlanId);
    const preFinding = pre && this.findingsById.get(pre.findingId!);
    if (pre && preFinding) {
      this.form.patchValue({
        company:     preFinding.company ?? null,
        division:    preFinding.division ?? null,
        subDivision: preFinding.subDivision || null,
        findingId:   preFinding.id,
        planId:      pre.id,
      });
    }

    if (this.isReview) this.prefillForReview();
  }

  /** Fills the closure details as submitted, records them for change tracking, and locks a reviewed request. */
  private prefillForReview(): void {
    const p = this.data.prefill;
    if (p) {
      // Outcome first: it resets the fields it doesn't use.
      this.form.controls.outcome.setValue(p.outcome);
      this.form.patchValue({
        actualEndDate:      p.actualEndDate ?? null,
        effectiveness:      p.effectiveness ?? null,
        carriedForwardToId: p.carriedForwardToId ?? null,
        supersededById:     p.supersededById ?? null,
        cancellationReason: p.cancellationReason ?? null,
        remarks:            p.remarks,
      });
    }
    this.reviewState.captureInitial(this.closureValues());
    // emitEvent: false, or each control's valueChanges would fire the
    // Company → … → Follow-up cascade above and clear the follow-up.
    if (this.readOnly) this.form.disable({ emitEvent: false });
  }

  /** The closure fields tracked for review changes. */
  private closureValues(): Record<string, unknown> {
    const v = this.form.getRawValue() as Record<string, unknown>;
    return Object.fromEntries(Object.keys(FOLLOWUP_CLOSURE_REVIEW_FIELD_LABELS).map(k => [k, v[k]]));
  }

  /** Required fields change with the outcome. */
  private syncConditionalValidators(outcome: FollowupClosureOutcome): void {
    const c = this.form.controls;
    const set = (ctrl: AbstractControl, required: boolean) => {
      ctrl.setValidators(required ? Validators.required : null);
      if (!required) ctrl.reset(null, { emitEvent: false });
      ctrl.updateValueAndValidity({ emitEvent: false });
    };
    const delivered = DELIVERED_CLOSURE_OUTCOMES.includes(outcome);
    set(c.actualEndDate,      delivered);
    set(c.effectiveness,      delivered);
    set(c.carriedForwardToId, outcome === FollowupClosureOutcomes.Exceptions);
    set(c.supersededById,     outcome === FollowupClosureOutcomes.Superseded);
    set(c.cancellationReason, outcome === FollowupClosureOutcomes.Cancelled);
  }

  // ── Selection helpers ───────────────────────────────────────────────────
  isOutcome(v: FollowupClosureOutcome): boolean { return this.outcome() === v; }

  setOutcome(v: FollowupClosureOutcome): void {
    this.form.controls.outcome.setValue(v);
    this.form.controls.outcome.markAsTouched();
  }

  isEffectiveness(v: FollowupEffectivenessRating): boolean { return this.value().effectiveness === v; }

  setEffectiveness(v: FollowupEffectivenessRating): void {
    this.form.controls.effectiveness.setValue(v);
    this.form.controls.effectiveness.markAsTouched();
  }

  isInvalid(name: string): boolean {
    const ctrl = this.form.get(name);
    return !!ctrl && ctrl.invalid && (this.submitted || ctrl.touched);
  }

  get evidenceInvalid(): boolean {
    const count = this.evidence().length + this.reviewState.storedEvidence().length;
    return this.submitted && this.isDelivered() && count === 0;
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
  severityLabel(s: FindingSeverity): string { return FINDING_SEVERITY_LABELS[s] ?? s; }
  findingStatusLabel(f: RichAuditFinding): string { return FINDING_STATUS_LABELS[f.status] ?? f.status; }

  planStatusLabel(s: PlanStatus): string {
    return PLAN_STATUS_LABELS[s] ?? s;
  }

  initials(name?: string): string {
    return (name ?? '').split(' ').slice(0, FINDING_INITIALS_WORD_COUNT).map(w => w[0] ?? '').join('').toUpperCase();
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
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
      if (this.form.invalid || this.evidenceInvalid || !commentsValid) return this.focusFirstError();
    } else if (!commentsValid) {
      return this.focusFirstError();
    }
    this.drawerRef.close({
      ...this.buildResult(),
      review: this.reviewState.outcome(action, this.currentUser.fullName, this.closureValues(), FOLLOWUP_CLOSURE_REVIEW_FIELD_LABELS, this.evidence()),
    });
  }

  private buildResult(): FollowupClosureResult {
    const v = this.form.getRawValue();
    const outcome = v.outcome!;
    return {
      type:               FOLLOWUP_CLOSURE_RESULT_TYPE,
      planId:             v.planId!,
      findingId:          v.findingId!,
      outcome,
      newStatus:          FOLLOWUP_CLOSURE_RESULT_STATUS[outcome],
      remarks:            v.remarks!.trim(),
      evidence:           this.evidence(),
      closedAt:           new Date(),
      closedBy:           this.currentUser.fullName,
      actualEndDate:      v.actualEndDate ?? undefined,
      effectiveness:      v.effectiveness ?? undefined,
      carriedForwardToId: v.carriedForwardToId ?? undefined,
      supersededById:     v.supersededById ?? undefined,
      cancellationReason: v.cancellationReason ?? undefined,
    };
  }

  onCancel(): void { this.drawerRef.close(null); }
}
