import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DRAWER_DATA, DrawerRef } from '../../../../../shared/components/right-drawer-host/helper/drawer-ref';
import type { Observation } from '../models/observation.model';
import type { RiskRating, ObservationStatus } from '../constants/observation.constants';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { OBSERVATION_STATUS_LABELS, RISK_RATING_LABELS } from '../constants/observation-labels.constants';
import {
  linkedEvidenceForObservation,
  type LinkedItem,
} from '@/app/features/audits/audit-execution/shared/evidence-observation-link.store';

export interface ObservationDetailDrawerData { observation: Observation; }

@Component({
  selector: 'app-observation-profile',
  standalone: true,
  imports: [CommonModule, ButtonModule, DrawIconComponent],
  templateUrl: './observation-profile.component.html',
  styleUrl: './observation-profile.component.scss',
})
export class ObservationProfileComponent {
  private readonly drawerRef = inject(DrawerRef);
  readonly obs = (inject(DRAWER_DATA, { optional: true }) as ObservationDetailDrawerData).observation;
  /** Read from the shared link store so links made from either drawer show here. */
  readonly linkedEvidence: LinkedItem[] = linkedEvidenceForObservation(this.obs.id);

  onClose() { this.drawerRef.close(null); }

  riskLabel(risk: RiskRating): string {
    return RISK_RATING_LABELS[risk] ?? risk;
  }

  statusLabel(status: ObservationStatus): string {
    return OBSERVATION_STATUS_LABELS[status] ?? status;
  }
}