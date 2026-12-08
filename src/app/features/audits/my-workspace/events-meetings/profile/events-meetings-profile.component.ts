import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';

import { DrawerRef, DRAWER_DATA } from '../../../../../shared/components/right-drawer-host/helper/drawer-ref';
import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { EVENT_ID_PREFIX, EventTypes, LocationTypes, type EventType, type LocationType } from '../constants/events-meetings.constants';
import {
  EVENT_LINKED_ENTITY_TYPE_LABELS,
  EVENT_LOCATION_TYPE_LABELS,
  EVENT_TYPE_BADGE_CLASS,
  EVENT_TYPE_BADGE_DEFAULT_CLASS,
  EVENT_TYPE_LABELS,
} from '../constants/events-meetings-labels.constants';
import {
  durationHoursLabel,
  durationHoursMinutesLabel,
  durationMinutesLabel,
  EVENT_EMPTY_VALUE,
  EVENT_LOCATION_DETAIL_LABELS,
} from '../constants/events-meetings-messages.constants';
import type { AuditEvent, LinkedEntity } from '../models/events-meeting.model';

@Component({
  selector: 'app-event-profile',
  standalone: true,
  imports: [CommonModule, ButtonModule, TooltipModule, TagModule, DividerModule, DrawIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './events-meetings-profile.component.html',
  styleUrls: ['./events-meetings-profile.component.scss'],
})
export class EventProfileComponent {

  /** Drawer wiring — optional so the component also works embedded. */
  private readonly drawerRef = inject(DrawerRef, { optional: true }) as DrawerRef<AuditEvent> | null;
  private readonly drawerData = inject(DRAWER_DATA, { optional: true }) as AuditEvent | null;

  readonly event = signal<AuditEvent | null>(this.drawerData);

  readonly e = computed(() => this.event());

  readonly LocationTypes = LocationTypes;
  readonly EventTypes = EventTypes;

  // Exposed for the template.
  readonly eventIdPrefix = EVENT_ID_PREFIX;
  readonly emptyValue = EVENT_EMPTY_VALUE;
  readonly locationDetailLabels = EVENT_LOCATION_DETAIL_LABELS;

  eventTypeLabel(type: EventType): string {
    return EVENT_TYPE_LABELS[type] ?? type;
  }

  locationTypeLabel(type: LocationType): string {
    return EVENT_LOCATION_TYPE_LABELS[type] ?? type;
  }

  linkedEntityTypeLabel(type: LinkedEntity['type']): string {
    return EVENT_LINKED_ENTITY_TYPE_LABELS[type] ?? type;
  }

  /** Initials fallback for organizer avatar. */
  readonly organizerInitials = computed(() => {
    const name = this.event()?.organizer?.name ?? '';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0]!.toUpperCase())
      .join('');
  });

  /** Badge style per event type. */
  typeBadgeClass = computed<string>(() => {
    const type = this.event()?.eventType;
    return (type && EVENT_TYPE_BADGE_CLASS[type]) || EVENT_TYPE_BADGE_DEFAULT_CLASS;
  });

  /** Duration in minutes between start and end. */
  readonly durationLabel = computed<string | null>(() => {
    const ev = this.event();
    if (!ev?.startDateTime || !ev?.endDateTime) return null;
    const mins = Math.round(
      (new Date(ev.endDateTime).getTime() - new Date(ev.startDateTime).getTime()) / 60000
    );
    if (mins < 60) return durationMinutesLabel(mins);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? durationHoursMinutesLabel(h, m) : durationHoursLabel(h);
  });

  formatDateTime(d: Date | string): string {
    const dt = new Date(d);
    return dt.toLocaleString(undefined, {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false,
    });
  }

  formatDateOnly(d: Date | string): string {
    return new Date(d).toLocaleDateString(undefined, {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  /** Initials for any participant name — safe for template calls. */
  participantInitials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w.charAt(0).toUpperCase())
      .join('');
  }

  /** Human-readable file size from bytes. */
  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  onClose(): void {
    this.drawerRef?.close(null);
  }

}