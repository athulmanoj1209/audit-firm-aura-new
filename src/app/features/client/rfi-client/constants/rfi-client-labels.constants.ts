/* ── Tag severities for client RFI values ─────────────────────────────────
 * Display text on this module is translated with $localize (i18n ids), so it
 * stays in the components; only the non-translated mappings live here.
 */

import {
  RFI_STATUS_SEVERITY,
  type TagSeverity,
} from '@/app/features/audits/audit-execution/rfi/constants/rfi-labels.constants';
import { RFI_CLIENT_IN_PROGRESS_STATUS } from './rfi-client.constants';
import { RfiResponseStatuses, RfiStatuses } from '@/app/features/audits/audit-execution/rfi/constants/rfi.constants';

/** Status badge colour on the client drawer — the RFI map plus the client-only 'in-progress'. */
export const RFI_CLIENT_STATUS_SEVERITY: Record<string, TagSeverity> = {
  ...RFI_STATUS_SEVERITY,
  [RFI_CLIENT_IN_PROGRESS_STATUS]: 'info',
};

export const RFI_CLIENT_LIST_LABELS = {
  CfoSubtitle: $localize`:@@client.rfiList.cfoSubtitle:View and respond to RFIs across all sub-divisions`,
  RfisEntity: $localize`:@@common.rfis:RFIs`,
  DivisionsSelected: $localize`:@@common.selectedDivisions:{0} divisions`,
  SubDivisionsSelected: $localize`:@@common.selectedSubDivisions:{0} sub-divisions`,
  ScopesSelected: $localize`:@@common.selectedScopes:{0} scopes`,
  SubScopesSelected: $localize`:@@common.selectedSubScopes:{0} sub-scopes`,
  StatusesSelected: $localize`:@@common.selectedStatuses:{0} statuses`,
  Division: $localize`:@@common.division:Division`,
  SubDivision: $localize`:@@common.subDivision:Sub-Division`,
} as const;

export const RFI_CLIENT_STATUS_LABELS: Record<string, string> = {
  [RFI_CLIENT_IN_PROGRESS_STATUS]: $localize`:@@client.rfi.statusInProgress:In Progress`,
  [RfiStatuses.Pending]: $localize`:@@common.pending:Pending`,
  [RfiStatuses.Overdue]: $localize`:@@common.overdue:Overdue`,
  [RfiStatuses.UnderReview]: $localize`:@@common.underReview:Under Review`,
  [RfiStatuses.Reopened]: $localize`:@@common.reopened:Reopened`,
  [RfiStatuses.Completed]: $localize`:@@common.completed:Completed`,
};

export const RFI_CLIENT_LABELS = {
  Close: $localize`:@@common.close:Close`,
  Cancel: $localize`:@@common.cancel:Cancel`,
  Next: $localize`:@@common.next:Next`,
  Back: $localize`:@@common.back:Back`,

  SubmitResponse: $localize`:@@client.rfi.submitResponse:Submit Response`,
  ResubmitResponse: $localize`:@@client.rfi.resubmitResponse:Resubmit Response`,

  OpenDocument: $localize`:@@common.openDocument:Open document in new tab`,
  DownloadDocument: $localize`:@@common.downloadDocument:Download document`,
  OpenNewTab: $localize`:@@common.openNewTab:Open in new tab`,
  Download: $localize`:@@common.download:Download`,
  Remove: $localize`:@@common.remove:Remove`,
  ChooseFiles: $localize`:@@common.chooseFiles:Choose Files`,

  PendingReview: $localize`:@@common.pendingReview:Pending Review`,
  Accepted: $localize`:@@common.accepted:Accepted`,
  Rejected: $localize`:@@common.rejected:Rejected`,

  AwaitingReview: $localize`:@@client.rfi.awaitingReview:Your response is awaiting review by the auditor. You will be notified once a decision is made.`,
  CompletedMessage: $localize`:@@client.rfi.completedMessage:Your response has been reviewed and accepted by the auditor. This RFI is now completed.`,

  OptionalNotesPlaceholder: $localize`:@@client.rfi.optionalNotesPlaceholder:Optional: add any additional notes or clarifications…`,
  OptionalContextPlaceholder: $localize`:@@client.rfi.optionalContextPlaceholder:Optional: add any additional context or clarifications…`,

  NoAnswerProvided: $localize`:@@client.rfi.noAnswerProvided:No answer provided`,
  FeatureUnderDevelopment: $localize`:@@common.featureUnderDevelopment:This feature is under development`,

  InvalidFileType: $localize`:@@common.invalidFileType:Invalid File Type`,
  FileTooLarge: $localize`:@@common.fileTooLarge:File Too Large`,
  ValidationError: $localize`:@@common.validationError:Validation Error`,
  ResponseRequired: $localize`:@@client.rfi.responseRequired:Response text is required.`,
  AnswersRequired: $localize`:@@client.rfi.answersRequired:Answers Required`,

  ResponseResent: $localize`:@@client.rfi.responseResent:Response Re-sent`,
  ResponseResentMessage: $localize`:@@client.rfi.responseResentMessage:Your updated response has been re-sent to the auditor.`,
  ResponseSubmitted: $localize`:@@client.rfi.responseSubmitted:Response Submitted`,
  ResponseSubmittedMessage: $localize`:@@client.rfi.responseSubmittedMessage:Your response has been submitted successfully.`,
} as const;

export const RFI_CLIENT_RESPONSE_STATUS_LABELS: Record<string, string> = {
  [RfiResponseStatuses.Pending]: RFI_CLIENT_LABELS.PendingReview,
  [RfiResponseStatuses.Accepted]: RFI_CLIENT_LABELS.Accepted,
  [RfiResponseStatuses.Rejected]: RFI_CLIENT_LABELS.Rejected,
};

export const RFI_CLIENT_DOCUMENT_LABELS = {
  AuditTheoryDescription: $localize`:@@client.rfi.auditTheoryDocument:Business Requirements Document detailing audit theory and engagement methodology`,
  AuraDescription: $localize`:@@client.rfi.auraDocument:Cygnus AURA platform Business Requirements Document — January 2026 release baseline`,
} as const;

export const rfiClientDivisionSubtitle = (division: string | null): string => $localize`:@@client.rfiList.divisionSubtitle:View and respond to RFIs for the ${division} division and its sub-divisions`;
export const rfiClientSubDivisionSubtitle = (subDivision: string | null): string => $localize`:@@client.rfiList.subDivisionSubtitle:View and respond to RFIs for the ${subDivision} sub-division`;
export const rfiClientQuestionCountLabel = (count: number): string => count === 1 ? $localize`:@@client.rfi.oneQuestion:1 Question` : $localize`:@@client.rfi.multipleQuestions:${count} Questions`;
export const rfiClientFileDescriptionPlaceholder = (fileName: string): string => $localize`:@@client.rfi.fileDescriptionPlaceholder:Add description for ${fileName}…`;
export const rfiClientResponseNumberLabel = (index: number): string => $localize`:@@client.rfi.responseNumber:Response #${index}`;
export const rfiClientResponseHistoryMessage = (count: number): string => count === 1 ? $localize`:@@client.rfi.onePreviousResponse:This RFI has 1 previous response that was rejected before the current submission.` : $localize`:@@client.rfi.multiplePreviousResponses:This RFI has ${count} previous responses that were rejected before the current submission.`;
export const rfiClientInvalidFileTypeMessage = (fileName: string): string => $localize`:@@client.rfi.invalidFileType:${fileName} is not a supported file type.`;
export const rfiClientFileTooLargeMessage = (fileName: string): string => $localize`:@@client.rfi.fileTooLarge:${fileName} exceeds the 50 MB limit.`;
export const rfiClientAnswersRequiredMessage = (count: number): string => count === 1 ? $localize`:@@client.rfi.oneAnswerRequired:1 question is missing an answer. Please answer all questions before submitting.` : $localize`:@@client.rfi.multipleAnswersRequired:${count} questions are missing answers. Please answer all questions before submitting.`;
