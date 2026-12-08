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
import type { ScopeStatus } from '../../models/scope-static-data.model';
import {
  ScopeJobStatuses,
  ScopeTaskStatuses as ScopeJobTaskStatuses,
  type ScopeJobStatus,
  type ScopeTaskStatus,
} from '../../../scope-job/constants/scope-job.constants';
import {
  SCOPE_JOB_STATUS_LABELS,
  SCOPE_JOB_STATUS_OPTIONS,
  SCOPE_JOB_STATUS_SEVERITY,
  SCOPE_TASK_STATUS_LABELS as SCOPE_JOB_TASK_STATUS_LABELS,
  type ScopeJobTagSeverity,
} from '../../../scope-job/constants/scope-job-labels.constants';

/** Tag colour per job-task status (same palette as the job statuses). */
const JOB_TASK_STATUS_SEVERITY: Record<ScopeTaskStatus, ScopeJobTagSeverity> = {
  open: 'secondary',
  in_progress: 'info',
  completed: 'success',
  overdue: 'danger',
};
import { ScopeLevels, type ScopeLevel } from '../../constants/scope.constants';
import {
  SCOPE_LEVEL_LABELS,
  SCOPE_STATUS_LABELS,
  SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY,
  SCOPE_WORKFLOW_STATUS_SEVERITY,
} from '../../constants/scope-labels.constants';
import {
  CLOSABLE_SCOPE_STATUSES,
  COMPLETION_SCOPE_CLOSURE_TYPES,
  EVIDENCE_REQUIRED_SCOPE_CLOSURE_TYPES,
  SCOPE_CLOSURE_CONCLUSION_OPTIONS,
  SCOPE_CLOSURE_ERRORS,
  SCOPE_CLOSURE_LIMITS,
  SCOPE_CLOSURE_ORG_LEVELS,
  SCOPE_CLOSURE_PLACEHOLDERS,
  SCOPE_CLOSURE_RESULT_TYPE,
  SCOPE_CLOSURE_SUB_SCOPE_HINTS,
  SCOPE_CLOSURE_SUB_SCOPES_ONLY,
  SCOPE_CLOSURE_TYPE_OPTIONS,
  ScopeClosureTypes,
  scopeClosureBlockedNote,
  scopeClosureJobCountLabel,
  scopeClosureMatchCountLabel,
  scopeClosureOpenWorkNote,
  scopeClosureRiskCountLabel,
  scopeClosureRisksBlockedNote,
  scopeClosureSubScopeCountLabel,
  type ScopeClosureOrgLevel,
  type ScopeClosureType,
} from '../../constants/scope-closure.constants';
import {
  closureRiskLevelLabel,
  closureRiskLevelSeverity,
  closureRiskStatusLabel,
  closureRiskStatusSeverity,
  closureRiskTypeLabel,
} from '../../../risk/services/risk-closure-links.service';
import type { ClosureLinkedRisk } from '../../../risk/models/risk.model';

// ── Contracts ────────────────────────────────────────────────────────────────

/** A task of a scope job, shown when the job row is expanded. */
export interface ScopeClosureJobTask {
  id: string;
  title: string;
  /** Display name of the assigned auditor. */
  assignee: string;
  dueDate: Date;
  status: ScopeTaskStatus;
}

/** A scope job (one run of the scope for a period, per its audit frequency) shown on the drawer. */
export interface ScopeClosureJob {
  id: string;
  title: string;
  periodLabel: string;
  periodEnd: Date;
  status: ScopeJobStatus;
  tasks: ScopeClosureJobTask[];
}

/** One scope/sub-scope the drawer can close, flattened by the caller (scope list). */
export interface ScopeClosureCandidate {
  id: string;
  name: string;
  description: string;
  scopeLevel: ScopeLevel;
  /** Set on sub-scopes: the top-level scope they belong to. */
  parentScopeId?: string;
  parentScopeName?: string;
  /** Display names — the "Locate scope" dropdowns cascade on these. */
  company: string;
  division: string;
  /** Empty for a division-level scope. */
  subDivision: string;
  status: ScopeStatus;
  timePeriod: string;
  auditors: string;
  auditPlanName?: string;
  totalTasks: number;
  openTasks: number;
  /** Ids of this scope's sub-scopes that are not closed yet (top-level scopes only). */
  openSubScopeIds: string[];
  openFindings: number;
  /** The scope's jobs (from Scope Jobs), oldest period first. */
  jobs: ScopeClosureJob[];
  /** Risk Register risks linked to this scope, open first. An open one blocks closing it. */
  risks: ClosureLinkedRisk[];
}

export interface ScopeClosureDrawerData {
  scopes: ScopeClosureCandidate[];
  /** Pre-fills Company → Scope (when opened from a row action). */
  selectedId?: string;
  /** Opens the drawer in review mode for a closure request on `selectedId`. */
  review?: ClosureReviewContext;
  /** The closure as submitted (review mode). */
  prefill?: ScopeClosurePrefill;
}

/** Closure values the drawer is opened with in review mode. */
export interface ScopeClosurePrefill {
  closureType:     ScopeClosureType;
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
  limitations:    $localize`:@@audit.scope.closure.limitations:Scope Limitations`,
  approvedBy:     $localize`:@@audit.scope.closure.approvedBy:Cancellation Approved By`,
  supersededById: $localize`:@@audit.scope.closure.supersededBy:Superseded By`,
  coverageNote:   $localize`:@@audit.scope.closure.coverageNote:Coverage Note`,
  remarks:        $localize`:@@audit.scope.closure.remarks:Closure Remarks`,
};

export interface ScopeClosureResult {
  type:            typeof SCOPE_CLOSURE_RESULT_TYPE;
  scopeId:         string;
  closureType:     ScopeClosureType;
  remarks:         string;
  evidence:        File[];
  closedAt:        Date;
  closedBy:        string;
  completedOn?:    Date;
  conclusion?:     string;
  limitations?:    string;
  approvedById?:   string;
  approvedBy?:     string;
  supersededById?:   string;
  supersededByName?: string;
  coverageNote?:     string;
  /** Present when the drawer was opened in review mode. */
  review?:          ClosureReviewOutcome;
}

interface Option { label: string; value: string; }

/**
 * An option of the Scope dropdown: a top-level scope with its closable
 * sub-scopes. `scope` is null when the top-level scope itself can't be closed
 * (only its sub-scopes can), so a sub-scope must then be picked.
 */
export interface ScopeClosureScopeOption {
  id: string;
  name: string;
  scope: ScopeClosureCandidate | null;
  subScopes: ScopeClosureCandidate[];
}

// ── Component ────────────────────────────────────────────────────────────────

@Component({
  selector:    'app-scope-closure',
  standalone:  true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, SelectModule, DatePickerModule, TextareaModule, TooltipModule, TagModule, FileUploadModule,
    DrawIconComponent, ClosureReviewPanelComponent,
  ],
  templateUrl: './scope-closure.component.html',
  // Same drawer shell, form controls and closure-type cards as Close Finding.
  styleUrls: [
    '../../../../audit-execution/findings/com/finding-closure/finding-closure.component.scss',
    './scope-closure.component.scss',
  ],
})
export class ScopeClosureComponent implements OnInit {
  private readonly drawerRef   = inject(DrawerRef) as DrawerRef<ScopeClosureResult>;
  private readonly fb          = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly host        = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector    = inject(Injector);
  readonly data = (inject(DRAWER_DATA, { optional: true }) ?? { scopes: [] }) as ScopeClosureDrawerData;

  // ── Review mode ─────────────────────────────────────────────────────────
  // Opened from the admin Closure Requests queue: the scope is fixed, the
  // closure details stay editable while pending, and the footer shows only
  // Approve / Reject. A reviewed request opens read-only.
  readonly reviewState   = new ClosureReviewState(this.data.review);
  readonly isReview      = this.reviewState.isReview;
  readonly readOnly      = this.reviewState.readOnly;
  readonly ReviewActions = ClosureReviewActions;

  // ── Template constants ──────────────────────────────────────────────────
  readonly closureTypeOptions = SCOPE_CLOSURE_TYPE_OPTIONS;
  readonly conclusionOptions  = SCOPE_CLOSURE_CONCLUSION_OPTIONS;
  readonly limits             = SCOPE_CLOSURE_LIMITS;
  readonly errors             = SCOPE_CLOSURE_ERRORS;
  readonly placeholders       = SCOPE_CLOSURE_PLACEHOLDERS;
  readonly upload             = FINDING_UPLOAD;
  readonly currentUser        = FINDING_CURRENT_USER_OWNER;
  readonly levelLabels        = SCOPE_LEVEL_LABELS;
  readonly ScopeLevels        = ScopeLevels;
  readonly matchCountLabel    = scopeClosureMatchCountLabel;
  readonly jobCountLabel      = scopeClosureJobCountLabel;
  readonly subScopeCountLabel = scopeClosureSubScopeCountLabel;
  readonly subScopeHints      = SCOPE_CLOSURE_SUB_SCOPE_HINTS;
  readonly subScopesOnly      = SCOPE_CLOSURE_SUB_SCOPES_ONLY;
  readonly riskCountLabel     = scopeClosureRiskCountLabel;
  readonly riskStatusLabel    = closureRiskStatusLabel;
  readonly riskStatusSeverity = closureRiskStatusSeverity;
  readonly riskLevelLabel     = closureRiskLevelLabel;
  readonly riskLevelSeverity  = closureRiskLevelSeverity;
  readonly riskTypeLabel      = closureRiskTypeLabel;

  readonly today = new Date();

  /** All (non-deleted) users, sorted by name — options for "Cancellation Approved By". */
  readonly userOptions = toSignal(
    this.userService.getAll().pipe(map(users => [...users].sort((a, b) => a.fullName.localeCompare(b.fullName)))),
    { initialValue: [] },
  );

  /** Scopes that can still be closed (in review mode the scope under review is always included). */
  readonly closableScopes: ScopeClosureCandidate[] =
    (this.data.scopes ?? []).filter(s =>
      CLOSABLE_SCOPE_STATUSES.includes(s.status) || (this.isReview && s.id === this.data.selectedId));

  readonly form = this.fb.group({
    // Locate the scope: Company → Division → Sub-Division → Scope → Sub-scope (optional).
    company:          [null as string | null, Validators.required],
    division:         [{ value: null as string | null, disabled: true }, Validators.required],
    subDivision:      [{ value: null as string | null, disabled: true }, Validators.required],
    /** The top-level scope. */
    scopeId:          [{ value: null as string | null, disabled: true }, Validators.required],
    /** One of its sub-scopes; when picked, the sub-scope is closed instead of the scope. */
    subScopeId:       [{ value: null as string | null, disabled: true }],
    // Closure details.
    closureType:      [ScopeClosureTypes.Completed as ScopeClosureType, Validators.required],
    completedOn:      [null as Date | null],
    conclusion:       [null as string | null],
    limitations:      [null as string | null],
    approvedBy:       [null as string | null],
    supersededById:   [null as string | null],
    coverageNote:     [null as string | null],
    remarks:          ['', [Validators.required, Validators.maxLength(SCOPE_CLOSURE_LIMITS.RemarksMax)]],
  });

  /** Whole form value (including disabled controls), re-read on every change. */
  readonly value = toSignal(
    this.form.valueChanges.pipe(startWith(null), map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  private readonly closureType = computed(() => this.value().closureType);

  // ── Org cascade ─────────────────────────────────────────────────────────
  // Options at each level are the distinct values found on closable scopes
  // that match every level picked above it. A level with no values (a
  // division without sub-divisions) is skipped.

  private matchesLevels(s: ScopeClosureCandidate, upto: number): boolean {
    const v = this.value();
    return SCOPE_CLOSURE_ORG_LEVELS.slice(0, upto).every(level => !v[level] || s[level] === v[level]);
  }

  private levelOptions(level: ScopeClosureOrgLevel): Option[] {
    const i = SCOPE_CLOSURE_ORG_LEVELS.indexOf(level);
    const names = new Set<string>();
    for (const s of this.closableScopes) {
      const name = s[level];
      if (name && this.matchesLevels(s, i)) names.add(name);
    }
    return [...names].sort((a, b) => a.localeCompare(b)).map(n => ({ label: n, value: n }));
  }

  readonly companyOptions     = computed(() => this.levelOptions('company'));
  readonly divisionOptions    = computed(() => this.levelOptions('division'));
  readonly subDivisionOptions = computed(() => this.levelOptions('subDivision'));

  private readonly divisionDone    = computed(() => !!this.value().division);
  private readonly subDivisionDone = computed(() =>
    this.divisionDone() && (!!this.value().subDivision || this.subDivisionOptions().length === 0));

  /** Closable scopes and sub-scopes under the picked Company → Sub-Division. */
  readonly matchingScopes = computed(() =>
    this.subDivisionDone()
      ? this.closableScopes.filter(s => this.matchesLevels(s, SCOPE_CLOSURE_ORG_LEVELS.length))
      : [],
  );

  /**
   * The Scope dropdown's options: top-level scopes with their closable
   * sub-scopes. A top-level scope that can't be closed itself is still listed
   * when it has closable sub-scopes, so those can be reached.
   */
  readonly scopeOptions = computed<ScopeClosureScopeOption[]>(() => {
    const byId = new Map<string, ScopeClosureScopeOption>();
    const matching = this.matchingScopes();
    for (const s of matching) {
      if (s.scopeLevel !== ScopeLevels.Scope) continue;
      byId.set(s.id, { id: s.id, name: s.name, scope: s, subScopes: [] });
    }
    for (const sub of matching) {
      if (sub.scopeLevel !== ScopeLevels.SubScope || !sub.parentScopeId) continue;
      let parent = byId.get(sub.parentScopeId);
      if (!parent) {
        parent = { id: sub.parentScopeId, name: sub.parentScopeName ?? sub.parentScopeId, scope: null, subScopes: [] };
        byId.set(parent.id, parent);
      }
      parent.subScopes.push(sub);
    }
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
  });

  /** The picked top-level scope option. */
  readonly pickedScope = computed(() => {
    const id = this.value().scopeId;
    return id ? this.scopeOptions().find(o => o.id === id) ?? null : null;
  });

  /** The Sub-scope dropdown's options: closable sub-scopes of the picked scope. */
  readonly subScopeOptions = computed(() => this.pickedScope()?.subScopes ?? []);

  /** The picked scope can't be closed itself, so a sub-scope must be picked. */
  readonly subScopeRequired = computed(() => !!this.pickedScope() && !this.pickedScope()!.scope);

  private readonly enableEffect = effect(() => {
    const v = this.value();
    const c = this.form.controls;
    const toggle = (ctrl: AbstractControl, on: boolean) => {
      if (on && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!on && ctrl.enabled) ctrl.disable({ emitEvent: false });
    };
    // Review mode: the scope under review can't be changed.
    if (this.isReview) {
      for (const level of [...SCOPE_CLOSURE_ORG_LEVELS, 'scopeId', 'subScopeId'] as const) toggle(c[level], false);
      return;
    }
    toggle(c.division,    !!v.company);
    toggle(c.subDivision, this.divisionDone() && this.subDivisionOptions().length > 0);
    toggle(c.scopeId,     this.subDivisionDone());
    toggle(c.subScopeId,  !!v.scopeId && this.subScopeOptions().length > 0);
  });

  /**
   * The scope being closed: the picked sub-scope, or else the picked top-level
   * scope. In review mode it is always the scope under review.
   */
  readonly selectedScope = computed(() => {
    const v = this.value();
    const id = v.subScopeId ?? v.scopeId;
    return id ? this.closableScopes.find(s => s.id === id) ?? null : null;
  });

  readonly subScopePlaceholder = computed(() =>
    !this.value().scopeId ? this.placeholders.ScopeFirst
      : !this.subScopeOptions().length ? this.placeholders.NoSubScopes
        : this.subScopeRequired() ? this.placeholders.SubScopeRequired
          : this.placeholders.SubScope);

  readonly divisionPlaceholder = computed(() =>
    this.value().company ? this.placeholders.Division : this.placeholders.CompanyFirst);
  readonly subDivisionPlaceholder = computed(() =>
    !this.divisionDone() ? this.placeholders.DivisionFirst
      : this.subDivisionOptions().length ? this.placeholders.SubDivision : this.placeholders.NoSubDivisions);
  readonly scopePlaceholder = computed(() =>
    this.subDivisionDone() ? this.placeholders.Scope : this.placeholders.SubDivisionFirst);

  readonly isCompletion       = computed(() => COMPLETION_SCOPE_CLOSURE_TYPES.includes(this.closureType() as ScopeClosureType));
  readonly isPartial          = computed(() => this.closureType() === ScopeClosureTypes.PartiallyCompleted);
  readonly isCancelled        = computed(() => this.closureType() === ScopeClosureTypes.Cancelled);
  readonly isSuperseded       = computed(() => this.closureType() === ScopeClosureTypes.Superseded);
  readonly coverageNoteLength = computed(() => this.value().coverageNote?.length ?? 0);

  /**
   * Scopes that can replace the selected one (Superseded): open scopes in the
   * same Company → Division (any sub-division), excluding the scope itself and
   * its own sub-scopes, which would be closed along with it.
   */
  readonly supersedeOptions = computed(() => {
    const s = this.selectedScope();
    if (!s) return [];
    const excluded = new Set([s.id, ...s.openSubScopeIds]);
    return this.closableScopes.filter(o =>
      !excluded.has(o.id) && o.company === s.company && o.division === s.division);
  });
  readonly evidenceRequired   = computed(() => EVIDENCE_REQUIRED_SCOPE_CLOSURE_TYPES.includes(this.closureType() as ScopeClosureType));
  readonly remarksLength      = computed(() => this.value().remarks?.length ?? 0);
  readonly limitationsLength  = computed(() => this.value().limitations?.length ?? 0);

  /** Warning shown when the scope still has open jobs / tasks / sub-scopes / findings. */
  readonly openWorkNote = computed(() => {
    const s = this.selectedScope();
    if (!s) return null;
    const openJobs = this.openJobCount(s);
    if (!openJobs && !s.openTasks && !s.openSubScopeIds.length && !s.openFindings) return null;
    return scopeClosureOpenWorkNote(openJobs, s.openTasks, s.openSubScopeIds.length, s.openFindings);
  });

  /**
   * Open tasks on the selected scope: the scope's own count, or the open tasks
   * across its jobs, whichever is higher.
   */
  readonly openTaskCount = computed(() => {
    const s = this.selectedScope();
    if (!s) return 0;
    const jobTasks = s.jobs.reduce(
      (n, j) => n + j.tasks.filter(t => t.status !== ScopeJobTaskStatuses.Completed).length, 0);
    return Math.max(s.openTasks, jobTasks);
  });

  /** Linked risks of the selected scope that are still open (not closed / deactivated). */
  readonly openRiskCount = computed(() => (this.selectedScope()?.risks ?? []).filter(r => r.isOpen).length);

  /**
   * Reasons the selected scope cannot be closed, or null when it can: open
   * tasks, open sub-scopes, or open risks linked to it in the Risk Register.
   */
  readonly closeBlockedNote = computed(() => {
    const s = this.selectedScope();
    if (!s) return null;
    const tasks = this.openTaskCount();
    const subScopes = s.openSubScopeIds.length;
    const risks = this.openRiskCount();
    const notes: string[] = [];
    if (tasks || subScopes) notes.push(scopeClosureBlockedNote(tasks, subScopes));
    if (risks) notes.push(scopeClosureRisksBlockedNote(risks));
    return notes.length ? notes.join(' ') : null;
  });

  // ── Scope jobs ──────────────────────────────────────────────────────────
  /** Status filter on the selected scope's job list (null = all). */
  readonly jobStatusFilter = signal<ScopeJobStatus | null>(null);

  /** Per-status job counts for the selected scope, in the Scope Jobs status order. */
  readonly jobStatusCounts = computed(() => {
    const jobs = this.selectedScope()?.jobs ?? [];
    return SCOPE_JOB_STATUS_OPTIONS.map(o => ({
      status: o.value,
      label: o.label,
      count: jobs.filter(j => j.status === o.value).length,
    }));
  });

  readonly visibleJobs = computed(() => {
    const jobs = this.selectedScope()?.jobs ?? [];
    const filter = this.jobStatusFilter();
    return filter ? jobs.filter(j => j.status === filter) : jobs;
  });

  /** Jobs not completed yet. */
  openJobCount(s: ScopeClosureCandidate): number {
    return s.jobs.filter(j => j.status !== ScopeJobStatuses.Completed).length;
  }

  /** Ids of the job rows currently expanded to show their tasks. */
  readonly expandedJobIds = signal<ReadonlySet<string>>(new Set());

  isJobExpanded(id: string): boolean { return this.expandedJobIds().has(id); }

  toggleJob(id: string): void {
    this.expandedJobIds.update(cur => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  completedTaskCount(job: ScopeClosureJob): number {
    return job.tasks.filter(t => t.status === ScopeJobTaskStatuses.Completed).length;
  }

  taskStatusLabel(status: ScopeTaskStatus): string { return SCOPE_JOB_TASK_STATUS_LABELS[status] ?? status; }
  taskStatusSeverity(status: ScopeTaskStatus): ScopeJobTagSeverity { return JOB_TASK_STATUS_SEVERITY[status]; }

  toggleJobStatusFilter(status: ScopeJobStatus): void {
    this.jobStatusFilter.update(cur => (cur === status ? null : status));
  }

  jobStatusLabel(status: ScopeJobStatus): string { return SCOPE_JOB_STATUS_LABELS[status] ?? status; }
  jobStatusSeverity(status: ScopeJobStatus) { return SCOPE_JOB_STATUS_SEVERITY[status]; }

  readonly evidence = signal<File[]>([]);
  submitted = false;

  ngOnInit(): void {
    this.syncConditionalValidators(this.form.controls.closureType.value as ScopeClosureType);
    this.form.controls.closureType.valueChanges.subscribe(v => this.syncConditionalValidators(v as ScopeClosureType));

    // Changing a level clears every level below it, down to the sub-scope.
    const cascade = [...SCOPE_CLOSURE_ORG_LEVELS, 'scopeId', 'subScopeId'] as const;
    cascade.slice(0, -1).forEach((level, i) => {
      this.form.controls[level].valueChanges.subscribe(() => {
        for (const below of cascade.slice(i + 1)) this.form.controls[below].setValue(null, { emitEvent: false });
      });
    });

    // A different scope / sub-scope starts with its full job list.
    for (const ctrl of [this.form.controls.scopeId, this.form.controls.subScopeId]) {
      ctrl.valueChanges.subscribe(() => {
        this.jobStatusFilter.set(null);
        this.expandedJobIds.set(new Set());
        // The replacing scope must be picked again for a different scope.
        this.form.controls.supersededById.setValue(null, { emitEvent: false });
      });
    }

    // Row action: pre-fill the whole path, top level first so each reset fires before its own value is set.
    // A sub-scope pre-fills its parent as the Scope and itself as the Sub-scope.
    const pre = this.closableScopes.find(s => s.id === this.data.selectedId);
    if (pre) {
      const isSub = pre.scopeLevel === ScopeLevels.SubScope && !!pre.parentScopeId;
      this.form.patchValue({
        company:     pre.company,
        division:    pre.division,
        subDivision: pre.subDivision || null,
        scopeId:     isSub ? pre.parentScopeId! : pre.id,
        subScopeId:  isSub ? pre.id : null,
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
    // Company → … → Scope cascade above and clear the scope.
    if (this.readOnly) this.form.disable({ emitEvent: false });
  }

  /** The closure fields tracked for review changes. */
  private closureValues(): Record<string, unknown> {
    const v = this.form.getRawValue() as Record<string, unknown>;
    return Object.fromEntries(Object.keys(REVIEW_TRACKED_FIELDS).map(k => [k, v[k]]));
  }

  /** Required fields change with the closure type. */
  private syncConditionalValidators(type: ScopeClosureType): void {
    const c = this.form.controls;
    const set = (ctrl: AbstractControl, required: boolean, extra: ValidatorFn[] = []) => {
      ctrl.setValidators(required ? [Validators.required, ...extra] : null);
      if (!required) ctrl.reset(null, { emitEvent: false });
      ctrl.updateValueAndValidity({ emitEvent: false });
    };
    const completion = COMPLETION_SCOPE_CLOSURE_TYPES.includes(type);
    set(c.completedOn, completion);
    set(c.conclusion,  completion);
    set(c.limitations, type === ScopeClosureTypes.PartiallyCompleted, [Validators.maxLength(SCOPE_CLOSURE_LIMITS.LimitationsMax)]);
    set(c.approvedBy,  type === ScopeClosureTypes.Cancelled);
    set(c.supersededById, type === ScopeClosureTypes.Superseded);
    // Optional, but length-limited while shown.
    c.coverageNote.setValidators(type === ScopeClosureTypes.Superseded
      ? [Validators.maxLength(SCOPE_CLOSURE_LIMITS.CoverageNoteMax)] : null);
    if (type !== ScopeClosureTypes.Superseded) c.coverageNote.reset(null, { emitEvent: false });
    c.coverageNote.updateValueAndValidity({ emitEvent: false });
  }

  // ── Selection helpers ───────────────────────────────────────────────────
  isClosureType(v: ScopeClosureType): boolean { return this.closureType() === v; }

  setClosureType(v: ScopeClosureType): void {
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
  statusLabel(status: string): string { return SCOPE_STATUS_LABELS[status] ?? status; }

  statusSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    return SCOPE_WORKFLOW_STATUS_SEVERITY[status] ?? SCOPE_WORKFLOW_STATUS_DEFAULT_SEVERITY;
  }

  initials(name?: string): string {
    return (name ?? '').split(' ').slice(0, FINDING_INITIALS_WORD_COUNT).map(w => w[0] ?? '').join('').toUpperCase();
  }

  // ── Actions ─────────────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    this.form.markAllAsTouched();
    if (this.closeBlockedNote()) return;
    if (this.form.invalid || this.evidenceInvalid || !this.selectedScope()) {
      focusFirstInvalid(this.host.nativeElement, this.injector);
      return;
    }
    this.drawerRef.close(this.buildResult());
  }

  /**
   * Review mode. Approving needs a valid closure that isn't blocked by open
   * work (the reviewer's edits are saved); rejecting only needs comments.
   */
  onReview(action: ClosureReviewAction): void {
    this.submitted = true;
    const commentsValid = this.reviewState.validateComments(action);
    if (action === ClosureReviewActions.Approve) {
      this.form.markAllAsTouched();
      if (this.closeBlockedNote()) return;
      if (this.form.invalid || this.evidenceInvalid || !commentsValid) {
        focusFirstInvalid(this.host.nativeElement, this.injector);
        return;
      }
    } else if (!commentsValid) {
      focusFirstInvalid(this.host.nativeElement, this.injector);
      return;
    }
    this.drawerRef.close({
      ...this.buildResult(),
      review: this.reviewState.outcome(action, this.currentUser.fullName, this.closureValues(), REVIEW_TRACKED_FIELDS, this.evidence()),
    });
  }

  private buildResult(): ScopeClosureResult {
    const v = this.form.getRawValue();
    const scope = this.selectedScope();
    const approver = this.userOptions().find(u => u.id === v.approvedBy);
    const replacement = this.closableScopes.find(o => o.id === v.supersededById);
    return {
      type:             SCOPE_CLOSURE_RESULT_TYPE,
      scopeId:          scope!.id,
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
