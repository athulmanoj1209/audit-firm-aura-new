import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '@/app/environments/environment';

/** Mirrors Cygnus.Aura.Shared.Enums.ReportStatus (sent as a number). */
export enum DbReportStatus {
  Draft = 1,
  InReview = 2,
  Rejected = 3,
  Approved = 4,
  /** Published by the report team lead (with publish notes). */
  Published = 5,
  /** The lead uploaded the corrected report for the Published report. Locked. */
  Final = 6,
}

/** Server limits for the corrected report upload (ReportService). */
export const CORRECTED_REPORT_MAX_MB = 25;
export const CORRECTED_REPORT_MAX_BYTES = CORRECTED_REPORT_MAX_MB * 1024 * 1024;
export const CORRECTED_REPORT_REMARKS_MAX_LENGTH = 1000;

/** Mirrors Cygnus.Aura.Shared.Enums.ReviewDecision for the open review. */
export enum DbOpenReviewDecision {
  Pending = 0,
  InProgress = 1,
}

/** AURA.ViewModels.ReportListReviewerVm */
export interface DbReportReviewer {
  levelNumber: number;
  auditorId: number;
  auditorName: string;
}

/** AURA.ViewModels.ReportListOpenReviewVm - whose turn it is. */
export interface DbReportOpenReview {
  reportReviewId: number;
  levelNumber: number;
  attemptNumber: number;
  reviewerId: number;
  reviewerName: string;
  decision: DbOpenReviewDecision;
}

/** AURA.ViewModels.ReportListItemVm - one database report with its live status. */
export interface DbReportListItem {
  reportId: number;
  reportName: string;
  placeholderTemplateId: number;
  templateName: string;
  status: DbReportStatus;
  currentReviewLevel: number | null;
  preparedById: number;
  preparedByName: string;
  /** The report team lead - the only one who may publish; null = none assigned. */
  leadReportAuditorId: number | null;
  leadReportAuditorName: string | null;
  /** Set only once the report is Published. */
  publishNotes: string | null;
  /** Entered with the publish notes on the Sign-off and Publish page. */
  signOffNotes: string | null;
  publishedAt: string | null;
  publishedById: number | null;
  publishedByName: string | null;
  /** Set only once the corrected report was uploaded (status Final). */
  correctedReportId: number | null;
  correctedReportRemarks: string | null;
  correctedReportUploadedAt: string | null;
  createdAt: string;
  updatedAt: string | null;
  reviewers: DbReportReviewer[];
  openReview: DbReportOpenReview | null;
}

/** AURA.ViewModels.PublishReportResponseVm - the report's state after publishing. */
export interface DbPublishReportResult {
  reportId: number;
  status: DbReportStatus;
  publishNotes: string;
  signOffNotes: string;
  publishedAt: string;
  publishedById: number;
  publishedByName: string;
}

/** AURA.ViewModels.UploadCorrectedReportResponseVm - the report after its corrected report upload. */
export interface DbUploadCorrectedReportResult {
  reportId: number;
  status: DbReportStatus;
  correctedReportId: number;
  correctedReportName: string;
  remarks: string;
  uploadedAt: string;
  uploadedById: number;
  uploadedByName: string;
}

interface ApiResponse<T> {
  statusCode: number;
  data: T | null;
  errorMessage: string | null;
}

/**
 * Reports straight from the database (the "Database" data source of the
 * Generate Report and Review Draft Reports pages). The static lists keep
 * their own seed data - this service is only used in database mode.
 */
@Injectable({ providedIn: 'root' })
export class ReportListService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/Audit/reports`;

  /** GET /Audit/reports - every report (Generate Report page). */
  getReports(): Observable<DbReportListItem[]> {
    return this.http.get<ApiResponse<DbReportListItem[]>>(this.baseUrl).pipe(map(r => r.data ?? []));
  }

  /** GET /Audit/reports/awaiting-my-review - reports whose open review is the logged-in auditor's. */
  getAwaitingMyReview(): Observable<DbReportListItem[]> {
    return this.http
      .get<ApiResponse<DbReportListItem[]>>(`${this.baseUrl}/awaiting-my-review`)
      .pipe(map(r => r.data ?? []));
  }

  /** GET /Audit/reports/approved - Approved reports whose report team lead is the logged-in auditor (Publish Reports page). */
  getApprovedReports(): Observable<DbReportListItem[]> {
    return this.http
      .get<ApiResponse<DbReportListItem[]>>(`${this.baseUrl}/approved`)
      .pipe(map(r => r.data ?? []));
  }

  /**
   * GET /Audit/reports/published - Published and Final reports, newest published first.
   * One API for two pages:
   *  - Download Reports: `leadOnly = false` → every Published / Final report
   *  - Upload Reports:   `leadOnly = true`  → only the ones the logged-in auditor leads
   */
  getPublishedReports(leadOnly = false): Observable<DbReportListItem[]> {
    const params = leadOnly ? { leadOnly: true } : undefined;
    return this.http
      .get<ApiResponse<DbReportListItem[]>>(`${this.baseUrl}/published`, { params })
      .pipe(map(r => r.data ?? []));
  }

  /**
   * POST /Audit/reports/{id}/corrected-report (multipart: File, Remarks) - the
   * report team lead uploads the corrected .docx of a Published report
   * (Published -> Final).
   */
  uploadCorrectedReport(reportId: number, file: File, remarks: string): Observable<DbUploadCorrectedReportResult> {
    const body = new FormData();
    body.append('File', file, file.name);
    body.append('Remarks', remarks);
    return this.http
      .post<ApiResponse<DbUploadCorrectedReportResult>>(`${this.baseUrl}/${reportId}/corrected-report`, body)
      .pipe(map(r => {
        if (!r.data) throw new Error(r.errorMessage ?? 'Unexpected response from server.');
        return r.data;
      }));
  }

  /** GET /Audit/reports/{id}/corrected-report - the Final report's corrected .docx (download link). */
  correctedReportUrl(reportId: number): string {
    return `${this.baseUrl}/${reportId}/corrected-report`;
  }

  /** POST /Audit/reports/{id}/publish - the lead publishes an Approved report with notes (Approved -> Published). */
  publish(reportId: number, publishNotes: string, signOffNotes: string): Observable<DbPublishReportResult> {
    return this.http
      .post<ApiResponse<DbPublishReportResult>>(`${this.baseUrl}/${reportId}/publish`, { publishNotes, signOffNotes })
      .pipe(map(r => {
        if (!r.data) throw new Error(r.errorMessage ?? 'Unexpected response from server.');
        return r.data;
      }));
  }
}
