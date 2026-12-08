import type { MessageUser, Conversation } from '../models/message.model';

/** Directory of people the current user can message. Replace with the users API. */
export const MOCK_MESSAGE_USERS: MessageUser[] = [
  { id: 1, name: 'Sarah Thomas', role: 'auditor', department: 'Internal Audit' },
  { id: 2, name: 'Rahul Menon', role: 'audit-head', department: 'Internal Audit' },
  { id: 3, name: 'Fatima Al Zahra', role: 'auditor', department: 'Internal Audit' },
  { id: 4, name: 'James Carter', role: 'auditor', department: 'IT Audit' },
  { id: 5, name: 'Aisha Khan', role: 'client', department: 'Finance' },
  { id: 6, name: 'Omar Haddad', role: 'client', department: 'Procurement' },
  { id: 7, name: 'Priya Nair', role: 'client', department: 'Human Resources' },
  { id: 8, name: 'David Lee', role: 'client', department: 'IT Operations' },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 1,
    subject: 'Q3 Finance Audit – Supporting documents',
    auditRef: 'AUD-2026-014',
    participantIds: [1, 5],
    lastReadMessageId: 2,
    messages: [
      { id: 1, senderId: 1, text: 'Hi Aisha, could you share the bank reconciliations for July to September?', sentAt: '2026-11-28T09:15:00' },
      { id: 2, senderId: 5, text: 'Sure, I will upload them to the RFI by tomorrow.', sentAt: '2026-11-28T10:02:00' },
      { id: 3, senderId: 5, text: 'Uploaded. Let me know if anything is missing.', sentAt: '2026-12-01T16:40:00' },
    ],
  },
  {
    id: 2,
    subject: 'Fieldwork planning',
    participantIds: [1, 2, 3],
    lastReadMessageId: 6,
    messages: [
      { id: 4, senderId: 2, text: 'Team, please confirm your availability for the procurement fieldwork next week.', sentAt: '2026-11-30T08:30:00' },
      { id: 5, senderId: 3, text: 'Available Monday to Wednesday.', sentAt: '2026-11-30T09:05:00' },
      { id: 6, senderId: 1, text: 'I can cover Thursday and Friday.', sentAt: '2026-11-30T09:20:00' },
    ],
  },
  {
    id: 3,
    subject: 'Procurement walkthrough meeting',
    auditRef: 'AUD-2026-019',
    participantIds: [1, 6, 4],
    lastReadMessageId: 7,
    messages: [
      { id: 7, senderId: 1, text: 'Omar, can we schedule the vendor onboarding walkthrough for Tuesday 10 AM?', sentAt: '2026-11-29T11:00:00' },
      { id: 8, senderId: 6, text: 'Tuesday works. I will bring the vendor master change log.', sentAt: '2026-11-29T13:45:00' },
      { id: 9, senderId: 4, text: 'I will join to cover the ERP access controls.', sentAt: '2026-11-29T14:10:00' },
    ],
  },
];
