import { Component, computed, inject, OnInit } from '@angular/core';
import { DRAWER_DATA, DrawerRef } from '../../../../shared/components/right-drawer-host/helper/drawer-ref';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FINDING_CURRENT_USER_OWNER } from '@/app/features/audits/audit-execution/findings/constants/findings.constants';
import { toSignal } from '@angular/core/rxjs-interop';
import { UserService } from '@/app/features/user/users/services/users.service';
import type { FindingOwner } from '@/app/features/audits/audit-execution/findings/services/audit-finding.service';
import { ownerInitials, ownerTone } from '@/app/features/audits/audit-execution/findings/utils/owner-display';
import type { OwnerOption } from '@/app/features/audits/audit-execution/findings/manage/findings.component';
import { firstErrorMessage } from '@/app/shared/services/form-validators.service';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { ButtonModule } from 'primeng/button';
import { TextareaModule } from 'primeng/textarea';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { FINDING_SEVERITY_OPTIONS } from '../../audit-execution/findings/constants/findings-labels.constants';
import { FOLLOWUP_DRAWER_HEADERS, FOLLOWUP_FIELD_LABELS, FOLLOWUP_SUBMIT_LABELS } from '../constants/follow-up-closure.constants';

export type FollowupDrawerMode = 'create' | 'edit' | 'review';

/** Submission details shown at the bottom of the drawer in review mode. */
export interface FollowupReviewContext {
  submittedBy: string;
  submittedAt: Date;
}

export interface AddFollowupDrawerData {
  existing?: Partial<FollowupFormModel> & { id?: string };
  mode?: FollowupDrawerMode;
  /** Required in review mode: the request being reviewed. */
  review?: FollowupReviewContext;
  /**
   * Option for `existing.finding` when it isn't one of the drawer's own
   * finding options (e.g. a real finding id from a review request).
   */
  findingOption?: Option;
}

export type FollowupReviewDecision = 'approve' | 'reject';

/** The reviewer's decision, returned in review mode. */
export interface FollowupReviewOutcome {
  action: FollowupReviewDecision;
  comments: string;
  reviewedBy: string;
  reviewedAt: Date;
}

export interface FollowupFormModel {
  title: string;
  description?: string;
  finding?: string;
  severity?: string;
  recommendation?:string;
  startDate?: Date | null;
  endDate?: Date | null;
  /** Id of the user responsible for the follow-up (Owner dropdown). */
  ownerId?: string;
  /** Resolved owner record for `ownerId` — filled in on submit. */
  owner?: FindingOwner;
}

export interface AddFollowupResult {
  mode: FollowupDrawerMode;
  followupId?: string;
  form: FollowupFormModel;
  /** Review mode only. On approval `form` holds the reviewer's (possibly edited) values. */
  review?: FollowupReviewOutcome;
}

/** Max length of the reviewer's comments. */
const REVIEW_COMMENTS_MAX = 1000;

export interface Option {
  label: string;
  value: string;
}

@Component({
  selector: 'app-add-followup',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    ButtonModule,
    TextareaModule,
  
    DrawIconComponent,],
  templateUrl: './follow-up.component.html',
  styleUrl: './follow-up.component.scss'
})
export class AddFollowupComponent implements OnInit {
  private readonly fb         = inject(FormBuilder);
  private readonly drawerRef  = inject(DrawerRef) as DrawerRef<AddFollowupResult, AddFollowupDrawerData>;
  private readonly drawerData = inject(DRAWER_DATA, { optional: true }) as AddFollowupDrawerData | null;
  private readonly userService = inject(UserService);

  /** All (non-deleted) users — source for the Owner dropdown. */
  private readonly users = toSignal(this.userService.getAll(), { initialValue: [] });

  /**
   * Owner dropdown options (same shape as the Findings drawer). `label` is
   * "Name — Designation" so the search box matches on either.
   */
  readonly ownerOptions = computed<OwnerOption[]>(() =>
    this.users()
      .map(u => ({
        label: u.designation ? `${u.fullName} — ${u.designation}` : u.fullName,
        value: u.id,
        name: u.fullName,
        designation: u.designation,
        role: u.role,
        initials: ownerInitials(u.fullName),
        tone: ownerTone(u.fullName),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );

  readonly mode: FollowupDrawerMode = this.drawerData?.mode ?? 'create';
  readonly isEdit = this.mode === 'edit';
  readonly isReview = this.mode === 'review' && !!this.drawerData?.review;
  readonly reviewContext = this.drawerData?.review;

  /** Reviewer's comments: optional to approve, required to reject. */
  readonly reviewComments = new FormControl('', {
    nonNullable: true,
    validators: Validators.maxLength(REVIEW_COMMENTS_MAX),
  });
  readonly reviewCommentsMax = REVIEW_COMMENTS_MAX;

  readonly form = this.fb.group({
    title:       ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(1000)]],
    finding:     ['', [Validators.required]],
    severity:    ['', [Validators.required]],
    recommendation:[''],
    startDate:   [null as Date | null, [Validators.required]],
    endDate:     [null as Date | null, [Validators.required]],
     company:       [''], branch: [''], department: [''],
    ownerId:     ['', [Validators.required]],
  });
 readonly companyOptions: Option[] = [
      { label: 'Crowe UAE', value: 'crowe_uae' }, { label: 'Crowe Oman', value: 'crowe_oman' },
      { label: 'Crowe Saudi Arabia', value: 'crowe_saudi' }, { label: 'Crowe Qatar', value: 'crowe_qatar' },
    ];
    readonly branchOptions: Option[] = [
      { label: 'Dubai', value: 'dubai' }, { label: 'Abu Dhabi', value: 'abu_dhabi' },
      { label: 'Sharjah', value: 'sharjah' }, { label: 'Al Ain', value: 'al_ain' },
    ];
    readonly departmentOptions: Option[] = [
      { label: 'Internal Audit', value: 'internal_audit' }, { label: 'External Audit', value: 'external_audit' },
      { label: 'Regulatory', value: 'regulatory' }, { label: 'Risk Management', value: 'risk_management' },
      { label: 'IT', value: 'it' },
    ];
  readonly findingOptions: Option[] = [
    { label: 'Missing access controls',       value: 'missing_access_controls'   },
    { label: 'Unencrypted data at rest',      value: 'unencrypted_data'          },
    { label: 'Segregation of duties gap',     value: 'sod_gap'                   },
    { label: 'Outdated patch management',     value: 'patch_management'          },
    { label: 'Inadequate backup procedures',  value: 'backup_procedures'         },
  ];
readonly recommendationOptions: Option[] = [
    { label: 'Missing access controls',       value: 'missing_access_controls'   },
    { label: 'Unencrypted data at rest',      value: 'unencrypted_data'          },
    { label: 'Segregation of duties gap',     value: 'sod_gap'                   },
    { label: 'Outdated patch management',     value: 'patch_management'          },
    { label: 'Inadequate backup procedures',  value: 'backup_procedures'         },
  ];
  readonly severityOptions = FINDING_SEVERITY_OPTIONS;

  ngOnInit(): void {
    const findingOption = this.drawerData?.findingOption;
    if (findingOption && !this.findingOptions.some(o => o.value === findingOption.value)) {
      this.findingOptions.unshift(findingOption);
    }
    if (this.drawerData?.existing) {
      this.form.patchValue(this.drawerData.existing);
    }

    // End date must be >= start date
    this.form.get('startDate')!.valueChanges.subscribe(() => {
      this.form.get('endDate')!.updateValueAndValidity();
    });
  }

  onCancel(): void {
    this.drawerRef.close(null);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.drawerRef.close({
      mode: this.mode,
      followupId: this.drawerData?.existing?.id,
      form: this.formValue(),
    });
  }

  /**
   * Review mode. Approving validates the follow-up (the reviewer may have
   * corrected it) and returns the edited values; rejecting needs comments
   * and returns the follow-up as submitted.
   */
  onReview(action: FollowupReviewDecision): void {
    this.reviewComments.setValidators(action === 'reject'
      ? [Validators.required, Validators.maxLength(REVIEW_COMMENTS_MAX)]
      : Validators.maxLength(REVIEW_COMMENTS_MAX));
    this.reviewComments.updateValueAndValidity();
    this.reviewComments.markAsTouched();

    const formOk = action === 'reject' || this.form.valid;
    if (!formOk) this.form.markAllAsTouched();
    if (!formOk || this.reviewComments.invalid) return;

    this.drawerRef.close({
      mode: this.mode,
      followupId: this.drawerData?.existing?.id,
      form: this.formValue(),
      review: {
        action,
        comments: this.reviewComments.value.trim(),
        reviewedBy: FINDING_CURRENT_USER_OWNER.fullName,
        reviewedAt: new Date(),
      },
    });
  }

  reviewCommentsInvalid(): boolean {
    return this.reviewComments.touched && this.reviewComments.invalid;
  }

  /** Form values plus the resolved owner record. */
  private formValue(): FollowupFormModel {
    const ownerUser = this.users().find(u => u.id === this.form.controls.ownerId.value);
    const owner: FindingOwner | undefined = ownerUser
      ? { id: ownerUser.id, fullName: ownerUser.fullName, avatarUrl: ownerUser.avatarUrl }
      : undefined;
    return { ...(this.form.getRawValue() as FollowupFormModel), owner };
  }

  isInvalid(path: string): boolean {
    const ctrl = this.form.get(path);
    return !!ctrl && ctrl.touched && ctrl.invalid;
  }

  getError(path: string): string | null {
    const ctrl = this.form.get(path);
    if (!ctrl || !ctrl.touched) return null;

    const field = FOLLOWUP_FIELD_LABELS[path as keyof typeof FOLLOWUP_FIELD_LABELS];
    return firstErrorMessage(ctrl.errors, field);
  }

  get minEndDate(): Date | null {
    return this.form.get('startDate')!.value;
  }

  get headerTitle(): string {
    if (this.isReview) { return FOLLOWUP_DRAWER_HEADERS.Review.Title; }
    return this.isEdit ? FOLLOWUP_DRAWER_HEADERS.Edit.Title : FOLLOWUP_DRAWER_HEADERS.Create.Title;
  }

  get headerSubtitle(): string {
    if (this.isReview) { return FOLLOWUP_DRAWER_HEADERS.Review.Subtitle; }
    return this.isEdit ? FOLLOWUP_DRAWER_HEADERS.Edit.Subtitle : FOLLOWUP_DRAWER_HEADERS.Create.Subtitle;
  }

  get submitLabel(): string {
    return this.isEdit ? FOLLOWUP_SUBMIT_LABELS.Edit : FOLLOWUP_SUBMIT_LABELS.Create;
  }
}