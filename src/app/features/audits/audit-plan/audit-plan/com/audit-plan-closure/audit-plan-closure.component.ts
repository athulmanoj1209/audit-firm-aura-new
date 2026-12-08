import { Component, ElementRef, Injector, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { FileUploadModule, FileSelectEvent } from 'primeng/fileupload';

import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { ClosureReviewPanelComponent } from '@/app/shared/components/closure-review/com/closure-review-panel.component';
import { ClosureReviewState } from '@/app/shared/components/closure-review/state/closure-review-state';
import {
  ClosureReviewActions,
  type ClosureReviewAction,
  type ClosureReviewContext,
  type ClosureReviewOutcome,
} from '@/app/shared/components/closure-review/models/closure-review.model';
import { focusFirstInvalid } from '@/app/shared/utils/focus-first-invalid';
import { UserService } from '@/app/features/user/users/services/users.service';
import {
  FINDING_CURRENT_USER_OWNER,
  FINDING_FILE_SIZE_BASE,
  FINDING_FILE_SIZE_UNITS,
  FINDING_INITIALS_WORD_COUNT,
  FINDING_UPLOAD,
} from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import {
  FINDING_SEVERITY_LABELS,
  FINDING_STATUS_LABELS,
} from '@/app/features/audits/audit-execution/findings/constants/findings-labels.constants';
import type { ScopeClosureCandidate, ScopeClosureJob } from '@/app/features/audits/audit-plan/scope/com/scope-closure/scope-closure.component';
import {
  SCOPE_CLOSURE_CONCLUSION_OPTIONS,
  SCOPE_CLOSURE_PLACEHOLDERS,
} from '@/app/features/audits/audit-plan/scope/constants/scope-closure.constants';
import {
  SCOPE_STATUS_LABELS,
  SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY,
  SCOPE_WORKFLOW_STATUS_SEVERITY,
} from '@/app/features/audits/audit-plan/scope/constants/scope-labels.constants';
import {
  ScopeJobStatuses,
  ScopeTaskStatuses,
  type ScopeJobStatus,
  type ScopeTaskStatus,
} from '@/app/features/audits/audit-plan/scope-job/constants/scope-job.constants';
import {
  SCOPE_JOB_STATUS_LABELS,
  SCOPE_JOB_STATUS_SEVERITY,
  SCOPE_TASK_STATUS_LABELS,
  type ScopeJobTagSeverity,
} from '@/app/features/audits/audit-plan/scope-job/constants/scope-job-labels.constants';

import type { AuditPlanStatus } from '../../constants/audit-plan.constants';
import { AUDIT_PLAN_STATUS_LABELS } from '../../constants/audit-plan-labels.constants';
import {
  AUDIT_PLAN_CLOSURE_ERRORS,
  AUDIT_PLAN_CLOSURE_FINDING_FILTER_LABELS,
  AUDIT_PLAN_CLOSURE_LABELS,
  AUDIT_PLAN_CLOSURE_LIMITS,
  AUDIT_PLAN_CLOSURE_LIST_FILTER_LABELS,
  AUDIT_PLAN_CLOSURE_ORG_LEVELS,
  AUDIT_PLAN_CLOSURE_RESULT_TYPE,
  auditPlanClosureMatchCountLabel,
  type AuditPlanClosureOrgLevel,
  AUDIT_PLAN_CLOSURE_TYPE_OPTIONS,
  AuditPlanClosureListFilters,
  AuditPlanClosureTypes,
  COMPLETION_AUDIT_PLAN_CLOSURE_TYPES,
  EVIDENCE_REQUIRED_AUDIT_PLAN_CLOSURE_TYPES,
  auditPlanClosureBlockedNote,
  auditPlanClosureFindingCountLabel,
  auditPlanClosureRiskCountLabel,
  auditPlanClosureRisksBlockedNote,
  auditPlanClosureScopeCountLabel,
  auditPlanClosureSubScopeCountLabel,
  type AuditPlanClosureListFilter,
  type AuditPlanClosureType,
} from '../../constants/audit-plan-closure.constants';
import {
  hasOpenScopeWork,
  isFinishedScope,
  type AuditPlanClosureCandidate,
  type AuditPlanClosureFinding,
  type AuditPlanClosureRisk,
  type AuditPlanClosureScopeNode,
} from './audit-plan-closure-candidates';
import {
  closureRiskLevelLabel,
  closureRiskLevelSeverity,
  closureRiskStatusLabel,
  closureRiskStatusSeverity,
  closureRiskTypeLabel,
} from '@/app/features/audits/audit-plan/risk/services/risk-closure-links.service';

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/** Tag colour per job-task status (same palette as the Close Scope drawer). */
const TASK_STATUS_SEVERITY: Record<ScopeTaskStatus, ScopeJobTagSeverity> = {
  open: 'secondary',
  in_progress: 'info',
  completed: 'success',
  overdue: 'danger',
};

/** Tag colour per plan status. */
const PLAN_STATUS_SEVERITY: Record<AuditPlanStatus, TagSeverity> = {
  draft: 'secondary',
  planned: 'info',
  in_progress: 'warn',
  overdue: 'danger',
  completed: 'success',
  on_hold: 'warn',
  cancelled: 'secondary',
  closed: 'success',
};

// ── Contracts ────────────────────────────────────────────────────────────────

export interface AuditPlanClosureDrawerData {
  /** Plans that can be closed. */
  plans: AuditPlanClosureCandidate[];
  /** Pre-selects a plan (row action). */
  selectedId?: string;
  /** Opens the drawer in review mode for a closure request on `selectedId`. */
  review?: ClosureReviewContext;
  /** The closure as submitted (review mode). */
  prefill?: AuditPlanClosurePrefill;
}

/** Closure values the drawer is opened with in review mode. */
export interface AuditPlanClosurePrefill {
  closureType:     AuditPlanClosureType;
  remarks:         string;
  completedOn?:    Date;
  conclusion?:     string;
  limitations?:    string;
  approvedById?:   string;
  supersededById?: string;
  coverageNote?:   string;
}

/** Closure fields tracked for the review's "changed by reviewer" list. */
const REVIEW_TRACKED_FIELDS: Record<string, string> = {
  closureType:    $localize`:@@audit.scope.closure.closureType:Closure Type`,
  completedOn:    $localize`:@@audit.scope.closure.completedOn:Completed On`,
  conclusion:     $localize`:@@audit.scope.closure.conclusion:Overall Conclusion`,
  limitations:    $localize`:@@audit.auditPlan.closure.limitations:Plan Limitations`,
  approvedBy:     $localize`:@@audit.scope.closure.approvedBy:Cancellation Approved By`,
  supersededById: $localize`:@@audit.scope.closure.supersededBy:Superseded By`,
  coverageNote:   $localize`:@@audit.scope.closure.coverageNote:Coverage Note`,
  remarks:        $localize`:@@audit.scope.closure.remarks:Closure Remarks`,
};

export interface AuditPlanClosureResult {
  type:              typeof AUDIT_PLAN_CLOSURE_RESULT_TYPE;
  planId:            string;
  closureType:       AuditPlanClosureType;
  remarks:           string;
  evidence:          File[];
  closedAt:          Date;
  closedBy:          string;
  completedOn?:      Date;
  conclusion?:       string;
  limitations?:      string;
  approvedById?:     string;
  approvedBy?:       string;
  supersededById?:   string;
  supersededByName?: string;
  coverageNote?:     string;
  /** Present when the drawer was opened in review mode. */
  review?:           ClosureReviewOutcome;
}

// ── Component ────────────────────────────────────────────────────────────────

@Component({
  selector:    'app-audit-plan-closure',
  standalone:  true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, SelectModule, DatePickerModule, TextareaModule, TooltipModule, TagModule, FileUploadModule,
    DrawIconComponent, ClosureReviewPanelComponent,
  ],
  templateUrl: './audit-plan-closure.component.html',
  // Same drawer shell, form controls, closure-type cards and job/task rows as Close Scope.
  styleUrls: [
    '../../../../audit-execution/findings/com/finding-closure/finding-closure.component.scss',
    '../../../scope/com/scope-closure/scope-closure.component.scss',
    './audit-plan-closure.component.scss',
  ],
})
export class AuditPlanClosureComponent implements OnInit {
  private readonly drawerRef   = inject(DrawerRef) as DrawerRef<AuditPlanClosureResult>;
  private readonly fb          = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly host        = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector    = inject(Injector);
  readonly data = (inject(DRAWER_DATA, { optional: true }) ?? { plans: [] }) as AuditPlanClosureDrawerData;

  // ── Review mode ─────────────────────────────────────────────────────────
  // Opened from the admin Closure Requests queue: the plan is fixed, the
  // closure details stay editable while pending, and the footer shows only
  // Approve / Reject. A reviewed request opens read-only.
  readonly reviewState   = new ClosureReviewState(this.data.review);
  readonly isReview      = this.reviewState.isReview;
  readonly readOnly      = this.reviewState.readOnly;
  readonly ReviewActions = ClosureReviewActions;

  // ── Template constants ──────────────────────────────────────────────────
  readonly plans              = this.data.plans ?? [];
  readonly closureTypeOptions = AUDIT_PLAN_CLOSURE_TYPE_OPTIONS;
  readonly conclusionOptions  = SCOPE_CLOSURE_CONCLUSION_OPTIONS;
  readonly limits             = AUDIT_PLAN_CLOSURE_LIMITS;
  readonly errors             = AUDIT_PLAN_CLOSURE_ERRORS;
  readonly labels             = AUDIT_PLAN_CLOSURE_LABELS;
  readonly upload             = FINDING_UPLOAD;
  readonly currentUser        = FINDING_CURRENT_USER_OWNER;
  readonly scopeCountLabel    = auditPlanClosureScopeCountLabel;
  readonly findingCountLabel  = auditPlanClosureFindingCountLabel;
  readonly riskCountLabel     = auditPlanClosureRiskCountLabel;
  readonly subScopeCountLabel = auditPlanClosureSubScopeCountLabel;
  readonly isFinished         = isFinishedScope;
  readonly listFilters        = Object.values(AuditPlanClosureListFilters);
  readonly scopeFilterLabels  = AUDIT_PLAN_CLOSURE_LIST_FILTER_LABELS;
  readonly findingFilterLabels = AUDIT_PLAN_CLOSURE_FINDING_FILTER_LABELS;

  readonly today = new Date();

  /** All (non-deleted) users, sorted by name — options for "Cancellation Approved By". */
  readonly userOptions = toSignal(
    this.userService.getAll().pipe(map(users => [...users].sort((a, b) => a.fullName.localeCompare(b.fullName)))),
    { initialValue: [] },
  );

  readonly placeholders       = SCOPE_CLOSURE_PLACEHOLDERS;
  readonly matchCountLabel    = auditPlanClosureMatchCountLabel;

  readonly form = this.fb.group({
    // Locate the plan: Company → Division → Sub-Division (optional filter) → Audit Plan.
    company:        [null as string | null, Validators.required],
    division:       [{ value: null as string | null, disabled: true }, Validators.required],
    subDivision:    [{ value: null as string | null, disabled: true }],
    planId:         [{ value: null as string | null, disabled: true }, Validators.required],
    closureType:    [AuditPlanClosureTypes.Completed as AuditPlanClosureType, Validators.required],
    completedOn:    [null as Date | null],
    conclusion:     [null as string | null],
    limitations:    [null as string | null],
    approvedBy:     [null as string | null],
    supersededById: [null as string | null],
    coverageNote:   [null as string | null],
    remarks:        ['', [Validators.required, Validators.maxLength(AUDIT_PLAN_CLOSURE_LIMITS.RemarksMax)]],
  });

  /** Whole form value, re-read on every change. */
  readonly value = toSignal(
    this.form.valueChanges.pipe(startWith(null), map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  private readonly closureType = computed(() => this.value().closureType);

  // ── Org cascade ─────────────────────────────────────────────────────────
  // Options at each level are the distinct values found on closable plans that
  // match every level picked above it. A plan covers several sub-divisions, so
  // Sub-Division only narrows the plan list (division-level plans have none).

  private levelValues(p: AuditPlanClosureCandidate, level: AuditPlanClosureOrgLevel): string[] {
    return level === 'subDivision' ? p.subDivisions : [p[level]];
  }

  private matchesLevels(p: AuditPlanClosureCandidate, upto: number): boolean {
    const v = this.value();
    return AUDIT_PLAN_CLOSURE_ORG_LEVELS.slice(0, upto)
      .every(level => !v[level] || this.levelValues(p, level).includes(v[level]!));
  }

  private levelOptions(level: AuditPlanClosureOrgLevel): { label: string; value: string }[] {
    const i = AUDIT_PLAN_CLOSURE_ORG_LEVELS.indexOf(level);
    const names = new Set<string>();
    for (const p of this.plans) {
      if (!this.matchesLevels(p, i)) continue;
      for (const name of this.levelValues(p, level)) if (name) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b)).map(n => ({ label: n, value: n }));
  }

  readonly companyOptions     = computed(() => this.levelOptions('company'));
  readonly divisionOptions    = computed(() => this.levelOptions('division'));
  readonly subDivisionOptions = computed(() => this.levelOptions('subDivision'));

  /** Closable plans under the picked Company → Division (→ Sub-Division). */
  readonly planOptions = computed(() =>
    this.value().division
      ? this.plans.filter(p => this.matchesLevels(p, AUDIT_PLAN_CLOSURE_ORG_LEVELS.length))
      : [],
  );

  readonly divisionPlaceholder = computed(() =>
    this.value().company ? this.placeholders.Division : this.placeholders.CompanyFirst);
  readonly subDivisionPlaceholder = computed(() =>
    !this.value().division ? this.placeholders.DivisionFirst
      : this.subDivisionOptions().length ? this.placeholders.SubDivision : this.placeholders.NoSubDivisions);
  readonly planPlaceholder = computed(() =>
    this.value().division ? this.labels.PlanPlaceholder : this.placeholders.DivisionFirst);

  private readonly enableEffect = effect(() => {
    const v = this.value();
    const c = this.form.controls;
    const toggle = (ctrl: AbstractControl, on: boolean) => {
      if (on && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!on && ctrl.enabled) ctrl.disable({ emitEvent: false });
    };
    // Review mode: the plan under review can't be changed.
    if (this.isReview) {
      for (const ctrl of [c.company, c.division, c.subDivision, c.planId]) toggle(ctrl, false);
      return;
    }
    toggle(c.division,    !!v.company);
    toggle(c.subDivision, !!v.division && this.subDivisionOptions().length > 0);
    toggle(c.planId,      !!v.division);
  });

  readonly selectedPlan = computed(() => {
    const id = this.value().planId;
    return id ? this.plans.find(p => p.id === id) ?? null : null;
  });

  readonly isCompletion       = computed(() => COMPLETION_AUDIT_PLAN_CLOSURE_TYPES.includes(this.closureType() as AuditPlanClosureType));
  readonly isPartial          = computed(() => this.closureType() === AuditPlanClosureTypes.PartiallyCompleted);
  readonly isCancelled        = computed(() => this.closureType() === AuditPlanClosureTypes.Cancelled);
  readonly isSuperseded       = computed(() => this.closureType() === AuditPlanClosureTypes.Superseded);
  readonly evidenceRequired   = computed(() => EVIDENCE_REQUIRED_AUDIT_PLAN_CLOSURE_TYPES.includes(this.closureType() as AuditPlanClosureType));
  readonly remarksLength      = computed(() => this.value().remarks?.length ?? 0);
  readonly limitationsLength  = computed(() => this.value().limitations?.length ?? 0);
  readonly coverageNoteLength = computed(() => this.value().coverageNote?.length ?? 0);

  /** Plans that can replace the selected one (Superseded): other open plans of the same company and division. */
  readonly supersedeOptions = computed(() => {
    const p = this.selectedPlan();
    if (!p) return [];
    return this.plans.filter(o => o.id !== p.id && o.company === p.company && o.division === p.division);
  });

  /**
   * Reasons the plan cannot be closed (any scope, sub-scope, scope job, task,
   * finding or linked risk still open), or null when it can be.
   */
  readonly closeBlockedNote = computed(() => {
    const t = this.selectedPlan()?.totals;
    if (!t) return null;
    const notes: string[] = [];
    if (hasOpenScopeWork(t)) {
      notes.push(auditPlanClosureBlockedNote(t.openScopes, t.openSubScopes, t.openJobs, t.openTasks, t.openFindings));
    }
    if (t.openRisks) notes.push(auditPlanClosureRisksBlockedNote(t.openRisks));
    return notes.length ? notes.join(' ') : null;
  });

  // ── Scopes tree ─────────────────────────────────────────────────────────
  readonly scopeFilter = signal<AuditPlanClosureListFilter>(AuditPlanClosureListFilters.All);

  /** True when the scope node and all its sub-scopes are closed / completed. */
  isNodeFinished(n: AuditPlanClosureScopeNode): boolean {
    return (!n.scope || isFinishedScope(n.scope)) && n.subScopes.every(isFinishedScope);
  }

  readonly scopeFilterCounts = computed(() => {
    const nodes = this.selectedPlan()?.scopes ?? [];
    const closed = nodes.filter(n => this.isNodeFinished(n)).length;
    return {
      [AuditPlanClosureListFilters.All]: nodes.length,
      [AuditPlanClosureListFilters.Open]: nodes.length - closed,
      [AuditPlanClosureListFilters.Closed]: closed,
    } as Record<AuditPlanClosureListFilter, number>;
  });

  readonly visibleScopes = computed(() => {
    const nodes = this.selectedPlan()?.scopes ?? [];
    switch (this.scopeFilter()) {
      case AuditPlanClosureListFilters.Open:   return nodes.filter(n => !this.isNodeFinished(n));
      case AuditPlanClosureListFilters.Closed: return nodes.filter(n => this.isNodeFinished(n));
      default:                                 return nodes;
    }
  });

  /** Expanded rows, keyed `scope:<id>`, `sub:<id>` or `job:<id>`. */
  readonly expanded = signal<ReadonlySet<string>>(new Set());

  isExpanded(key: string): boolean { return this.expanded().has(key); }

  toggle(key: string): void {
    this.expanded.update(cur => {
      const next = new Set(cur);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  expandAll(): void {
    const keys = new Set<string>();
    for (const n of this.visibleScopes()) {
      keys.add('scope:' + n.id);
      for (const sub of n.subScopes) keys.add('sub:' + sub.id);
    }
    this.expanded.set(keys);
  }

  collapseAll(): void { this.expanded.set(new Set()); }

  /** Findings of one scope / sub-scope within a node. */
  findingsOf(n: AuditPlanClosureScopeNode, s: ScopeClosureCandidate): AuditPlanClosureFinding[] {
    return s.parentScopeId
      ? n.findings.filter(f => f.subScopeName === s.name)
      : n.findings.filter(f => f.scopeName === s.name && !n.subScopes.some(sub => sub.name === f.subScopeName));
  }

  openFindingCount(list: AuditPlanClosureFinding[]): number {
    return list.filter(f => f.isOpen).length;
  }

  // ── Findings list ───────────────────────────────────────────────────────
  readonly findingFilter = signal<AuditPlanClosureListFilter>(AuditPlanClosureListFilters.Open);

  readonly findingFilterCounts = computed(() => {
    const list = this.selectedPlan()?.findings ?? [];
    const open = list.filter(f => f.isOpen).length;
    return {
      [AuditPlanClosureListFilters.All]: list.length,
      [AuditPlanClosureListFilters.Open]: open,
      [AuditPlanClosureListFilters.Closed]: list.length - open,
    } as Record<AuditPlanClosureListFilter, number>;
  });

  readonly visibleFindings = computed(() => {
    const list = this.selectedPlan()?.findings ?? [];
    switch (this.findingFilter()) {
      case AuditPlanClosureListFilters.Open:   return list.filter(f => f.isOpen);
      case AuditPlanClosureListFilters.Closed: return list.filter(f => !f.isOpen);
      default:                                 return list;
    }
  });

  // ── Risks list ──────────────────────────────────────────────────────────
  readonly riskFilter = signal<AuditPlanClosureListFilter>(AuditPlanClosureListFilters.All);

  readonly riskFilterCounts = computed(() => {
    const list = this.selectedPlan()?.risks ?? [];
    const open = list.filter(r => r.isOpen).length;
    return {
      [AuditPlanClosureListFilters.All]: list.length,
      [AuditPlanClosureListFilters.Open]: open,
      [AuditPlanClosureListFilters.Closed]: list.length - open,
    } as Record<AuditPlanClosureListFilter, number>;
  });

  readonly visibleRisks = computed<AuditPlanClosureRisk[]>(() => {
    const list = this.selectedPlan()?.risks ?? [];
    switch (this.riskFilter()) {
      case AuditPlanClosureListFilters.Open:   return list.filter(r => r.isOpen);
      case AuditPlanClosureListFilters.Closed: return list.filter(r => !r.isOpen);
      default:                                 return list;
    }
  });

  readonly evidence = signal<File[]>([]);
  submitted = false;

  ngOnInit(): void {
    this.syncConditionalValidators(this.form.controls.closureType.value as AuditPlanClosureType);
    this.form.controls.closureType.valueChanges.subscribe(v => this.syncConditionalValidators(v as AuditPlanClosureType));

    // A different plan starts collapsed, unfiltered and without a replacing plan.
    this.form.controls.planId.valueChanges.subscribe(() => {
      this.expanded.set(new Set());
      this.scopeFilter.set(AuditPlanClosureListFilters.All);
      this.findingFilter.set(AuditPlanClosureListFilters.Open);
      this.riskFilter.set(AuditPlanClosureListFilters.All);
      this.form.controls.supersededById.setValue(null, { emitEvent: false });
    });

    // Company / Division clear every level below them. Sub-Division only clears
    // the plan when the picked plan doesn't cover the new sub-division.
    const c = this.form.controls;
    c.company.valueChanges.subscribe(() => {
      for (const ctrl of [c.division, c.subDivision, c.planId]) ctrl.setValue(null, { emitEvent: false });
    });
    c.division.valueChanges.subscribe(() => {
      for (const ctrl of [c.subDivision, c.planId]) ctrl.setValue(null, { emitEvent: false });
    });
    c.subDivision.valueChanges.subscribe(sub => {
      const plan = this.plans.find(p => p.id === c.planId.value);
      if (sub && plan && !plan.subDivisions.includes(sub)) c.planId.setValue(null);
    });

    // Row action: pre-fill the path, top level first so each reset fires before its own value is set.
    const pre = this.plans.find(p => p.id === this.data.selectedId);
    if (pre) {
      this.form.patchValue({ company: pre.company, division: pre.division, subDivision: null, planId: pre.id });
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
        completedOn:    p.completedOn ?? null,
        conclusion:     p.conclusion ?? null,
        limitations:    p.limitations ?? null,
        approvedBy:     p.approvedById ?? null,
        supersededById: p.supersededById ?? null,
        coverageNote:   p.coverageNote ?? null,
        remarks:        p.remarks,
      });
    }
    this.reviewState.captureInitial(this.closureValues());
    // emitEvent: false, or each control's valueChanges would fire the
    // Company → … → Plan cascade above and clear the plan.
    if (this.readOnly) this.form.disable({ emitEvent: false });
  }

  /** The closure fields tracked for review changes. */
  private closureValues(): Record<string, unknown> {
    const v = this.form.getRawValue() as Record<string, unknown>;
    return Object.fromEntries(Object.keys(REVIEW_TRACKED_FIELDS).map(k => [k, v[k]]));
  }

  /** Required fields change with the closure type. */
  private syncConditionalValidators(type: AuditPlanClosureType): void {
    const c = this.form.controls;
    const set = (ctrl: AbstractControl, required: boolean, extra: ValidatorFn[] = []) => {
      ctrl.setValidators(required ? [Validators.required, ...extra] : null);
      if (!required) ctrl.reset(null, { emitEvent: false });
      ctrl.updateValueAndValidity({ emitEvent: false });
    };
    const completion = COMPLETION_AUDIT_PLAN_CLOSURE_TYPES.includes(type);
    set(c.completedOn,    completion);
    set(c.conclusion,     completion);
    set(c.limitations,    type === AuditPlanClosureTypes.PartiallyCompleted, [Validators.maxLength(AUDIT_PLAN_CLOSURE_LIMITS.LimitationsMax)]);
    set(c.approvedBy,     type === AuditPlanClosureTypes.Cancelled);
    set(c.supersededById, type === AuditPlanClosureTypes.Superseded);
    c.coverageNote.setValidators(type === AuditPlanClosureTypes.Superseded
      ? [Validators.maxLength(AUDIT_PLAN_CLOSURE_LIMITS.CoverageNoteMax)] : null);
    if (type !== AuditPlanClosureTypes.Superseded) c.coverageNote.reset(null, { emitEvent: false });
    c.coverageNote.updateValueAndValidity({ emitEvent: false });
  }

  // ── Selection helpers ───────────────────────────────────────────────────
  isClosureType(v: AuditPlanClosureType): boolean { return this.closureType() === v; }

  setClosureType(v: AuditPlanClosureType): void {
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
  planStatusLabel(s: AuditPlanStatus): string { return AUDIT_PLAN_STATUS_LABELS[s] ?? s; }
  planStatusSeverity(s: AuditPlanStatus): TagSeverity { return PLAN_STATUS_SEVERITY[s] ?? 'info'; }

  scopeStatusLabel(status: string): string { return SCOPE_STATUS_LABELS[status] ?? status; }
  scopeStatusSeverity(status: string): TagSeverity {
    return SCOPE_WORKFLOW_STATUS_SEVERITY[status] ?? SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY;
  }

  jobStatusLabel(status: ScopeJobStatus): string { return SCOPE_JOB_STATUS_LABELS[status] ?? status; }
  jobStatusSeverity(status: ScopeJobStatus) { return SCOPE_JOB_STATUS_SEVERITY[status]; }
  taskStatusLabel(status: ScopeTaskStatus): string { return SCOPE_TASK_STATUS_LABELS[status] ?? status; }
  taskStatusSeverity(status: ScopeTaskStatus): ScopeJobTagSeverity { return TASK_STATUS_SEVERITY[status]; }

  severityLabel(s: string): string { return FINDING_SEVERITY_LABELS[s as keyof typeof FINDING_SEVERITY_LABELS] ?? s; }
  findingStatusLabel(s: string): string { return FINDING_STATUS_LABELS[s as keyof typeof FINDING_STATUS_LABELS] ?? s; }

  readonly riskStatusLabel    = closureRiskStatusLabel;
  readonly riskStatusSeverity = closureRiskStatusSeverity;
  readonly riskLevelLabel     = closureRiskLevelLabel;
  readonly riskLevelSeverity  = closureRiskLevelSeverity;
  readonly riskTypeLabel      = closureRiskTypeLabel;

  openJobCount(s: ScopeClosureCandidate): number {
    return s.jobs.filter(j => j.status !== ScopeJobStatuses.Completed).length;
  }

  completedJobTaskCount(job: ScopeClosureJob): number {
    return job.tasks.filter(t => t.status === ScopeTaskStatuses.Completed).length;
  }

  initials(name?: string): string {
    return (name ?? '').split(' ').slice(0, FINDING_INITIALS_WORD_COUNT).map(w => w[0] ?? '').join('').toUpperCase();
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.closeBlockedNote()) return;
    if (this.form.invalid || this.evidenceInvalid || !this.selectedPlan()) {
      focusFirstInvalid(this.host.nativeElement, this.injector);
      return;
    }
    this.drawerRef.close(this.buildResult());
  }

  /**
   * Review mode. Approving needs a valid closure that isn't blocked by open
   * scopes (the reviewer's edits are saved); rejecting only needs comments.
   */
  onReview(action: ClosureReviewAction): void {
    this.submitted = true;
    const commentsValid = this.reviewState.validateComments(action);
    if (action === ClosureReviewActions.Approve) {
      this.form.markAllAsTouched();
      if (this.closeBlockedNote()) return;
      if (this.form.invalid || this.evidenceInvalid || !this.selectedPlan() || !commentsValid) {
        focusFirstInvalid(this.host.nativeElement, this.injector);
        return;
      }
    } else if (!commentsValid || !this.selectedPlan()) {
      focusFirstInvalid(this.host.nativeElement, this.injector);
      return;
    }
    this.drawerRef.close({
      ...this.buildResult(),
      review: this.reviewState.outcome(action, this.currentUser.fullName, this.closureValues(), REVIEW_TRACKED_FIELDS, this.evidence()),
    });
  }

  private buildResult(): AuditPlanClosureResult {
    const v = this.form.getRawValue();
    const plan = this.selectedPlan()!;
    const approver = this.userOptions().find(u => u.id === v.approvedBy);
    const replacement = this.plans.find(o => o.id === v.supersededById);
    return {
      type:             AUDIT_PLAN_CLOSURE_RESULT_TYPE,
      planId:           plan.id,
      closureType:      v.closureType!,
      remarks:          v.remarks!.trim(),
      evidence:         this.evidence(),
      closedAt:         new Date(),
      closedBy:         this.currentUser.fullName,
      completedOn:      v.completedOn ?? undefined,
      conclusion:       v.conclusion ?? undefined,
      limitations:      v.limitations?.trim() || undefined,
      approvedById:     approver?.id,
      approvedBy:       approver?.fullName,
      supersededById:   replacement?.id,
      supersededByName: replacement?.name,
      coverageNote:     v.coverageNote?.trim() || undefined,
    };
  }

  onCancel(): void { this.drawerRef.close(null); }
}
