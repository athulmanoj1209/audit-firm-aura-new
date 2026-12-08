import { Component, ElementRef, Injector, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { map, startWith } from 'rxjs/operators';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { TagModule } from 'primeng/tag';
import { FileUploadModule, FileSelectEvent } from 'primeng/fileupload';
import { DRAWER_DATA, DrawerRef } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { firstErrorMessage } from '@/app/shared/services/form-validators.service';
import { ClosureReviewPanelComponent } from '@/app/shared/components/closure-review/com/closure-review-panel.component';
import { ClosureReviewState } from '@/app/shared/components/closure-review/state/closure-review-state';
import {
  ClosureReviewActions,
  type ClosureReviewAction,
  type ClosureReviewContext,
  type ClosureReviewOutcome,
} from '@/app/shared/components/closure-review/models/closure-review.model';
import { focusFirstInvalid } from '@/app/shared/utils/focus-first-invalid';
import { FINDING_CURRENT_USER_OWNER } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { AuditPlanListStore } from '../../../audit-plan/services/audit-plan-list.store';
import { AuditPlanStatuses } from '../../../audit-plan/constants/audit-plan.constants';
import { AUDIT_PLAN_STATUS_LABELS } from '../../../audit-plan/constants/audit-plan-labels.constants';
import {
  ControlEffectiveness, Risk, RiskAssessmentSnapshot, RiskClosure, RiskClosureReason, RiskFile,
  applyClosure, buildAssessment, riskAssessment,
} from '../../models/risk.model';
import {
  RiskStatuses,
  RISK_CLOSURE_FIELD_LIMITS,
  RISK_CLOSURE_ORG_LEVELS,
  RISK_DOCUMENT_UPLOAD,
} from '../../constants/risk.constants';
import { DIVISION_STATIC_COMPANIES } from '@/app/features/audits/organization/divisions/division-static-data';
import { SUB_DIVISION_STATIC_COMPANIES } from '@/app/features/audits/organization/sub-divisions/sub-division-static-data';
import {
  RISK_CLOSURE_REASON_OPTIONS,
  RISK_CONTROL_EFFECTIVENESS_LABELS,
  RISK_CONTROL_EFFECTIVENESS_OPTIONS,
  RISK_OWNER_OPTIONS,
  RISK_RESIDUAL_LEVEL_LABELS,
  RISK_SCALE_OPTIONS,
  RISK_STATUS_LABELS,
  riskFileIcon,
} from '../../constants/risk-labels.constants';
import {
  RISK_CLOSE_MESSAGES,
  RISK_SUB_DIVISION_PLACEHOLDERS,
  riskClosureMatchCountLabel,
} from '../../constants/risk-messages.constants';
import { risksStore } from '../../risk-shared-data';
import { OrgRatingImpact, previewOrgRatings } from '../../services/risk-org-rating';

/** Data passed to the Close Risk drawer. */
export interface CloseRiskDrawerData {
  /** Risks the drawer can close (open / monitored); located via Company → Division → Sub-Division. */
  risks: Risk[];
  /** Pre-selects this risk (row action). Omit to pick it from the dropdowns (header button). */
  selectedId?: string;
  /** Opens the drawer in review mode for a closure request on `selectedId`. */
  review?: ClosureReviewContext;
  /** The closure as submitted (review mode). */
  prefill?: CloseRiskPrefill;
}

/** Closure values the drawer is opened with in review mode. */
export interface CloseRiskPrefill {
  reason:               RiskClosureReason;
  closureDate:          Date;
  closedBy:             string;
  remarks:              string;
  impact:               number;
  likelihood:           number;
  controlEffectiveness: ControlEffectiveness;
}

/**
 * Closure result: the closed risk's id plus its closure record. In review mode
 * `closure` is absent when the reviewer rejects an incomplete closure.
 */
export interface CloseRiskResult {
  riskId: string;
  closure?: RiskClosure;
  /** Present when the drawer was opened in review mode. */
  review?: ClosureReviewOutcome;
}

/** Closure fields tracked for the review's "changed by reviewer" list. */
const REVIEW_TRACKED_FIELDS: Record<string, string> = {
  reason:               $localize`:@@audit.risk.closureReason:Closure Reason`,
  closureDate:          $localize`:@@audit.risk.closureDate:Closure Date`,
  closedBy:             $localize`:@@audit.risk.closedBy:Closed By`,
  impact:               $localize`:@@audit.risk.impact:Impact`,
  likelihood:           $localize`:@@audit.risk.likelihood:Likelihood`,
  controlEffectiveness: $localize`:@@audit.risk.controlEffectiveness:Control Effectiveness`,
  remarks:              $localize`:@@audit.risk.closureRemarks:Closure Remarks`,
};

interface Option { label: string; value: string; }

type TagSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary';

/**
 * Close Risk right drawer.
 *
 * Same shape as the other closure drawers: locate the risk by
 * Company → Division → Sub-Division → Risk (its audit plan name and status
 * are shown for reference), then record the reason, evidence and final
 * assessment. The final control
 * effectiveness drives the division / sub-division risk rating
 * (services/risk-org-rating.ts), previewed in the drawer.
 *
 * Usage (parent):
 *   const ref = this.drawer.open<CloseRiskResult, CloseRiskDrawerData>(
 *     CloseRiskComponent, { width: RISK_DRAWER.CloseWidth, data: { risks, selectedId } });
 *   const result = await ref.afterClosed;   // CloseRiskResult | null
 */
@Component({
  selector: 'app-close-risk',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, SelectModule, DatePickerModule, TextareaModule, TagModule, FileUploadModule,
    DrawIconComponent, ClosureReviewPanelComponent,
  ],
  templateUrl: './close-risk.component.html',
  styleUrl: './close-risk.component.scss',
})
export class CloseRiskComponent implements OnInit {
  private readonly fb         = inject(FormBuilder);
  private readonly planStore  = inject(AuditPlanListStore);
  private readonly drawerRef  = inject(DrawerRef) as DrawerRef<CloseRiskResult, CloseRiskDrawerData>;
  private readonly drawerData = (inject(DRAWER_DATA, { optional: true }) ?? { risks: [] }) as CloseRiskDrawerData;
  private readonly host       = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector   = inject(Injector);

  // ── Review mode ─────────────────────────────────────────────────────────
  // Opened from the admin Closure Requests queue: the risk is fixed, the
  // closure details stay editable while pending, and the footer shows only
  // Approve / Reject. A reviewed request opens read-only.
  readonly reviewState   = new ClosureReviewState(this.drawerData.review);
  readonly isReview      = this.reviewState.isReview;
  readonly readOnly      = this.reviewState.readOnly;
  readonly ReviewActions = ClosureReviewActions;
  readonly currentUser   = FINDING_CURRENT_USER_OWNER;
  submitted = false;

  /**
   * Risks that can still be closed. In review mode the risk under review is
   * always included, so an already-approved (closed) request still opens.
   */
  readonly closableRisks: Risk[] = (this.drawerData.risks ?? []).filter(r =>
    r.status === RiskStatuses.Open || r.status === RiskStatuses.Monitored
    || (this.isReview && r.id === this.drawerData.selectedId));

  readonly evidence = signal<File[]>([]);

  // Exposed for the template.
  readonly messages             = RISK_CLOSE_MESSAGES;
  readonly matchCountLabel      = riskClosureMatchCountLabel;
  readonly reasonOptions        = RISK_CLOSURE_REASON_OPTIONS;
  readonly closedByOptions      = RISK_OWNER_OPTIONS;
  readonly effectivenessOptions = RISK_CONTROL_EFFECTIVENESS_OPTIONS;
  readonly scaleOptions         = RISK_SCALE_OPTIONS;
  readonly documentUpload       = RISK_DOCUMENT_UPLOAD;
  readonly remarksMax           = RISK_CLOSURE_FIELD_LIMITS.RemarksMax;
  readonly today                = new Date();

  readonly form = this.fb.group({
    // Locate the risk: Company → Division → Sub-Division → Risk.
    company:     this.fb.control<string | null>(null, Validators.required),
    division:    this.fb.control<string | null>({ value: null, disabled: true }, Validators.required),
    // Optional: risks can be noted at division level or at sub-division level.
    subDivision: this.fb.control<string | null>({ value: null, disabled: true }),
    riskId:      this.fb.control<string | null>({ value: null, disabled: true }, Validators.required),
    // Closure details.
    reason:      this.fb.control<RiskClosureReason | null>(null, Validators.required),
    closureDate: this.fb.control<Date | null>(new Date(), Validators.required),
    closedBy:    this.fb.control<string | null>(null, Validators.required),
    remarks:     this.fb.control('', [
      Validators.required,
      Validators.maxLength(RISK_CLOSURE_FIELD_LIMITS.RemarksMax),
    ]),
    /** Final assessment at closure — drives the division / sub-division rating. */
    assessment: this.fb.group({
      impact:     this.fb.control<number | null>(null, Validators.required),
      likelihood: this.fb.control<number | null>(null, Validators.required),
      // Left empty on purpose so the closer consciously records effectiveness at closure.
      controlEffectiveness: this.fb.control<ControlEffectiveness | null>(null, Validators.required),
    }),
  });

  /** Whole form value (including disabled controls), re-read on every change. */
  readonly value = toSignal(
    this.form.valueChanges.pipe(startWith(null), map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  /* ── Locate risk: org cascade ──────────────────────────────────── */
  // Company → Division → Sub-Division options come from the static org rosters
  // the Division / Sub-Division pages and the other closure drawers use:
  // companies + divisions from division-static-data.ts, sub-divisions from
  // sub-division-static-data.ts (both already switch seed by CLIENT_MODE).
  // Values are the display names, since Risk.company / division / subDivision
  // are names.

  private static toOptions(names: string[]): Option[] {
    return [...new Set(names)].sort((a, b) => a.localeCompare(b)).map(n => ({ label: n, value: n }));
  }

  private readonly selectedCompany = computed(() =>
    DIVISION_STATIC_COMPANIES.find(c => c.companyName === this.value().company));

  /** The picked division's org record. */
  private readonly selectedDivision = computed(() =>
    this.selectedCompany()?.divisions.find(d => d.divisionName === this.value().division));

  readonly companyOptions = computed(() =>
    CloseRiskComponent.toOptions(DIVISION_STATIC_COMPANIES.map(c => c.companyName)));

  readonly divisionOptions = computed(() =>
    CloseRiskComponent.toOptions(this.selectedCompany()?.divisions.map(d => d.divisionName) ?? []));

  /** False when the picked division is flagged `hasSubDivision: false` — Sub-Division is then skipped. */
  readonly divisionHasSubDivision = computed(() => this.selectedDivision()?.hasSubDivision !== false);

  readonly subDivisionOptions = computed(() => {
    const company = this.selectedCompany();
    const division = this.selectedDivision();
    if (!company || !division || division.hasSubDivision === false) return [];
    const subDivisions = SUB_DIVISION_STATIC_COMPANIES
      .find(c => c.id === company.id)?.divisions
      .find(d => d.divisionCode === division.divisionCode)?.subDivisions ?? [];
    return CloseRiskComponent.toOptions(subDivisions.map(s => s.subDivisionName));
  });

  /**
   * Risks can be noted at division or sub-division level, so the Risk
   * dropdown opens as soon as a division is picked; Sub-Division only narrows it.
   */
  private readonly locationDone = computed(() => !!this.value().division);

  /**
   * Closable risks under the picked Company → Division — every risk in the
   * division (division- and sub-division-level), or only the picked
   * sub-division's risks once one is chosen.
   */
  readonly matchingRisks = computed(() => {
    if (!this.locationDone()) return [];
    const v = this.value();
    return this.closableRisks
      .filter(r => r.company === v.company && r.division === v.division && (!v.subDivision || r.subDivision === v.subDivision))
      .sort((a, b) => a.id.localeCompare(b.id));
  });

  readonly divisionPlaceholder = computed(() =>
    this.value().company ? this.messages.DivisionPlaceholder : this.messages.CompanyFirst);
  readonly subDivisionPlaceholder = computed(() =>
    !this.value().division ? this.messages.DivisionFirst
      : this.divisionHasSubDivision() ? this.messages.SubDivisionPlaceholder : RISK_SUB_DIVISION_PLACEHOLDERS.None);
  readonly riskPlaceholder = computed(() =>
    this.locationDone() ? this.messages.RiskPlaceholder : this.messages.DivisionFirst);

  private readonly enableEffect = effect(() => {
    const v = this.value();
    const c = this.form.controls;
    const toggle = (ctrl: AbstractControl, on: boolean) => {
      if (on && ctrl.disabled) ctrl.enable({ emitEvent: false });
      if (!on && ctrl.enabled) ctrl.disable({ emitEvent: false });
    };
    // Review mode: the risk under review can't be changed.
    if (this.isReview) {
      for (const ctrl of [c.company, c.division, c.subDivision, c.riskId]) toggle(ctrl, false);
      return;
    }
    // A disabled control is skipped by validation, so a division without
    // sub-divisions doesn't leave Sub-Division required.
    toggle(c.division,    !!v.company);
    toggle(c.subDivision, !!v.division && this.divisionHasSubDivision());
    toggle(c.riskId,      this.locationDone());
  });

  /** The risk being closed. */
  readonly risk = computed(() => {
    const id = this.value().riskId;
    return id ? this.closableRisks.find(r => r.id === id) ?? null : null;
  });

  /** Earliest selectable closure date — the date the risk was identified. */
  readonly minClosureDate = computed(() => this.risk()?.dateIdentified ?? null);

  /* ── Audit plan (display only) ─────────────────────────────────── */
  /** The selected risk's audit plan (undefined when not linked / not found). */
  readonly auditPlan = computed(() => this.planStore.getById(this.risk()?.auditPlan));

  planStatusLabel(status: string): string {
    return AUDIT_PLAN_STATUS_LABELS[status as keyof typeof AUDIT_PLAN_STATUS_LABELS] ?? status;
  }

  planStatusSeverity(status: string): TagSeverity {
    switch (status) {
      case AuditPlanStatuses.Closed:
      case AuditPlanStatuses.Completed: return 'success';
      case AuditPlanStatuses.InProgress: return 'info';
      case AuditPlanStatuses.Cancelled:
      case AuditPlanStatuses.Overdue:   return 'danger';
      case AuditPlanStatuses.Draft:     return 'secondary';
      default:                          return 'warn';
    }
  }

  ngOnInit(): void {
    // Changing a level clears every level below it, down to the risk.
    const cascade = [...RISK_CLOSURE_ORG_LEVELS, 'riskId'] as const;
    cascade.slice(0, -1).forEach((level, i) => {
      this.form.controls[level].valueChanges.subscribe(() => {
        for (const below of cascade.slice(i + 1)) this.form.controls[below].setValue(null, { emitEvent: false });
      });
    });

    // A newly picked risk seeds the assessment and "Closed By" from its own values.
    // Looked up by the emitted id: the `value` signal only refreshes after this control's emit.
    this.form.controls.riskId.valueChanges.subscribe(id => {
      const r = this.closableRisks.find(x => x.id === id) ?? null;
      this.seedFromRisk(r);
      // Picked from the whole division → show the risk's own sub-division
      // (no emit, so the cascade doesn't clear the risk just chosen).
      const sub = this.form.controls.subDivision;
      if (r?.subDivision && !sub.value && sub.enabled) sub.setValue(r.subDivision, { emitEvent: false });
    });

    // Row action: pre-fill the whole path, top level first so each reset fires before its own value is set.
    const pre = this.closableRisks.find(r => r.id === this.drawerData.selectedId);
    if (pre) {
      this.form.controls.company.setValue(pre.company);
      this.form.controls.division.setValue(pre.division);
      if (this.divisionHasSubDivision() && pre.subDivision) this.form.controls.subDivision.setValue(pre.subDivision);
      this.form.controls.riskId.setValue(pre.id);
    }

    if (this.isReview) this.prefillForReview();
  }

  /** Fills the closure details as submitted, records them for change tracking, and locks a reviewed request. */
  private prefillForReview(): void {
    const p = this.drawerData.prefill;
    if (p) {
      this.form.patchValue({
        reason:      p.reason,
        closureDate: p.closureDate,
        closedBy:    p.closedBy,
        remarks:     p.remarks,
        assessment: {
          impact:               p.impact,
          likelihood:           p.likelihood,
          controlEffectiveness: p.controlEffectiveness,
        },
      });
    }
    this.reviewState.captureInitial(this.closureValues());
    // emitEvent: false, or each control's valueChanges would fire the
    // Company → … → Risk cascade above and clear the risk.
    if (this.readOnly) this.form.disable({ emitEvent: false });
  }

  /** The closure fields tracked for review changes (assessment flattened). */
  private closureValues(): Record<string, unknown> {
    const { assessment, ...rest } = this.form.getRawValue();
    const v: Record<string, unknown> = { ...rest, ...assessment };
    return Object.fromEntries(Object.keys(REVIEW_TRACKED_FIELDS).map(k => [k, v[k]]));
  }

  private seedFromRisk(r: Risk | null): void {
    this.form.controls.assessment.reset({
      impact: r?.impact ?? null,
      likelihood: r?.likelihood ?? null,
      controlEffectiveness: null,
    });
    this.form.controls.closedBy.setValue(r?.owner || null);
  }

  /* ── Final assessment & rating impact ──────────────────────────── */
  /** Scoring of the selected risk as it stands before closure. */
  readonly assessmentBefore = computed<RiskAssessmentSnapshot | null>(() => {
    const r = this.risk();
    return r ? riskAssessment(r) : null;
  });

  /** Final scoring from the assessment controls; null until they are complete. */
  readonly assessmentAfter = computed<RiskAssessmentSnapshot | null>(() => {
    const { impact, likelihood, controlEffectiveness } = this.value().assessment;
    if (!this.risk() || impact == null || likelihood == null || !controlEffectiveness) return null;
    return buildAssessment(impact, likelihood, controlEffectiveness);
  });

  /** Change in residual score after closure (negative = reduced). */
  readonly residualDelta = computed(() => {
    const after = this.assessmentAfter(), before = this.assessmentBefore();
    return after && before ? after.residualScore - before.residualScore : null;
  });

  /**
   * Division / sub-division rating as stored now vs. after this closure,
   * computed on the register with this risk closed at its final assessment.
   */
  readonly orgImpact = computed<OrgRatingImpact | null>(() => {
    const r = this.risk();
    const closure = this.buildClosure();
    if (!r || !closure) return null;
    const projected = risksStore().map(x => x.id === r.id ? applyClosure(x, closure) : x);
    return previewOrgRatings(projected, r);
  });

  /* ── Evidence files ────────────────────────────────────────────── */
  onFilesSelected(event: FileSelectEvent): void {
    const incoming = Array.from(event.files as FileList | File[]);
    const existing = new Set(this.evidence().map(f => `${f.name}_${f.size}`));
    this.evidence.update(list => [...list, ...incoming.filter(f => !existing.has(`${f.name}_${f.size}`))]);
  }

  removeFile(index: number): void {
    this.evidence.update(list => list.filter((_, i) => i !== index));
  }

  fileIcon(name: string): string {
    return riskFileIcon(name);
  }

  formatFileSize(bytes: number): string {
    if (!bytes) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  }

  /* ── Validation helpers ────────────────────────────────────────── */
  isInvalid(path: string): boolean {
    const c = this.form.get(path);
    return !!c && (c.touched || this.submitted) && c.invalid;
  }

  getError(path: string, field?: string): string | null {
    const c = this.form.get(path);
    if (!c || !c.touched) return null;
    return firstErrorMessage(c.errors, field);
  }

  remarksLength(): number {
    return this.value().remarks?.length ?? 0;
  }

  /* ── Labels ────────────────────────────────────────────────────── */
  levelLabel(level: string): string {
    return RISK_RESIDUAL_LEVEL_LABELS[level as Risk['residualLevel']] ?? level;
  }

  effectivenessLabel(a: RiskAssessmentSnapshot): string {
    return RISK_CONTROL_EFFECTIVENESS_LABELS[a.controlEffectiveness] ?? a.controlEffectiveness;
  }

  statusLabel(r: Risk): string {
    return RISK_STATUS_LABELS[r.status] ?? r.status;
  }

  /* ── Actions ───────────────────────────────────────────────────── */
  onCancel(): void {
    this.drawerRef.close(null);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    const r = this.risk();
    const closure = this.form.valid ? this.buildClosure() : null;
    if (!r || !closure) return;
    this.drawerRef.close({ riskId: r.id, closure });
  }

  /**
   * Review mode. Approving needs a valid closure (the reviewer's edits are
   * saved); rejecting only needs comments.
   */
  onReview(action: ClosureReviewAction): void {
    this.submitted = true;
    const commentsValid = this.reviewState.validateComments(action);
    const r = this.risk();
    if (action === ClosureReviewActions.Approve) {
      this.form.markAllAsTouched();
      if (this.form.invalid || !r || !this.buildClosure() || !commentsValid) {
        focusFirstInvalid(this.host.nativeElement, this.injector);
        return;
      }
    } else if (!commentsValid || !r) {
      focusFirstInvalid(this.host.nativeElement, this.injector);
      return;
    }
    this.drawerRef.close({
      riskId:  r.id,
      closure: this.buildClosure() ?? undefined,
      review:  this.reviewState.outcome(action, this.currentUser.fullName, this.closureValues(), REVIEW_TRACKED_FIELDS, this.evidence()),
    });
  }

  /** The closure as currently entered; null while risk, reason or assessment is incomplete. */
  private buildClosure(): RiskClosure | null {
    const r = this.risk();
    const before = this.assessmentBefore();
    const after = this.assessmentAfter();
    const v = this.value();
    if (!r || !before || !after || !v.reason) return null;

    const evidence: RiskFile[] = this.evidence().map(f => ({ name: f.name, size: f.size, file: f }));
    return {
      reason:           v.reason,
      closureDate:      v.closureDate ?? new Date(),
      closedBy:         v.closedBy ?? '',
      remarks:          (v.remarks ?? '').trim(),
      evidence,
      previousStatus:   r.status,
      assessmentBefore: before,
      assessmentAfter:  after,
    };
  }
}
