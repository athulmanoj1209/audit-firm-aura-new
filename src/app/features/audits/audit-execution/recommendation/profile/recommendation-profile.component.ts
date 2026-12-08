import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DRAWER_DATA, DrawerRef } from '../../../../../shared/components/right-drawer-host/helper/drawer-ref';
import { Recommendation, RecommendationPriority, RecommendationStatus } from '../list/recommendation-list.component';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { MS_PER_DAY, isRecommendationOverdue } from '../constants/recommendation.constants';
import {
  RECOMMENDATION_DUE_STAT_CLASSES,
  RECOMMENDATION_PRIORITY_LABELS,
  RECOMMENDATION_STATUS_LABELS,
} from '../constants/recommendation-labels.constants';
import { RECOMMENDATION_DUE_LABELS, daysLabel, overdueByLabel, recommendationAssignedToLabel, recommendationOverdueMessage } from '../constants/recommendation-messages.constants';

export interface RecommendationDetailDrawerData { recommendation: Recommendation; }

@Component({
  selector: 'app-recommendation-profile',
  standalone: true,
  imports: [CommonModule, ButtonModule, DrawIconComponent],
  templateUrl: './recommendation-profile.component.html',
  styleUrl: './recommendation-profile.component.scss',
})
export class RecommendationProfileComponent {
  private readonly drawerRef = inject(DrawerRef);
  readonly rec = (inject(DRAWER_DATA, { optional: true }) as RecommendationDetailDrawerData).recommendation;

  /* ── Template constants ── */
  readonly dueLabels      = RECOMMENDATION_DUE_LABELS;
  readonly dueStatClasses = RECOMMENDATION_DUE_STAT_CLASSES;
  readonly daysLabel      = daysLabel;
  readonly overdueByLabel = overdueByLabel;
  readonly assignedToLabel = recommendationAssignedToLabel;

  onClose() { this.drawerRef.close(null); }

  overdueMessage(): string {
    return recommendationOverdueMessage(-this.daysUntilDue);
  }

  priorityLabel(p: RecommendationPriority): string {
    return RECOMMENDATION_PRIORITY_LABELS[p];
  }

  statusLabel(s: RecommendationStatus): string {
    return RECOMMENDATION_STATUS_LABELS[s];
  }

  get isOverdue(): boolean {
    return isRecommendationOverdue(this.rec);
  }

  get daysUntilDue(): number {
    return Math.ceil((this.rec.dueDate.getTime() - Date.now()) / MS_PER_DAY);
  }
}