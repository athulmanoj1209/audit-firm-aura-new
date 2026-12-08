/* ── Dropdown options, display labels & badge classes for event values ── */

import type { LinkedEntity } from '../models/events-meeting.model';
import {
  EventAttachmentTypes,
  EventBlockActions,
  EventLinkedEntityTypes,
  EventSortOptions,
  EventTypes,
  LocationTypes,
  EVENT_TIME_SLOT_MINUTES,
  type EventBlockAction,
  type EventSortOption,
  type EventType,
  type LocationType,
} from './events-meetings.constants';

export interface EventOption {
  label: string;
  value: string;
}

export interface EventSortOptionItem {
  label: string;
  value: EventSortOption;
}

/* ── Dropdown options ─────────────────────────────────────────────────── */

/** Sort dropdown on the events listing page. */
export const EVENT_SORT_OPTIONS: EventSortOptionItem[] = [
  { label: $localize`:@@audit.eventMeeting.sortDateNewest:Date (Newest)`, value: EventSortOptions.DateDesc },
  { label: $localize`:@@audit.eventMeeting.sortDateOldest:Date (Oldest)`, value: EventSortOptions.DateAsc },
  { label: $localize`:@@audit.eventMeeting.sortTitleAZ:Title A–Z`, value: EventSortOptions.TitleAsc },
  { label: $localize`:@@audit.eventMeeting.sortTitleZA:Title Z–A`, value: EventSortOptions.TitleDesc },
  { label: $localize`:@@audit.eventMeeting.eventType:Event Type`, value: EventSortOptions.Type },
];

/** Sort applied by clicking the DATE column header in list view. */
export const EVENT_DATE_COLUMN_SORT: EventSortOptionItem = {
  label: $localize`:@@common.date:Date`,
  value: EventSortOptions.DateDesc,
};

export const EVENT_ATTACHMENT_TYPE_OPTIONS: EventOption[] = Object.values(EventAttachmentTypes).map(value => ({
  label: value,
  value,
}));

/** Start / End Time dropdown options (HH:mm, every EVENT_TIME_SLOT_MINUTES). */
export const EVENT_TIME_OPTIONS: EventOption[] = Array.from(
  { length: (24 * 60) / EVENT_TIME_SLOT_MINUTES },
  (_, i) => {
    const mins = i * EVENT_TIME_SLOT_MINUTES;
    const h = Math.floor(mins / 60).toString().padStart(2, '0');
    const m = (mins % 60).toString().padStart(2, '0');
    return { label: `${h}:${m}`, value: `${h}:${m}` };
  },
);

/* ── Event type badge (profile) ───────────────────────────────────────── */

export const EVENT_TYPE_BADGE_CLASS: Record<EventType, string> = {
  [EventTypes.Meeting]: 'badge--blue',
  [EventTypes.SiteVisit]: 'badge--green',
  [EventTypes.RFIIssued]: 'badge--amber',
  [EventTypes.EvidenceSubmission]: 'badge--teal',
  [EventTypes.FindingCreationUpdate]: 'badge--red',
  [EventTypes.MOM]: 'badge--purple',
};

export const EVENT_TYPE_BADGE_DEFAULT_CLASS = 'badge--blue';

/* ── Display labels ──────────────────────────────────────────────────── */
export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  [EventTypes.Meeting]: $localize`:@@audit.eventMeeting.typeMeeting:Meeting`,
  [EventTypes.SiteVisit]: $localize`:@@audit.eventMeeting.typeSiteVisit:Site Visit`,
  [EventTypes.RFIIssued]: $localize`:@@audit.eventMeeting.typeRfiIssued:RFI Issued/Responded`,
  [EventTypes.EvidenceSubmission]: $localize`:@@audit.eventMeeting.typeEvidenceSubmission:Evidence Submission`,
  [EventTypes.FindingCreationUpdate]: $localize`:@@audit.eventMeeting.typeFindingCreationUpdate:Finding Creation/Update`,
  [EventTypes.MOM]: $localize`:@@audit.eventMeeting.typeMom:MOM`,
};

export const EVENT_LOCATION_TYPE_LABELS: Record<LocationType, string> = {
  [LocationTypes.Physical]: $localize`:@@audit.eventMeeting.locationPhysical:Physical`,
  [LocationTypes.Virtual]: $localize`:@@audit.eventMeeting.locationVirtual:Virtual`,
};

export const EVENT_TYPE_OPTIONS: EventOption[] = Object.values(EventTypes).map(value => ({
    label: EVENT_TYPE_LABELS[value],
    value,
  }));

export const EVENT_LOCATION_TYPE_OPTIONS: EventOption[] = Object.values(LocationTypes).map(value => ({
    label: EVENT_LOCATION_TYPE_LABELS[value],
    value,
  }));

export const EVENT_LINKED_ENTITY_TYPE_LABELS: Record<LinkedEntity['type'], string> = {
  [EventLinkedEntityTypes.Scope]: $localize`:@@common.scope:Scope`,
  [EventLinkedEntityTypes.Task]: $localize`:@@audit.eventMeeting.task:Task`,
  [EventLinkedEntityTypes.RFI]: $localize`:@@common.rfi:RFI`,
  [EventLinkedEntityTypes.Finding]: $localize`:@@audit.eventMeeting.finding:Finding`,
};

export const EVENT_BLOCK_ACTION_LABELS: Record<EventBlockAction, string> = {
  [EventBlockActions.Activate]: $localize`:@@common.activate:Activate`,
  [EventBlockActions.Deactivate]: $localize`:@@common.deactivate:Deactivate`,
};
