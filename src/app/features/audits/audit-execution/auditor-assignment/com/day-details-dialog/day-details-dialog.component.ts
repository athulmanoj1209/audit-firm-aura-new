import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { SharedModule } from 'primeng/api';
import { formatMinutes } from '@/app/features/audits/audit-team/auditor-capacity/helper/auditor-capacity.helper';
import { DAY_INFO_DIALOG } from '../../constants/auditor-assignment.constants';
import { ASSIGNMENT_TYPE_LABELS } from '../../constants/auditor-assignment-labels.constants';
import { DAY_INFO_LABELS } from '../../constants/auditor-assignment-messages.constants';
import type { DayInfoView } from '../../models/job-assignment.model';

/** Day details modal — one auditor on one day (capacity, other jobs, this job, max). Used by Assign + Reassign Auditors. */
@Component({
  selector: 'app-day-details-dialog',
  standalone: true,
  imports: [CommonModule, DialogModule, SharedModule],
  templateUrl: './day-details-dialog.component.html',
  styleUrls: ['./day-details-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayDetailsDialogComponent {
  /** Content to show; null = closed. */
  info = input<DayInfoView | null>(null);
  /** Label of the "Entered" row (defaults to "Entered for this auditor"). */
  enteredLabel = input<string>(DAY_INFO_LABELS.Entered);

  closed = output<void>();

  readonly labels = DAY_INFO_LABELS;
  readonly dialog = DAY_INFO_DIALOG;
  readonly typeLabels = ASSIGNMENT_TYPE_LABELS;
  readonly formatMinutes = formatMinutes;
}
