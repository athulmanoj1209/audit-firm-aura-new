import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { REPORT_EDITOR_ROUTE } from '@/app/features/audits/audit-report/report-template/constants/report-template.constants';
import {
  REPORT_EDITOR_MODES,
  REPORT_EDITOR_MODE_QUERY_PARAM,
} from '@/app/features/audits/audit-report/report-editor/constants/report-review.constants';
import {
  DbOpenReviewDecision,
  DbReportListItem,
  DbReportStatus,
  ReportListService,
} from '../services/report-list.service';

/** Who is looking at the list - decides the API call and the row action. */
export type DbReportListMode = 'preparer' | 'reviewer';

/**
 * Reports straight from the database, with their LIVE review status.
 * Used by both list pages when REPORT_DATA_SOURCE = 'database':
 *   preparer (Generate Report)       - every report, "Open" -> editor
 *   reviewer (Review Draft Reports)  - reports waiting for me, "Review" -> editor review mode
 * Status changes happen in the editor (Submit / Approve / Reject); this list
 * only shows them and reloads each time the page is opened.
 */
@Component({
  selector: 'app-db-report-list',
  imports: [DatePipe],
  templateUrl: './db-report-list.component.html',
  styleUrl: './db-report-list.component.scss',
})
export class DbReportListComponent implements OnInit {
  private readonly reportList = inject(ReportListService);
  private readonly router = inject(Router);

  readonly mode = input<DbReportListMode>('preparer');

  readonly reports = signal<DbReportListItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);

    const request = this.mode() === 'reviewer' ? this.reportList.getAwaitingMyReview() : this.reportList.getReports();
    request.subscribe({
      next: (items) => {
        this.reports.set(items);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.status === 401
            ? 'Please log in to see the reports.'
            : (typeof err?.error === 'string' && err.error) || 'Could not load the reports from the server.',
        );
      },
    });
  }

  open(report: DbReportListItem): void {
    const queryParams: Record<string, string | number> = { reportId: report.reportId };
    if (this.mode() === 'reviewer') {
      queryParams[REPORT_EDITOR_MODE_QUERY_PARAM] = REPORT_EDITOR_MODES.Review;
    }
    this.router.navigate([REPORT_EDITOR_ROUTE], { queryParams });
  }

  // ── display ────────────────────────────────────────────────────────

  statusLabel(report: DbReportListItem): string {
    switch (report.status) {
      case DbReportStatus.Draft:
        return 'Draft';
      case DbReportStatus.InReview:
        return `In Review · L${report.currentReviewLevel ?? '?'}`;
      case DbReportStatus.Rejected:
        return `Rejected · L${report.currentReviewLevel ?? '?'}`;
      case DbReportStatus.Approved:
        return 'Approved';
      case DbReportStatus.Published:
        return 'Published';
      case DbReportStatus.Final:
        return 'Final';
      default:
        return 'Unknown';
    }
  }

  statusClass(report: DbReportListItem): string {
    switch (report.status) {
      case DbReportStatus.Draft:
        return 'dbl-status--draft';
      case DbReportStatus.InReview:
        return 'dbl-status--review';
      case DbReportStatus.Rejected:
        return 'dbl-status--rejected';
      case DbReportStatus.Approved:
        return 'dbl-status--approved';
      case DbReportStatus.Published:
        return 'dbl-status--published';
      case DbReportStatus.Final:
        return 'dbl-status--final';
      default:
        return '';
    }
  }

  /** "Bob Smith · attempt 2 · not opened yet" - whose turn it is. */
  openReviewLabel(report: DbReportListItem): string | null {
    const review = report.openReview;
    if (!review) return null;
    const state = review.decision === DbOpenReviewDecision.InProgress ? 'reviewing' : 'not opened yet';
    return `${review.reviewerName} · attempt ${review.attemptNumber} · ${state}`;
  }

  reviewersLabel(report: DbReportListItem): string {
    return report.reviewers.length
      ? report.reviewers.map(r => `L${r.levelNumber} ${r.auditorName}`).join(' → ')
      : 'No reviewers assigned';
  }

  lastActivity(report: DbReportListItem): string {
    return report.updatedAt ?? report.createdAt;
  }
}
