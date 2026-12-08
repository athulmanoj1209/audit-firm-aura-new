/* ── User-facing text for the events & meetings module ───────────────── */

export const EVENT_TOAST_MESSAGES = {
  Added: $localize`:@@audit.eventMeeting.addedSuccess:New event has been successfully added.`,
  Updated: $localize`:@@audit.eventMeeting.updatedSuccess:Event details have been successfully updated.`,
  ValidationError: $localize`:@@audit.eventMeeting.validationError:Please fix the highlighted fields.`,
  ValidationErrorTitle: $localize`:@@audit.eventMeeting.validationErrorTitle:Validation Error`,
} as const;

export const EVENT_DRAWER_TITLES = {
  Add: $localize`:@@audit.eventMeeting.createNewEvent:Create New Event`,
  Edit: $localize`:@@audit.eventMeeting.editEvent:Edit Event`,
} as const;

export const EVENT_DRAWER_SUBTITLES = {
  Add: $localize`:@@audit.eventMeeting.createSubtitle:Fill in the details to create a new audit event or meeting.`,
  Edit: $localize`:@@audit.eventMeeting.editSubtitle:Update the event details below.`,
} as const;

export const EVENT_SUBMIT_LABELS = {
  Add: $localize`:@@audit.eventMeeting.createEventUppercase:CREATE EVENT`,
  Edit: $localize`:@@audit.eventMeeting.saveChangesUppercase:SAVE CHANGES`,
} as const;

/** Placeholder of the Location / Address field, by location type. */
export const EVENT_LOCATION_PLACEHOLDERS = {
  Virtual: $localize`:@@audit.eventMeeting.meetingLinkPlaceholder:Meeting link (https://…)`,
  Physical: $localize`:@@audit.eventMeeting.locationAddress:Location / Address`,
} as const;

/** Label of the location detail on the event profile, by location type. */
export const EVENT_LOCATION_DETAIL_LABELS = {
  Virtual: $localize`:@@audit.eventMeeting.meetingLink:Meeting Link`,
  Physical: $localize`:@@audit.eventMeeting.address:Address`,
} as const;

export const EVENT_MAILBOX_TAB_LABELS = {
  Received: $localize`:@@audit.eventMeeting.tabReceive:Received`,
  Sent: $localize`:@@audit.eventMeeting.tabSend:Sent`,
} as const;

export const EVENT_PROFILE_LOAD_ERROR = $localize`:@@audit.eventMeeting.profileLoadError:Failed to load event profile`;

/** Shown in place of a missing value on the event profile. */
export const EVENT_EMPTY_VALUE = '—';

export const moreParticipantsLabel = (count: number): string => $localize`:@@audit.eventMeeting.moreParticipants:+${count}:count: more`;
export const maxCharactersLabel = (count: number): string => $localize`:@@audit.eventMeeting.maxCharacters:Maximum ${count}:count: characters.`;
export const durationMinutesLabel = (minutes: number): string => $localize`:@@audit.eventMeeting.durationMinutes:${minutes}:minutes: min`;
export const durationHoursMinutesLabel = (hours: number, minutes: number): string => $localize`:@@audit.eventMeeting.durationHoursMinutes:${hours}:hours:h ${minutes}:minutes:m`;
export const durationHoursLabel = (hours: number): string => $localize`:@@audit.eventMeeting.durationHours:${hours}:hours:h`;