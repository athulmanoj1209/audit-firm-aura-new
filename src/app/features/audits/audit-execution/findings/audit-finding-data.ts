/**
 * Audit-finding mock data (audit-firm / multi-company mode). Static records
 * only: the client-mode switch that every consumer reads (MOCK_FINDINGS) lives
 * in services/audit-finding.service.ts, the internal-audit remapping and
 * display / dashboard helpers in services/audit-finding-data.service.ts, and
 * the finding types in models/audit-finding.model.ts.
 */

import { daysFromToday } from './services/audit-finding-data.service';
import type { RichAuditFinding } from './models/audit-finding.model';

/** Auditor-team members (see auditor-dashboard/data/audit-team.data.ts) the team findings are assigned to. */
const TEAM_AUDITORS = {
  alice: { fullName: 'Alice Johnson', avatarUrl: '', id: 'alice' },
  carol: { fullName: 'Carol White', avatarUrl: '', id: 'carol' },
  david: { fullName: 'David Lee', avatarUrl: '', id: 'david' },
  emma: { fullName: 'Emma Davis', avatarUrl: '', id: 'emma' },
};

/* ── Mock data (audit-firm / multi-company mode) ──────────────────── */
export const AUDIT_FIRM_MOCK_FINDINGS: RichAuditFinding[] = [
  {
    id: 'FND-001', title: 'Segregation of duties not enforced in AP module',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Finance & Accounting', severity: 'critical', status: 'overdue',
    dueDate: new Date('2026-03-15'), daysOverdue: 88,
    flaggedForEscalation: true, isRepeated: true, previousOccurrenceId: 'FND-OLD-001',
    financialImpact: 150000,
    owner: { fullName: 'Sarah Mitchell', avatarUrl: '', id: 'USER#123' },
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-001',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-01-10'),
    description:
      'The accounts payable module does not enforce segregation of duties. ' +
      'A single user can create vendors, post invoices, and approve payments without secondary authorisation. ' +
      'This was observed in three separate transactions totalling AED 550,000 during the review period.',
    observationIds: ['EV-001', 'EV-004'],
    documents: [
      { name: 'ap-access-report.xlsx', size: 521_000, url: 'images/avatars/default-avatar.jpg' },
      { name: 'transaction-log-q1.pdf', size: 189_400 },
      { name: 'remediation-plan.docx', size: 74_200 },
    ],
  },
  {
    id: 'FND-002', title: 'Vendor master file changes lack dual approval',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Procurement & Supply Chain', severity: 'high', status: 'in-progress',
    dueDate: new Date('2026-06-30'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 75000,
    owner: { fullName: 'James Okafor', avatarUrl: '', id: 'USER#124' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-02-05'),
    description:
      'Changes to the vendor master file (bank details, address, payment terms) can be made by a single procurement user with no secondary approval workflow. ' +
      'This exposes the organisation to fraudulent redirections of vendor payments.',
    observationIds: ['EV-004'],
    documents: [
      { name: 'vendor-master-changes-log.xlsx', size: 312_000 },
      { name: 'procurement-policy-v3.pdf', size: 245_000 },
    ],
  },
  {
    id: 'FND-003', title: 'Password policy non-compliant on legacy ERP',
    subDivision: 'Information Technology', severity: 'high', status: 'open',
    dueDate: new Date('2026-06-20'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: true, previousOccurrenceId: 'FND-OLD-003',
    financialImpact: 0,
    owner: { fullName: 'Priya Nair', avatarUrl: '', id: 'USER#125' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'External Audit', subscope: 'Statutory Audit', taskId: 'TSK-002',
    risk: 'IT TAX risks',
    createdAt: new Date('2026-02-18'),
    description:
      'The legacy ERP system (v6.2) enforces a minimum password length of only 6 characters with no complexity requirements and no account lockout after failed attempts. ' +
      'This is a repeat finding from the FY2024 audit. No remediation has been implemented.',
    observationIds: ['EV-002', 'EV-005'],
    documents: [
      { name: 'erp-password-policy-screenshot.pdf', size: 98_000 },
      { name: 'it-security-baseline.docx', size: 156_000 },
      { name: 'previous-finding-FND-OLD-003.pdf', size: 201_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },
  {
    id: 'FND-004', title: 'Bank reconciliations delayed beyond 30 days',
    assignedAuditor: TEAM_AUDITORS.david,
    subDivision: 'Finance & Accounting', severity: 'medium', status: 'responded',
    dueDate: new Date('2026-07-10'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 20000,
    owner: { fullName: 'Carlos Mendez', avatarUrl: '', id: 'USER#126' },
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio',
    scope: 'Risk Management', subscope: 'Operational Risk', taskId: 'TSK-001',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-02-22'),
    description:
      'Bank reconciliations for 4 of the 7 accounts reviewed were not performed within the required 30-day period. ' +
      'The longest delay observed was 67 days for the AED current account ending 4821. ' +
      'Management has acknowledged the issue and cited staffing shortages as the root cause.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'bank-reconciliation-summary.xlsx', size: 438_000 },
      { name: 'management-response-letter.pdf', size: 112_000 },
    ],
  },
  {
    id: 'FND-005', title: 'Fixed asset register not updated quarterly',
    assignedAuditor: TEAM_AUDITORS.emma,
    subDivision: 'Finance & Accounting', severity: 'medium', status: 'verified',
    dueDate: new Date('2026-05-31'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'Aisha Rahman', avatarUrl: '', id: 'USER#127' },
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-003',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-01-28'),
    description:
      'The fixed asset register has not been updated with the Q3 and Q4 2025 additions. ' +
      'A total of 23 new assets (valued at AED 1.2M) were identified in the physical count that are absent from the register. ' +
      'This affects the accuracy of depreciation calculations and the balance sheet.',
    observationIds: ['EV-001', 'EV-003'],
    documents: [
      { name: 'fixed-asset-register-v2.xlsx', size: 682_000 },
      { name: 'physical-count-report.pdf', size: 320_000 },
    ],
  },
  {
    id: 'FND-006', title: 'Privileged access reviews overdue by 2 quarters',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Information Technology', severity: 'critical', status: 'escalated',
    dueDate: new Date('2026-02-28'), daysOverdue: 103,
    flaggedForEscalation: true, isRepeated: false,
    financialImpact: 200000,
    owner: { fullName: 'David Chen', avatarUrl: '', id: 'USER#128' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Regulatory', subscope: 'AML / CFT', taskId: 'TSK-002',
    risk: 'IT TAX risks',
    createdAt: new Date('2025-12-01'),
    description:
      'Quarterly privileged access reviews have not been conducted for two consecutive quarters (Q3 and Q4 2025). ' +
      '14 former employees retain active system administrator accounts. ' +
      '3 accounts have logged activity in the last 30 days. ' +
      'This presents a critical insider threat risk and regulatory non-compliance.',
    observationIds: ['EV-002', 'EV-005'],
    documents: [
      { name: 'privileged-access-audit-log.xlsx', size: 504_000 },
      { name: 'terminated-employees-list.pdf', size: 88_000 },
      { name: 'access-review-policy.docx', size: 134_000 },
      { name: 'escalation-memo.pdf', size: 65_000 },
    ],
  },
  {
    id: 'FND-007', title: 'Travel & expense claims missing receipts > AED 500',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Human Resources', severity: 'low', status: 'closed',
    dueDate: new Date('2026-04-30'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 8500,
    owner: { fullName: 'Fatima Al Zaabi', avatarUrl: '', id: 'USER#129' },
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-003',
    risk: 'Risk in Human Resources',
    createdAt: new Date('2026-01-15'),
    description:
      '18 out of 62 travel and expense claims reviewed (29%) were missing original receipts for items exceeding AED 500. ' +
      'The total unsupported expenditure amounts to AED 8,500. ' +
      'The HR expense policy requires original receipts for all claims above AED 200.',
    observationIds: ['EV-003'],
    documents: [
      { name: 'expense-claims-sample.xlsx', size: 218_000 },
      { name: 'hr-expense-policy-2025.pdf', size: 175_000 },
    ],
  },
  {
    id: 'FND-008', title: 'Contract management system access not role-based',
    assignedAuditor: TEAM_AUDITORS.david,
    subDivision: 'Legal & Governance', severity: 'high', status: 'in-progress',
    dueDate: new Date('2026-07-25'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 50000,
    owner: { fullName: 'Omar Al Hashimi', avatarUrl: '', id: 'USER#130' },
    company: 'Al Waha Construction & Contracting', division: 'Dubai Investment Park Office',
    scope: 'Regulatory', subscope: 'Data Privacy', taskId: 'TSK-004',
    risk: 'IT TAX risks',
    createdAt: new Date('2026-02-10'),
    description:
      'The contract management system grants all Legal department users full read/write/delete access to all contracts, ' +
      'including confidential M&A and litigation documents. ' +
      'Role-based access control has not been implemented, contrary to the data classification policy.',
    observationIds: ['EV-002', 'EV-004'],
    documents: [
      { name: 'contract-system-user-list.xlsx', size: 195_000 },
      { name: 'data-classification-policy.pdf', size: 220_000 },
      { name: 'rbac-gap-analysis.docx', size: 88_000 },
    ],
  },
  {
    id: 'FND-009', title: 'Payroll changes not reviewed by line managers',
    subDivision: 'Human Resources', severity: 'critical', status: 'open',
    dueDate: new Date('2026-06-15'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 300000,
    owner: { fullName: 'Lena Hoffmann', avatarUrl: '', id: 'USER#131' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Risk Management', subscope: 'Operational Risk', taskId: 'TSK-003',
    risk: 'Risk in Human Resources',
    createdAt: new Date('2026-03-02'),
    description:
      'Payroll changes (salary adjustments, allowances, new joiners) processed during Q1 2026 were not reviewed or approved by the relevant line managers before payroll run. ' +
      '37 changes totalling AED 300,000 in additional payroll costs were processed solely by HR without secondary authorisation.',
    observationIds: ['EV-003'],
    documents: [
      { name: 'payroll-change-log-q1-2026.xlsx', size: 760_000 },
      { name: 'payroll-approval-policy.pdf', size: 145_000 },
      { name: 'hr-interview-notes.docx', size: 56_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },
  {
    id: 'FND-010', title: 'Disaster recovery plan not tested in 18 months',
    assignedAuditor: TEAM_AUDITORS.emma,
    subDivision: 'Information Technology', severity: 'high', status: 'open',
    dueDate: new Date('2026-08-01'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: true, previousOccurrenceId: 'FND-OLD-010',
    financialImpact: 0,
    owner: { fullName: 'Priya Nair', avatarUrl: '', id: 'USER#125' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'External Audit', subscope: 'Statutory Audit', taskId: 'TSK-005',
    risk: 'IT TAX risks',
    createdAt: new Date('2026-03-10'),
    description:
      'The disaster recovery plan has not been tested since December 2024 (18 months). ' +
      'The last test identified 4 critical gaps which were documented but not fully resolved. ' +
      'Regulatory requirements mandate annual DR testing. This is a repeated finding from FY2024.',
    observationIds: ['EV-002', 'EV-005'],
    documents: [
      { name: 'dr-plan-v4.docx', size: 412_000 },
      { name: 'last-dr-test-report-dec2024.pdf', size: 298_000 },
      { name: 'gap-remediation-tracker.xlsx', size: 174_000 },
    ],
  },
  {
    id: 'FND-011', title: 'Inventory count variances not investigated timely',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Operations', severity: 'medium', status: 'in-progress',
    dueDate: new Date('2026-07-05'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 45000,
    owner: { fullName: 'Marcus Johnson', avatarUrl: '', id: 'USER#132' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-02-28'),
    description:
      'Inventory count variances exceeding AED 1,000 identified during the Q4 2025 physical count have not been investigated. ' +
      '12 variance items totalling AED 45,000 remain unexplained after 90 days. ' +
      'The inventory policy requires investigation within 30 days.',
    observationIds: ['EV-001', 'EV-004'],
    documents: [
      { name: 'inventory-variance-report-q4.xlsx', size: 530_000 },
      { name: 'physical-count-sheets.pdf', size: 870_000 },
    ],
  },
  {
    id: 'FND-012', title: 'Journal entry approval controls bypassed',
    assignedAuditor: TEAM_AUDITORS.david,
    subDivision: 'Finance & Accounting', severity: 'critical', status: 'overdue',
    dueDate: new Date('2026-04-01'), daysOverdue: 71,
    flaggedForEscalation: true, isRepeated: false,
    financialImpact: 500000,
    owner: { fullName: 'Sarah Mitchell', avatarUrl: '', id: 'USER#123' },
    company: 'Kanz Al Emarat Jewellery', division: 'Ras Al Khaimah Showroom',
    scope: 'Risk Management', subscope: 'Credit Risk', taskId: 'TSK-001',
    risk: 'Risk related to accounts',
    createdAt: new Date('2025-12-15'),
    description:
      'A system configuration error introduced in the November 2025 upgrade allows journal entries above AED 50,000 to be posted without the mandatory second-level approval. ' +
      '23 journal entries totalling AED 500,000 were posted in this manner between November 2025 and January 2026. ' +
      '5 entries have been flagged as potentially fictitious pending further investigation.',
    observationIds: ['EV-001', 'EV-002'],
    documents: [
      { name: 'je-bypass-evidence.xlsx',          size: 622_000 },
      { name: 'system-config-change-log.pdf',      size: 178_000 },
      { name: 'flagged-entries-analysis.xlsx',     size: 294_000 },
      { name: 'forensic-review-memo.docx',         size: 105_000 },
    ],
  },
  {
    id: 'FND-013', title: 'Overtime approvals recorded after payroll cutoff',
    subDivision: 'Human Resources', severity: 'medium', status: 'in-progress',
    dueDate: new Date('2026-07-18'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 12000,
    owner: { fullName: 'Fatima Al Zaabi', avatarUrl: '', id: 'USER#129' },
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-006',
    risk: 'Risk in Human Resources',
    createdAt: new Date('2026-03-05'),
    description:
      'Overtime approvals for 9 of 40 sampled timesheets were recorded by the line manager after the payroll cutoff date, ' +
      'meaning the hours were paid before formal sign-off was obtained. Remediation is in progress with a revised approval workflow.',
    observationIds: ['EV-003'],
    documents: [
      { name: 'overtime-approval-sample.xlsx', size: 164_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },
  {
    id: 'FND-014', title: 'Visitor log retention shorter than policy requires',
    subDivision: 'Operations', severity: 'low', status: 'escalated',
    dueDate: new Date('2026-05-20'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'Marcus Johnson', avatarUrl: '', id: 'USER#132' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-006',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-03-08'),
    description:
      'Warehouse visitor logs are retained for 60 days, short of the 12-month minimum set by the facilities security policy. ' +
      'Sent to the site security lead for review pending a retention-schedule update.',
    observationIds: ['EV-004'],
    documents: [
      { name: 'visitor-log-retention-review.xlsx', size: 58_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },
  {
    id: 'FND-015', title: 'Supplier onboarding checklist missing tax-status check',
    subDivision: 'Procurement & Supply Chain', severity: 'medium', status: 'verified',
    dueDate: new Date('2026-04-12'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 5000,
    owner: { fullName: 'James Okafor', avatarUrl: '', id: 'USER#124' },
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-006',
    risk: 'Risk related to accounts',
    createdAt: new Date('2026-01-20'),
    description:
      'The supplier onboarding checklist did not require verification of tax registration status before activation. ' +
      'Procurement has since added the check and management has confirmed remediation is complete and verified.',
    observationIds: ['EV-004'],
    documents: [
      { name: 'onboarding-checklist-v2.pdf', size: 96_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },
  {
    id: 'FND-016', title: 'Petty cash float count sheet unsigned',
    subDivision: 'Finance & Accounting', severity: 'low', status: 'closed',
    dueDate: new Date('2026-02-10'), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 1200,
    owner: { fullName: 'Aisha Rahman', avatarUrl: '', id: 'USER#127' },
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-006',
    risk: 'Risk related to accounts',
    createdAt: new Date('2025-12-20'),
    description:
      'The weekly petty cash float count sheet for the store was not signed off by the branch manager on 2 occasions. ' +
      'Corrective action was taken and the finding was closed after a follow-up count confirmed no variance.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'petty-cash-count-log.xlsx', size: 42_000 },
    ],
    assignedAuditor: { fullName: 'Bob Smith', avatarUrl: '', id: 'bob' },
  },

  /* ── Recent auditor-team findings ─────────────────────────────────────
   * Dated relative to today (daysFromToday) so the team overview's
   * "Findings Aging" chart always has findings in the 0–7, 8–30 and 31–60
   * day buckets — the older findings above all sit in 60+.
   * ──────────────────────────────────────────────────────────────────── */
  {
    id: 'FND-017', title: 'Customer credit limits overridden without approval',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Finance & Accounting', severity: 'high', status: 'open',
    dueDate: daysFromToday(25), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 85000,
    owner: { fullName: 'Sarah Mitchell', avatarUrl: '', id: 'USER#123' },
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-001',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-3),
    description:
      'Sales staff were able to override customer credit limits at order entry without a documented approval from the credit controller. ' +
      '11 overrides were identified in the sample period, 4 of which relate to customers already past due.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'credit-limit-override-log.xlsx', size: 133_000 },
    ],
  },
  {
    id: 'FND-018', title: 'Goods received notes raised after invoice posting',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Procurement & Supply Chain', severity: 'medium', status: 'open',
    dueDate: daysFromToday(30), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 18000,
    owner: { fullName: 'James Okafor', avatarUrl: '', id: 'USER#124' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-5),
    description:
      'In 7 of 30 sampled purchases the goods received note was created after the supplier invoice had been posted, ' +
      'undermining the three-way match control.',
    observationIds: ['EV-004'],
    documents: [
      { name: 'grn-invoice-timing-sample.xlsx', size: 97_000 },
    ],
  },
  {
    id: 'FND-019', title: 'Shared login used on warehouse scanning terminals',
    assignedAuditor: TEAM_AUDITORS.emma,
    subDivision: 'Operations', severity: 'low', status: 'open',
    dueDate: daysFromToday(40), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'Marcus Johnson', avatarUrl: '', id: 'USER#132' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-006',
    risk: 'IT TAX risks',
    createdAt: daysFromToday(-1),
    description:
      'Handheld scanning terminals in the warehouse are operated under one shared login, so stock movements cannot be traced to an individual operator.',
    observationIds: ['EV-002'],
    documents: [],
  },
  {
    id: 'FND-020', title: 'Unreconciled suspense account balance above AED 250,000',
    assignedAuditor: TEAM_AUDITORS.david,
    subDivision: 'Finance & Accounting', severity: 'critical', status: 'in-progress',
    dueDate: daysFromToday(10), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 250000,
    owner: { fullName: 'Aisha Rahman', avatarUrl: '', id: 'USER#127' },
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-003',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-12),
    description:
      'The general ledger suspense account carries an unreconciled balance of AED 250,000 accumulated over three months. ' +
      'Finance has started clearing the items; remediation is in progress.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'suspense-account-ageing.xlsx', size: 211_000 },
    ],
  },
  {
    id: 'FND-021', title: 'Leaver access not revoked within 24 hours',
    assignedAuditor: TEAM_AUDITORS.emma,
    subDivision: 'Information Technology', severity: 'medium', status: 'responded',
    dueDate: daysFromToday(15), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'David Chen', avatarUrl: '', id: 'USER#128' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Regulatory', subscope: 'Data Privacy', taskId: 'TSK-002',
    risk: 'IT TAX risks',
    createdAt: daysFromToday(-20),
    description:
      'Network access for 6 of 15 leavers in the review period was revoked between 3 and 9 days after their last working day, ' +
      'against a 24-hour policy requirement. Management has responded with a revised HR-to-IT notification process.',
    observationIds: ['EV-002', 'EV-005'],
    documents: [
      { name: 'leaver-access-review.xlsx', size: 76_000 },
    ],
  },
  {
    id: 'FND-022', title: 'Training records incomplete for mandatory compliance courses',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Human Resources', severity: 'low', status: 'in-progress',
    dueDate: daysFromToday(20), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'Fatima Al Zaabi', avatarUrl: '', id: 'USER#129' },
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-006',
    risk: 'Risk in Human Resources',
    createdAt: daysFromToday(-26),
    description:
      'Completion records for the annual anti-money-laundering course were missing for 14% of staff in scope.',
    observationIds: ['EV-003'],
    documents: [],
  },
  {
    id: 'FND-023', title: 'Discount approvals exceed delegated authority limits',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Finance & Accounting', severity: 'high', status: 'open',
    dueDate: daysFromToday(5), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 64000,
    owner: { fullName: 'Carlos Mendez', avatarUrl: '', id: 'USER#126' },
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio',
    scope: 'Risk Management', subscope: 'Operational Risk', taskId: 'TSK-001',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-40),
    description:
      'Store managers approved sales discounts of up to 35%, above their 15% delegated authority, on 9 transactions totalling AED 64,000.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'discount-approval-sample.xlsx', size: 88_000 },
    ],
  },
  {
    id: 'FND-024', title: 'Duplicate vendor records in master file',
    assignedAuditor: TEAM_AUDITORS.david,
    subDivision: 'Procurement & Supply Chain', severity: 'medium', status: 'rejected',
    dueDate: daysFromToday(-10), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 0,
    owner: { fullName: 'James Okafor', avatarUrl: '', id: 'USER#124' },
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-45),
    description:
      'Suspected duplicate vendor records were raised for review; management evidenced that the records belong to separate legal entities and the finding was rejected.',
    observationIds: ['EV-004'],
    documents: [],
  },
  {
    id: 'FND-025', title: 'Cash-in-transit handover not dual-signed',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Operations', severity: 'low', status: 'verified',
    dueDate: daysFromToday(-5), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 3000,
    owner: { fullName: 'Marcus Johnson', avatarUrl: '', id: 'USER#132' },
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship',
    scope: 'Internal Audit', subscope: 'Financial Controls', taskId: 'TSK-003',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-52),
    description:
      'Cash-in-transit handover sheets were signed by only the store cashier on 5 occasions. A dual-signature step has been added and verified by audit.',
    observationIds: ['EV-001'],
    documents: [],
  },

  /* ── Al Noor Jewellery Group → Sharjah Showroom → Retail Operations ──
   * Findings backing the open recommendations REC-006 / REC-007 shown on
   * the client Recommendations page.
   * ──────────────────────────────────────────────────────────────────── */
  {
    id: 'FND-026', title: 'Showroom display stock not reconciled at day-end',
    assignedAuditor: TEAM_AUDITORS.alice,
    subDivision: 'Retail Operations', severity: 'high', status: 'open',
    dueDate: daysFromToday(30), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 120000,
    owner: { fullName: 'Sarah Mitchell', avatarUrl: '', id: 'USER#123' },
    company: 'Al Noor Jewellery Group', division: 'Sharjah Showroom',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-7),
    description:
      'Gold and diamond pieces moved between the display counters and the showroom vault are not reconciled against the POS stock report at day-end. ' +
      'On 6 of 20 days sampled, the closing display count differed from the system balance by up to 14 pieces (approx. AED 120,000) with no documented follow-up.',
    observationIds: ['EV-001'],
    documents: [
      { name: 'sharjah-display-stock-counts.xlsx', size: 142_000 },
    ],
  },
  {
    id: 'FND-027', title: 'Sales returns and exchanges processed without manager sign-off',
    assignedAuditor: TEAM_AUDITORS.carol,
    subDivision: 'Retail Operations', severity: 'medium', status: 'open',
    dueDate: daysFromToday(45), daysOverdue: undefined,
    flaggedForEscalation: false, isRepeated: false,
    financialImpact: 38000,
    owner: { fullName: 'Sarah Mitchell', avatarUrl: '', id: 'USER#123' },
    company: 'Al Noor Jewellery Group', division: 'Sharjah Showroom',
    scope: 'Internal Audit', subscope: 'Operational Review', taskId: 'TSK-004',
    risk: 'Risk related to accounts',
    createdAt: daysFromToday(-4),
    description:
      'Sales staff at the Sharjah Showroom can process customer returns and exchanges on the POS without a showroom manager override. ' +
      '9 of 25 sampled returns (AED 38,000) had no manager approval and 3 lacked the original sales receipt.',
    observationIds: ['EV-004'],
    documents: [
      { name: 'sharjah-returns-sample.xlsx', size: 64_000 },
    ],
  },
];
