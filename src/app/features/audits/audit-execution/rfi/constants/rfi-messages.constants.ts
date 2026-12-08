/* ── User-facing text for the RFI module ──────────────────────────────── */

export const RFI_INVALID_FIELD_MESSAGE = $localize`:@@audit.rfi.invalidField:Invalid field.`;

/** Validation messages for the Add RFI form, keyed by control → error key. */
export const RFI_ERROR_MESSAGES: Record<string, Record<string, string>> = {
  company: {
    required: $localize`:@@audit.rfi.companyRequired:Company / organization is required.`,
  },
  division: {
    required: $localize`:@@audit.rfi.divisionRequired:Division is required.`,
  },
  subDivision: {
    required: $localize`:@@audit.rfi.subDivisionRequired:Sub-division is required — this division has sub-divisions.`,
  },
  auditScope: {
    required: $localize`:@@audit.rfi.auditScopeRequired:Audit scope is required.`,
  },
  subScope: {
    required: $localize`:@@audit.rfi.subScopeRequired:Sub scope is required.`,
  },
  title: {
    required: $localize`:@@audit.rfi.titleRequired:Title is required.`,
    minlength: $localize`:@@audit.rfi.titleMinLength:Title must be at least 10 characters.`,
    maxlength: $localize`:@@audit.rfi.titleMaxLength:Title cannot exceed 500 characters.`,
  },
  description: {
    required: $localize`:@@audit.rfi.descriptionRequired:Description is required.`,
    minlength: $localize`:@@audit.rfi.descriptionMinLength:Description must be at least 10 characters.`,
    maxlength: $localize`:@@audit.rfi.descriptionMaxLength:Description cannot exceed 500 characters.`,
  },
  dueDate: {
    required: $localize`:@@audit.rfi.dueDateRequired:Due date is required.`,
    dueDateInvalid: $localize`:@@audit.rfi.dueDateInvalid:Due date cannot be earlier than today.`,
  },
  owner: {
    required: $localize`:@@audit.rfi.ownerRequired:Owner is required.`,
  },
  documents: {
    required: $localize`:@@audit.rfi.documentsRequired:Please upload at least one document.`,
  },
};

/* ── Toasts ───────────────────────────────────────────────────────────── */

export const RFI_TOAST_MESSAGES = {
  Added: $localize`:@@audit.rfi.addedSuccess:New RFI has been added successfully.`,
  Accepted: $localize`:@@audit.rfi.acceptedSuccess:The client response has been accepted successfully.`,
  AcceptedTitle: $localize`:@@audit.rfi.approvedTitle:RFI Approved`,
  rejected: (reason: string): string => $localize`:@@audit.rfi.rejectedWithReason:RFI response rejected. Reason: ${reason}:reason:`,
  RejectedTitle: $localize`:@@audit.rfi.rejectedTitle:RFI Rejected`,
  FeatureUnderDevelopment: $localize`:@@audit.rfi.featureUnderDevelopment:This Feature is under development`,
} as const;

/** In-drawer p-toast messages (MessageService) on the Add RFI form. */
export const RFI_FORM_NOTICES = {
  InvalidFileTypeSummary: $localize`:@@audit.rfi.invalidFileType:Invalid File Type`,
  invalidFileType: (fileName: string): string =>
    $localize`:@@audit.rfi.unsupportedFileType:${fileName}:fileName: is not a supported file type.`,
  FileTooLargeSummary: $localize`:@@audit.rfi.fileTooLarge:File Too Large`,
  fileTooLarge: (fileName: string, maxMb: number): string =>
    $localize`:@@audit.rfi.fileExceedsLimit:${fileName}:fileName: exceeds the ${maxMb}:maxMb: MB limit.`,
  RfiRequiredSummary: $localize`:@@audit.rfi.rfiRequired:RFI Required`,
  RfiRequired: $localize`:@@audit.rfi.selectRfiTemplateRequired:Please select an RFI template from the library.`,
  ValidationSummary: $localize`:@@audit.rfi.validationError:Validation Error`,
  FixBeforeProceeding: $localize`:@@audit.rfi.fixHighlightedFields:Please fix all highlighted fields before proceeding.`,
  MissingDueDateSummary: $localize`:@@audit.rfi.missingDueDate:Missing Due Date`,
  missingDueDates: (count: number): string =>
    count === 1
      ? $localize`:@@audit.rfi.oneQuestionMissingDueDate:1 question is missing a due date. Please add a due date before submitting.`
      : $localize`:@@audit.rfi.questionsMissingDueDate:${count}:count: questions are missing a due date. Please add due dates before submitting.`,
  DueDateConflictSummary: $localize`:@@audit.rfi.dueDateConflict:Due Date Conflict`,
  DueDateConflict: $localize`:@@audit.rfi.questionDueDateConflict:Question due dates cannot be later than the RFI due date.`,
} as const;

/** In-drawer p-toast messages on the View RFI drawer. */
export const RFI_PROFILE_NOTICES = {
  ReasonRequiredSummary: $localize`:@@audit.rfi.reasonRequired:Reason Required`,
  ReasonRequired: $localize`:@@audit.rfi.rejectionReasonRequired:Please provide a reason for rejection before submitting.`,
} as const;

/** p-toast messages on the questionnaire (com/questionare-section). */
export const RFI_QUESTIONNAIRE_NOTICES = {
  InvalidDueDateSummary: $localize`:@@audit.questionnaire.invalidDueDate:Invalid Due Date`,
  InvalidDueDate: $localize`:@@audit.questionnaire.invalidDueDateMessage:Due date cannot be in the past. Please select a future date.`,
  UploadErrorSummary: $localize`:@@audit.questionnaire.uploadError:Upload Error`,
  SelectOneExcelFile: $localize`:@@audit.questionnaire.selectOneExcelFile:Please select exactly one Excel file.`,
  EmptyFileSummary: $localize`:@@audit.questionnaire.emptyFile:Empty File`,
  NoDataRowsInExcel: $localize`:@@audit.questionnaire.noDataRowsInExcel:The uploaded Excel file has no data rows.`,
  NoDataRowsInFile: $localize`:@@audit.questionnaire.noDataRowsInFile:No data rows found in the file.`,
  PastDueDateRemovedSummary: $localize`:@@audit.questionnaire.pastDueDateRemoved:Past Due Date Removed`,
  pastDueDatesCleared: (count: number): string =>
  count === 1
    ? $localize`:@@audit.questionnaire.onePastDueDateCleared:1 row had a due date in the past and was cleared.`
    : $localize`:@@audit.questionnaire.pastDueDatesCleared:${count}:count: rows had a due date in the past and were cleared.`,
  NoDataSummary: $localize`:@@audit.questionnaire.noData:No Data`,
  NoImportableRows: $localize`:@@audit.questionnaire.noImportableRows:No importable rows found in the file.`,
  ImportSuccessfulSummary: $localize`:@@audit.questionnaire.importSuccessful:Import Successful`,
  rowsImported: (count: number): string =>
  count === 1
    ? $localize`:@@audit.questionnaire.oneRowImported:1 row imported.`
    : $localize`:@@audit.questionnaire.rowsImported:${count}:count: rows imported.`,
  InvalidFormatSummary: $localize`:@@audit.questionnaire.invalidFormat:Invalid Format`,
  AnswersColumnMissing: $localize`:@@audit.questionnaire.answersColumnMissing:Column "Answers" not found. Please use the exported template.`,
  NoAnswersFoundSummary: $localize`:@@audit.questionnaire.noAnswersFound:No Answers Found`,
  NoAnswersFound: $localize`:@@audit.questionnaire.noAnswerDataFound:No answer data found in the Answers column.`,
  AnswersImportedSummary: $localize`:@@audit.questionnaire.answersImported:Answers Imported`,
  answersImported: (count: number): string =>
  count === 1
    ? $localize`:@@audit.questionnaire.oneAnswerImported:1 answer imported successfully.`
    : $localize`:@@audit.questionnaire.answersImportedCount:${count}:count: answers imported successfully.`,
} as const;

/* ── Dialogs ──────────────────────────────────────────────────────────── */

export const RFI_CONFIRM_DIALOGS = {
  NoQuestionnaire: {
    title: $localize`:@@audit.rfi.noQuestionnaire:No Questionnaire`,
    message: $localize`:@@audit.rfi.noQuestionnaireMessage:No questions have been added to the questionnaire. Would you like to proceed and submit the RFI without a questionnaire?`,
    confirmLabel: $localize`:@@audit.rfi.yesProceed:Yes, Proceed`,
    cancelLabel: $localize`:@@common.cancel:Cancel`,
  },
  Accept: {
    title: $localize`:@@audit.rfi.acceptRfiResponse:Accept RFI Response`,
    message: $localize`:@@audit.rfi.acceptRfiResponseMessage:Are you sure you want to accept this client response? This action will mark the RFI as completed.`,
    confirmLabel: $localize`:@@audit.rfi.yesAccept:Yes, Accept`,
    cancelLabel: $localize`:@@common.cancel:Cancel`,
  },
  Reject: {
    title: $localize`:@@audit.rfi.rejectRfiResponse:Reject RFI Response`,
    message: (reason: string): string => $localize`:@@audit.rfi.rejectRfiResponseMessage:You are about to reject this RFI response. Reason: "${reason}:reason:". This action cannot be undone.`,
    confirmLabel: $localize`:@@audit.rfi.yesReject:Yes, Reject`,
    cancelLabel: $localize`:@@common.cancel:Cancel`,
  },
} as const;

export const RFI_QUESTIONNAIRE_LABELS = {
  AddQuestion: $localize`:@@audit.questionnaire.addQuestion:Add Question`,
  NoQuestionsAddedYet: $localize`:@@audit.questionnaire.noQuestionsAddedYet:No Questions Added Yet`,
  NoQuestionsAdded: $localize`:@@audit.questionnaire.noQuestionsAdded:No Questions Added`,
  NoQuestionsRfi: $localize`:@@audit.questionnaire.noQuestionsRfi:No questions have been added to this RFI yet.`,
  AuditorNoQuestionsRfi: $localize`:@@audit.questionnaire.auditorNoQuestionsRfi:The auditor has not added any questions to this RFI yet.`,
} as const;

export const rfiOpenFileLabel = (name: string): string =>
  $localize`:@@audit.questionnaire.openFile:Open ${name}:fileName:`;

export const rfiFileDescriptionPlaceholder = (fileName: string): string =>
  $localize`:@@audit.rfi.fileDescriptionPlaceholder:Add description for ${fileName}:fileName:…`;

export const rfiQuestionCountLabel = (count: number): string =>
  count === 1
    ? $localize`:@@audit.rfi.oneQuestion:${count}:count: Question`
    : $localize`:@@audit.rfi.questionsCount:${count}:count: Questions`;

export const rfiResponseHistoryMessage = (count: number): string =>
  count === 1
    ? $localize`:@@audit.rfi.onePreviousResponse:This RFI has ${count}:count: previous response that was rejected before the current submission.`
    : $localize`:@@audit.rfi.previousResponses:This RFI has ${count}:count: previous responses that were rejected before the current submission.`;

export const rfiResponseNumberLabel = (number: number): string => $localize`:@@audit.rfi.responseNumber:Response #${number}:number:`;

export const rfiQuestionNumberLabel = (number: number): string => $localize`:@@audit.rfi.questionNumber:Q${number}:number:`;

export const rfiFilterChipLabel = (label: string, count: number): string =>
  $localize`:@@audit.rfi.filterChip:${label}:label:: ${count}:count:`;
