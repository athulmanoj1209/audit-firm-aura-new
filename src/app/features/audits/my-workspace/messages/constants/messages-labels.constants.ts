/* ── Display labels for message values ──────────────────────────── */

import { MessageFilters, type MessageFilter, type MessageRole } from './messages.constants';

export const MESSAGE_ROLE_LABELS: Record<MessageRole, string> = {
  'audit-head': $localize`:@@audit.message.role.auditHead:Audit Head`,
  auditor: $localize`:@@audit.message.role.auditor:Auditor`,
  client: $localize`:@@audit.message.role.client:Client`,
};

export const MESSAGE_FILTER_OPTIONS: { value: MessageFilter; label: string }[] = [
  { value: MessageFilters.All, label: $localize`:@@audit.message.filter.all:All` },
  { value: MessageFilters.Unread, label: $localize`:@@audit.message.filter.unread:Unread` },
  { value: MessageFilters.Auditors, label: $localize`:@@audit.message.filter.auditors:Auditors` },
  { value: MessageFilters.Clients, label: $localize`:@@audit.message.filter.clients:Clients` },
];
