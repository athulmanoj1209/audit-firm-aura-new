import { Component, OnInit, OnDestroy, inject, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Subscription } from 'rxjs';

import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { FileUploadModule } from 'primeng/fileupload';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { TabsModule } from 'primeng/tabs';
import { PanelModule } from 'primeng/panel';

import { QuestionareSection } from '@/app/features/audits/audit-execution/rfi/com/questionare-section/questionare-section.component';
import type { EnrichedRFI } from '@/app/features/audits/audit-execution/rfi/models/rfi-list.model';
import { DrawerRef, DRAWER_DATA } from '@/app/shared/components/right-drawer-host/helper/drawer-ref';
import { submitStaticRfiResponse } from '@/app/features/audits/audit-execution/rfi/rfi-static-data';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import type { RfiClientDrawerData, UploadedFileEntry, StaticDoc } from '../models/rfi-client.model';
import {
  RFI_DOCUMENT_UPLOAD,
  RFI_DRAWER,
  RFI_REFERENCE_DOCS,
  RfiResponseStatuses,
  RfiStatuses,
} from '@/app/features/audits/audit-execution/rfi/constants/rfi.constants';
import {
  RFI_RESPONSE_STATUS_DEFAULT_SEVERITY,
  RFI_RESPONSE_STATUS_SEVERITY,
  RFI_STATUS_DEFAULT_SEVERITY,
  type TagSeverity,
} from '@/app/features/audits/audit-execution/rfi/constants/rfi-labels.constants';
import {
  RFI_CLIENT_DRAWER,
  RFI_CLIENT_IN_PROGRESS_STATUS,
  RFI_CLIENT_TABS,
  RfiClientResponseModes,
  type RfiClientResponseMode,
} from '../constants/rfi-client.constants';
import { RFI_CLIENT_DOCUMENT_LABELS, RFI_CLIENT_LABELS, RFI_CLIENT_RESPONSE_STATUS_LABELS, RFI_CLIENT_STATUS_LABELS, RFI_CLIENT_STATUS_SEVERITY, rfiClientAnswersRequiredMessage, rfiClientFileDescriptionPlaceholder, rfiClientFileTooLargeMessage, rfiClientInvalidFileTypeMessage, rfiClientQuestionCountLabel, rfiClientResponseHistoryMessage, rfiClientResponseNumberLabel } from '../constants/rfi-client-labels.constants';

@Component({
  selector: 'app-rfi-client',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    TabsModule,
    ButtonModule,
    CardModule,
    DividerModule,
    InputTextModule,
    MessageModule,
    PanelModule,
    TagModule,
    TextareaModule,
    FileUploadModule,
    ToastModule,
    TooltipModule,
    QuestionareSection,
    DrawIconComponent,
  ],
  providers: [MessageService],
  templateUrl: './rfi-client.component.html',
  styleUrl: './rfi-client.component.scss',
})
export class RfiClientComponent implements OnInit, OnDestroy {
  private readonly drawerRef = inject(DrawerRef);
  protected readonly data = inject(DRAWER_DATA, { optional: true }) as RfiClientDrawerData | null;

  rfi: EnrichedRFI = this.data!.rfi;
  currentUser: string = this.data?.currentUser ?? '';
  isViewOnly: boolean = this.data?.viewOnly ?? false;

  @ViewChild('questionareRef') questionareSection?: QuestionareSection;

  readonly RfiStatuses = RfiStatuses;
  readonly RfiClientResponseModes = RfiClientResponseModes;

  activeTabIndex: string | number | undefined = RFI_CLIENT_TABS.ViewRfi;
  responseMode: RfiClientResponseMode = RfiClientResponseModes.New;
  private readonly boundOnResize = (event: MouseEvent) => this.onResize(event);
  private readonly boundOnResizeEnd = () => this.onResizeEnd();
  private subs = new Subscription();

  readonly labels = RFI_CLIENT_LABELS;

  readonly closeLabel = this.labels.Close;
  readonly cancelLabel = this.labels.Cancel;
  readonly nextLabel = this.labels.Next;
  readonly backLabel = this.labels.Back;
  readonly submitResponseLabel = this.labels.SubmitResponse;
  readonly resubmitResponseLabel = this.labels.ResubmitResponse;
  readonly openDocumentLabel = this.labels.OpenDocument;
  readonly downloadDocumentLabel = this.labels.DownloadDocument;
  readonly removeLabel = this.labels.Remove;
  readonly chooseFilesLabel = this.labels.ChooseFiles;
  readonly pendingReviewLabel = this.labels.PendingReview;
  readonly acceptedLabel = this.labels.Accepted;
  readonly rejectedLabel = this.labels.Rejected;
  readonly awaitingReviewMessage = this.labels.AwaitingReview;
  readonly completedMessage = this.labels.CompletedMessage;
  readonly openNewTabLabel = this.labels.OpenNewTab;
  readonly downloadLabel = this.labels.Download;
  readonly optionalNotesPlaceholder = this.labels.OptionalNotesPlaceholder;
  readonly optionalContextPlaceholder = this.labels.OptionalContextPlaceholder;
  readonly noAnswerProvidedLabel = this.labels.NoAnswerProvided;
  readonly featureUnderDevelopmentMessage = this.labels.FeatureUnderDevelopment;

  responseForm!: FormGroup;
  responseSubmitted = false;
  responseFiles: UploadedFileEntry[] = [];

  staticDocs: StaticDoc[] = [
    {
      ...RFI_REFERENCE_DOCS.AuditTheory,
      description: RFI_CLIENT_DOCUMENT_LABELS.AuditTheoryDescription,
    },
    {
      ...RFI_REFERENCE_DOCS.AuraBrd,
      description: RFI_CLIENT_DOCUMENT_LABELS.AuraDescription,
    },
  ];

  readonly MAX_FILE_SIZE_MB = RFI_DOCUMENT_UPLOAD.MaxFileSizeMb;
  readonly ALLOWED_TYPES = RFI_DOCUMENT_UPLOAD.AllowedTypes;

  constructor(
    private fb: FormBuilder,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    this.buildResponseForm();
    this.responseMode = this.rfi.response ? RfiClientResponseModes.View : RfiClientResponseModes.New;
  }

  onResubmitResponse(): void {
    this.responseMode = RfiClientResponseModes.Resubmit;
    this.buildResponseForm();
  }

  onCancelResubmit(): void {
    this.responseMode = RfiClientResponseModes.View;
    this.buildResponseForm();
  }

  private buildResponseForm(): void {
    this.responseForm = this.fb.group({
      responseText: ['', Validators.required],
      explanationNotes: [''],
    });
    this.responseSubmitted = false;
    this.responseFiles = [];
  }

  isResponseFieldInvalid(name: string): boolean {
    const ctrl = this.responseForm.get(name);
    return !!(ctrl && ctrl.invalid && (this.responseSubmitted || ctrl.touched));
  }

  statusSeverity(status: string): TagSeverity {
    return RFI_CLIENT_STATUS_SEVERITY[status] ?? RFI_STATUS_DEFAULT_SEVERITY;
  }

  statusLabel(status: string): string {
    return RFI_CLIENT_STATUS_LABELS[status] ?? RFI_CLIENT_STATUS_LABELS[RfiStatuses.Pending];
  }

  responseSeverity(status: string): TagSeverity {
    return RFI_RESPONSE_STATUS_SEVERITY[status] ?? RFI_RESPONSE_STATUS_DEFAULT_SEVERITY;
  }

  responseStatusLabel(status: string): string {
    return RFI_CLIENT_RESPONSE_STATUS_LABELS[status] ?? this.labels.PendingReview;
  }

  onResponseFileSelect(event: { files: File[] }): void {
    for (const file of event.files) {
      if (!this.ALLOWED_TYPES.includes(file.type)) {
        this.messageService.add({
          severity: 'warn', 
          summary: this.labels.InvalidFileType,
          detail: this.invalidFileTypeMessage(file.name),
        });
        continue;
      }
      if (file.size > this.MAX_FILE_SIZE_MB * 1024 * 1024) {
        this.messageService.add({
          severity: 'warn', 
          summary: this.labels.FileTooLarge,
          detail: this.fileTooLargeMessage(file.name),
        });
        continue;
      }
      const alreadyAdded = this.responseFiles.some(
        e => e.file.name === file.name && e.file.size === file.size
      );
      if (!alreadyAdded) {
        this.responseFiles.push({ file, description: '' });
      }
    }
  }

  questionCountLabel(count: number): string {
    return rfiClientQuestionCountLabel(count);
  }

  fileDescriptionPlaceholder(fileName: string): string {
    return rfiClientFileDescriptionPlaceholder(fileName);
  }
  responseNumberLabel(index: number): string {
    return rfiClientResponseNumberLabel(index);
  }

  responseHistoryMessage(count: number): string {
    return rfiClientResponseHistoryMessage(count);
  }

  private invalidFileTypeMessage(fileName: string): string {
    return rfiClientInvalidFileTypeMessage(fileName);
  }

  private fileTooLargeMessage(fileName: string): string {
    return rfiClientFileTooLargeMessage(fileName);
  }

  private answersRequiredMessage(count: number): string {
    return rfiClientAnswersRequiredMessage(count);
  }

  private responseSuccessMessage(isResend: boolean): {
    summary: string;
    detail: string;
  } {
    return isResend
      ? {
        summary: this.labels.ResponseResent,
        detail: this.labels.ResponseResentMessage,
      }
      : {
        summary: this.labels.ResponseSubmitted,
        detail: this.labels.ResponseSubmittedMessage,
      };
  }

  removeResponseFile(index: number): void {
    this.responseFiles.splice(index, 1);
  }

  onEditResponse(): void {
    this.responseMode = RfiClientResponseModes.Edit;
    if (this.rfi?.response) {
      this.responseForm.patchValue({
        responseText: this.rfi.response.responseText,
        explanationNotes: this.rfi.response.explanationNotes ?? '',
      });
    }
  }

  onClearAndNewResponse(): void {
    this.responseMode = RfiClientResponseModes.New;
    this.buildResponseForm();
  }

  onCancelEdit(): void {
    this.responseMode = RfiClientResponseModes.View;
    this.buildResponseForm();
  }

  onNextToQuestionnaire(): void {
    this.responseSubmitted = true;
    this.responseForm.markAllAsTouched();

    if (this.responseForm.invalid) {
      this.messageService.add({
        severity: 'error', 
        summary: this.labels.ValidationError,
        detail: this.labels.ResponseRequired,
      });
      return;
    }

    this.activeTabIndex = RFI_CLIENT_TABS.Questionnaire;
    this.responseSubmitted = false;
  }

  onSubmitResponse(): void {
    // Validate questionnaire: every question must have an answer
    const rows = this.questionareSection?.rows ?? [];
    const questionsWithText = rows.filter(r => r.questionText.trim());
    const unanswered = questionsWithText.filter(r => !r.answerText.trim());

    if (questionsWithText.length > 0 && unanswered.length > 0) {
      this.messageService.add({
        severity: 'error', 
        summary: this.labels.AnswersRequired,
        detail: this.answersRequiredMessage(unanswered.length),
      });
      return;
    }

    this.responseSubmitted = true;
    this.responseForm.markAllAsTouched();

    if (this.responseForm.invalid) {
      this.messageService.add({
        severity: 'error', 
        summary: this.labels.ValidationError,
        detail: this.labels.ResponseRequired,
      });
      return;
    }

    const isResend = this.responseMode === RfiClientResponseModes.Edit || this.responseMode === RfiClientResponseModes.Resubmit;
    const questionnaireData = (this.questionareSection?.rows ?? []).map(r => ({
      question: r.questionText,
      answer: r.answerText,
      dueDate: r.dueDate,
    }));

    console.log(isResend ? 'Re-send Response Payload:' : 'New Response Payload:', {
      ...this.responseForm.value,
      responseFiles: this.responseFiles,
      rfiId: this.rfi?.id,
      questionnaire: questionnaireData,
    });

    // Persist into the shared RFI static data — moves the RFI to
    // 'under-review' and records the response + questionnaire answers, so
    // both rfi-list.component.html and rfi-client-list.component.html reflect it
    // immediately (they both read the same in-memory tree).
    submitStaticRfiResponse(
      this.rfi.id,
      {
        responseText: this.responseForm.value.responseText,
        explanationNotes: this.responseForm.value.explanationNotes || undefined,
        responseDocs: this.responseFiles.map(f => ({ name: f.file.name, url: '', description: f.description })),
        submittedAt: new Date().toISOString(),
      },
      questionnaireData,
    );

    const successMessage = this.responseSuccessMessage(isResend);

    this.messageService.add({
      severity: 'success',
      summary: successMessage.summary,
      detail: successMessage.detail,
    });

    this.onClose();
  }

  // These docs are served by the real backend (`http://localhost:5251/uploads/...`),
  // not through HttpClient, so the global error interceptor can't catch a failure
  // here — check reachability ourselves before opening/downloading.
  private async isDocReachable(url: string): Promise<boolean> {
    try {
      await fetch(url, { method: 'HEAD' });
      return true;
    } catch {
      return false;
    }
  }

  async openDoc(url: string): Promise<void> {
    if (!(await this.isDocReachable(url))) {
      this.messageService.add({ severity: 'warn', summary: '', detail: this.featureUnderDevelopmentMessage });
      return;
    }
    window.open(url, '_blank');
  }

  async downloadDoc(doc: StaticDoc): Promise<void> {
    if (!(await this.isDocReachable(doc.url))) {
      this.messageService.add({ severity: 'warn', summary: '', detail: this.featureUnderDevelopmentMessage });
      return;
    }
    const a = document.createElement('a');
    a.href = doc.url;
    a.download = doc.name;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024)        return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  resolveFileIcon(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase() ?? '';
    if (ext === 'pdf')                                       return 'pi pi-file-pdf';
    if (['doc', 'docx'].includes(ext))                       return 'pi pi-file-word';
    if (['xls', 'xlsx', 'csv'].includes(ext))                return 'pi pi-file-excel';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'pi pi-image';
    return 'pi pi-file';
  }

  onClose(): void {
    this.subs.unsubscribe();
    this.drawerRef.close(null);
  }

  onResizeStart(event: MouseEvent): void {
    event.preventDefault();
    document.addEventListener('mousemove', this.boundOnResize);
    document.addEventListener('mouseup', this.boundOnResizeEnd);
  }

  private onResize(event: MouseEvent): void {
    const newWidth = window.innerWidth - event.clientX;
    if (newWidth >= RFI_DRAWER.ResizeMinWidth && newWidth <= RFI_DRAWER.ResizeMaxWidth) {
      const panel = document.querySelector(RFI_CLIENT_DRAWER.PanelSelector) as HTMLElement | null;
      if (panel) panel.style.width = `${newWidth}px`;
    }
  }

  private onResizeEnd(): void {
    document.removeEventListener('mousemove', this.boundOnResize);
    document.removeEventListener('mouseup', this.boundOnResizeEnd);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    document.removeEventListener('mousemove', this.boundOnResize);
    document.removeEventListener('mouseup', this.boundOnResizeEnd);
  }
}
