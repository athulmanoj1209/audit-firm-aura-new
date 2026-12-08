import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import { COMPANIES_SEED } from '@/app/features/audits/organization/company/company-static-indi-org.data';
import { SCOPE_INDI_ORG_COMPANIES } from '@/app/features/audits/audit-plan/scope/audit-scope-static-indi-org.data';
import type { Observation, OrgScopeCombo } from '../models/observation.model';

/* Observation seed rows. Kept out of observation-list.component.ts so
   other features (e.g. the Add Evidence drawer) can read observations without
   importing a component — that import created a circular dependency via
   execution-requests-list.component.ts. The Observation model lives in
   ../models/observation.model.ts. */

// The single company seeded for the active internal-audit org (DAR Exchange,
// XYZ Broadcast, ...) — see INTERNAL_AUDIT_CLIENT_KEY_VALUE in client-mode.ts.
export const INTERNAL_AUDIT_COMPANY_NAME = COMPANIES_SEED[0]?.companyName ?? '';

/**
 * Flattens a StaticCompany[] audit-scope catalog (DAR Exchange / XYZ
 * Broadcast — see audit-scope-static-indi-org.data.ts) into one
 * {division, sub-division, scope, subscope} combo per real top-level
 * scope/sub-scope pair — a top-level scope with no children (parentScopeId
 * pointing to it) yields one combo with subscope: '' (e.g. HR Dept's
 * 'Human Resources / Emiratization'); one with children (e.g. AML/CFT
 * Compliance's 3 sub-scopes) yields one combo per child instead.
 */
function flattenScopeCombos(companies: typeof SCOPE_INDI_ORG_COMPANIES): OrgScopeCombo[] {
  const combos: OrgScopeCombo[] = [];
  companies.forEach(company => company.divisions.forEach(division => division.subDivisions.forEach(subDivision => {
    subDivision.scopes.filter(s => s.parentScopeId === null).forEach(top => {
      const subScopes = subDivision.scopes.filter(s => s.parentScopeId === top.id);
      if (subScopes.length === 0) {
        combos.push({ divisionName: division.divisionName, subDivisionName: subDivision.subDivisionName, scope: top.scopeName, subscope: '' });
      } else {
        subScopes.forEach(sub => combos.push({
          divisionName: division.divisionName, subDivisionName: subDivision.subDivisionName,
          scope: top.scopeName, subscope: sub.scopeName,
        }));
      }
    });
  })));
  return combos;
}

/**
 * In 'internal-audit' mode, the mock observations below get their
 * company/division/sub-division/scope/subscope overwritten (see
 * internalAuditOrgFields() and the observations signal further down) with
 * real combos cycled from the active org's audit-scope catalog
 * (SCOPE_INDI_ORG_COMPANIES) instead of the hardcoded 'audit-firm' values
 * baked into each MOCK record below, which belong to an unrelated
 * multi-company placeholder org and don't exist in either DAR Exchange's or
 * XYZ Broadcast's real sub-division/scope catalog. In 'audit-firm' mode the
 * MOCK records' own company/division/sub-division/scope/subscope values are
 * used as-is (already aligned to company-org-data.ts — see the long comment
 * near the top of this file).
 */
const INTERNAL_AUDIT_SCOPE_COMBOS: OrgScopeCombo[] =
  CLIENT_MODE_VALUE === 'internal-audit' ? flattenScopeCombos(SCOPE_INDI_ORG_COMPANIES) : [];

function internalAuditOrgFields(index: number, o: Observation): Pick<Observation, 'company' | 'division' | 'subDivision' | 'scope' | 'subscope'> {
  if (CLIENT_MODE_VALUE !== 'internal-audit' || INTERNAL_AUDIT_SCOPE_COMBOS.length === 0) {
    return { company: o.company, division: o.division, subDivision: o.subDivision, scope: o.scope, subscope: o.subscope };
  }
  const combo = INTERNAL_AUDIT_SCOPE_COMBOS[index % INTERNAL_AUDIT_SCOPE_COMBOS.length];
  return {
    company: INTERNAL_AUDIT_COMPANY_NAME,
    division: combo.divisionName,
    subDivision: combo.subDivisionName,
    scope: combo.scope,
    subscope: combo.subscope,
  };
}

/* ── Mock data ──────────────────────────────────────────────────── */
const MOCK: Observation[] = [
  {
    id: 'OBS-001',
    title: 'Lack of segregation of duties in payment approval',
    description: 'The same individual has authority to both create and approve payments in the ERP system, creating a significant risk of fraudulent disbursements. No compensating control (such as an automated exception report or dual-sign-off rule) is in place. During testing, 14 transactions totalling AED 2.3 million were found to have been approved by their own initiator. Immediate remediation is required: roles should be split and a monthly reconciliation report should be introduced.',
    riskRating: 'critical',
    scope: 'Procurement Audit',
    subscope: '',
    taskId: 'TSK-001', findingTitle: 'Segregation of duties gap',
    evidenceIds: ['EV-001', 'EV-006', 'EV-010'],
    status: 'submitted', auditor: 'Athul Manoj',
    createdDate: new Date('2025-03-10'),
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship', subDivision: 'Finance & Accounting',
    isActive: true,
  },
  {
    id: 'OBS-002',
    title: 'User access rights not reviewed for over 12 months',
    description: 'Quarterly user access reviews mandated by the Information Security Policy have not been performed. A total of 47 active accounts belong to employees who have left the organisation or changed roles. Three of these accounts still hold elevated administrator privileges. The absence of a formal joiner-mover-leaver process exposes the company to insider-threat and data-exfiltration risk. Recommendation: implement a quarterly certification process using the IAM module already licensed.',
    riskRating: 'high',
    scope: 'Internal Controls Review',
    subscope: '',
    taskId: 'TSK-002', findingTitle: 'Stale user accounts with active privileges',
    evidenceIds: ['EV-002', 'EV-007'],
    status: 'reviewed', auditor: 'Sara Ahmed',
    createdDate: new Date('2025-03-15'),
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ', subDivision: 'Information Technology',
    isActive: true,
  },
  {
    id: 'OBS-003',
    title: 'HR policy document not updated following 2024 regulatory amendments',
    description: 'The employee handbook and HR policy manual were last revised in January 2023. Subsequent UAE Labour Law amendments (effective February 2024) introduced mandatory provisions on remote-work entitlements, parental leave, and end-of-service gratuity calculations that are not reflected in the current documentation. During staff interviews, four HR officers were unaware of the updated parental-leave entitlement. Non-compliance exposes the firm to regulatory penalties and potential employment disputes.',
    riskRating: 'medium',
    scope: 'Fixed Assets Verification',
    subscope: 'Control Design Assessment',
    taskId: 'TSK-003', findingTitle: 'Outdated HR policy documentation',
    evidenceIds: ['EV-003', 'EV-008'],
    status: 'approved', auditor: 'John Smith',
    createdDate: new Date('2025-03-20'),
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk', subDivision: 'Human Resources',
    isActive: true,
  },
  {
    id: 'OBS-004',
    title: 'Critical security patches deployed 45+ days beyond SLA',
    description: 'The IT patch management policy requires critical and high-severity patches to be applied within 14 days of vendor release. Testing of 32 servers and 120 workstations found that the average deployment lag for critical patches during Q1 2025 was 48 days, with the worst case reaching 91 days. Five servers remain unpatched for CVE-2024-21762 (CVSS 9.8). Delayed patching significantly increases the attack surface and violates the group\'s ISO 27001 control objectives.',
    riskRating: 'high',
    scope: 'Related Party Transactions Review',
    subscope: '',
    taskId: 'TSK-005', findingTitle: 'Patch management SLA breaches',
    evidenceIds: ['EV-005', 'EV-009', 'EV-011'],
    status: 'draft', auditor: 'Athul Manoj',
    createdDate: new Date('2025-04-01'),
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ', subDivision: 'Information Technology',
    isActive: true,
  },
  {
    id: 'OBS-005',
    title: 'Vendor contracts missing AML screening and renewal clauses',
    description: 'A sample of 20 vendor contracts reviewed against the AML/CFT policy revealed that 12 contracts do not include mandatory sanctions-screening provisions or automatic annual renewal triggers. Two of these vendors are categorised as high-risk due to operating in flagged jurisdictions. Under the CBUAE AML guidelines, all third-party relationships must be subject to ongoing due-diligence, including screening against HM Treasury, OFAC, and UN sanctions lists. Immediate contract addenda are required.',
    riskRating: 'low',
    scope: 'AML/CFT Compliance Review',
    subscope: 'Walkthrough Testing',
    taskId: 'TSK-004', findingTitle: 'Incomplete vendor AML/CFT clauses',
    evidenceIds: ['EV-004'],
    status: 'submitted', auditor: 'Meenu AM',
    createdDate: new Date('2025-04-05'),
    company: 'Al Waha Construction & Contracting', division: 'Dubai Investment Park Office', subDivision: 'Legal & Governance',
    isActive: true,
  },
  {
    id: 'OBS-006',
    title: 'No documented business continuity plan for core treasury operations',
    description: 'An assessment of the operational risk framework found that no formal Business Continuity Plan (BCP) exists for the treasury function, which processes an average of AED 85 million in transactions daily. The organisation last tested a BCP scenario in 2021. Three critical single points of failure were identified: sole dependency on one treasury dealer, a single Bloomberg terminal, and a single banking relationship for same-day settlement. Any disruption could result in material financial loss and reputational damage.',
    riskRating: 'critical',
    scope: 'Revenue Recognition Review',
    subscope: '',
    taskId: 'TSK-004', findingTitle: 'Absence of treasury BCP',
    evidenceIds: ['EV-006', 'EV-010', 'EV-012'],
    status: 'approved', auditor: 'Ivan Magalhaes',
    createdDate: new Date('2025-02-18'),
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ', subDivision: 'Operations',
    isActive: false,
  },
  {
    id: 'OBS-007',
    title: 'Personal data retained beyond legally mandated retention periods',
    description: 'A data privacy audit of the CRM and HR systems identified 9,400 customer records and 640 former-employee records that have been retained beyond the applicable UAE PDPL retention limits (5 years for customer data, 2 years post-employment for HR data). No automated data-purge schedule exists. The absence of a retention and disposal procedure creates exposure to regulatory penalties under the UAE Federal Decree-Law No. 45 of 2021 and potential reputational risk from a data breach involving outdated personal information.',
    riskRating: 'medium',
    scope: 'Related Party Transactions Review',
    subscope: '',
    taskId: 'TSK-003', findingTitle: 'Data retention policy non-compliance',
    evidenceIds: ['EV-003', 'EV-007'],
    status: 'reviewed', auditor: 'Priya Nair',
    createdDate: new Date('2025-04-12'),
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio', subDivision: 'E-Commerce',
    isActive: true,
  },
  {
    id: 'OBS-008',
    title: 'Transfer pricing documentation incomplete for intercompany transactions',
    description: 'A review of the tax audit file revealed that intercompany transfer pricing documentation does not comply with OECD guidelines for 8 out of 15 transactions tested. Local file documentation is missing functional analyses and benchmarking studies for management fees charged by the parent entity. The aggregate value of undocumented intercompany transactions in FY2024 is USD 12.4 million. Non-compliance with the UAE Corporate Tax Law transfer-pricing rules could result in adjustments and penalties during a tax authority examination.',
    riskRating: 'high',
    scope: 'Financial Statement Audit',
    subscope: 'Cash & Bank Testing',
    taskId: 'TSK-001', findingTitle: 'Transfer pricing documentation gaps',
    evidenceIds: ['EV-001', 'EV-008', 'EV-011'],
    status: 'submitted', auditor: 'Ravi Shankar',
    createdDate: new Date('2025-04-20'),
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio', subDivision: 'Finance & Accounting',
    isActive: true,
  },
  {
    id: 'OBS-009',
    title: 'Operational KPIs not monitored or reported at department level',
    description: 'An operational review of three business units (Procurement, Logistics, and Customer Service) found that department-level KPIs defined in the annual operating plan are not being tracked or reported. No dashboards, balanced scorecards, or exception reports exist below the executive level. As a result, performance deviations are identified only at the end of each quarter during management review, significantly reducing the ability to take corrective action in time. A management information framework should be established within 90 days.',
    riskRating: 'low',
    scope: 'Procurement Audit',
    subscope: '',
    taskId: 'TSK-003', findingTitle: 'Missing departmental performance monitoring',
    evidenceIds: ['EV-003'],
    status: 'draft', auditor: 'Meenu AM',
    createdDate: new Date('2025-05-02'),
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship', subDivision: 'Sales & Marketing',
    isActive: false,
  },
  {
    id: 'OBS-010',
    title: 'Credit concentration risk exceeds board-approved limits',
    description: 'An analysis of the loan book as at 31 March 2025 reveals that 38% of the total credit portfolio is exposed to a single industry sector (real estate), against a board-approved maximum concentration limit of 25%. Additionally, the top 5 borrowers account for 52% of total credit exposure, exceeding the individual-borrower limit of 10% of capital base for two counterparties. Breaching concentration limits without board waiver violates the credit risk policy and CBUAE prudential norms and must be escalated to the ALCO immediately.',
    riskRating: 'critical',
    scope: 'Internal Controls Review',
    subscope: '',
    taskId: 'TSK-002', findingTitle: 'Credit concentration limit breach',
    evidenceIds: ['EV-002', 'EV-006', 'EV-010', 'EV-012'],
    status: 'reviewed', auditor: 'Omar Al Farsi',
    createdDate: new Date('2025-04-28'),
    company: 'Kanz Al Emarat Jewellery', division: 'Ras Al Khaimah Showroom', subDivision: 'Finance & Accounting',
    isActive: true,
  },
  {
    id: 'OBS-011',
    title: 'Health and safety incident reporting process not consistently followed',
    description: 'A review of health and safety records across three operational sites found that only 34% of workplace incidents were formally reported within the required 24-hour window. Interviews with site supervisors revealed limited awareness of the mandatory reporting procedure introduced in the Q3 2024 policy update. Seven near-miss events in the past 6 months were not logged in the incident management system. Failure to report incidents may violate UAE Ministerial Resolution No. 32 of 1982 and exposes the firm to regulatory inspection findings and insurance invalidation.',
    riskRating: 'medium',
    scope: 'Payroll Audit',
    subscope: 'Sampling & Substantive Testing',
    taskId: 'TSK-003', findingTitle: 'HSE incident under-reporting',
    evidenceIds: ['EV-003', 'EV-009'],
    status: 'submitted', auditor: 'Layla Hassan',
    createdDate: new Date('2025-05-08'),
    company: 'Falcon Gulf Jewellery Trading', division: 'Al Ain Branch', subDivision: 'Retail Operations',
    isActive: true,
  },
  {
    id: 'OBS-012',
    title: 'IT disaster recovery runbooks outdated and untested since 2022',
    description: 'The IT disaster recovery (DR) runbooks for 11 critical business applications have not been updated since December 2022 and have not been subject to a full failover test since Q4 2022. Infrastructure changes in 2023–2024 (cloud migration, new firewall architecture, updated VLAN topology) are not reflected in the current documentation. During a tabletop exercise conducted as part of this audit, the DR team was unable to complete the recovery sequence for the core banking platform within the RTO of 4 hours. Runbooks must be updated and a live failover test scheduled within Q3 2025.',
    riskRating: 'low',
    scope: 'Financial Statement Audit',
    subscope: 'Cash & Bank Testing',
    taskId: 'TSK-005', findingTitle: 'DR runbooks stale and untested',
    evidenceIds: ['EV-005', 'EV-011'],
    status: 'approved', auditor: 'Ivan Magalhaes',
    createdDate: new Date('2025-05-14'),
    company: 'Gulf Horizon Logistics', division: 'Jebel Ali Free Zone HQ', subDivision: 'Information Technology',
    isActive: true,
  },
  {
    id: 'OBS-013',
    title: 'Purchase order approvals exceed delegated authority',
    description: 'Testing of a sample of high-value purchase orders found 3 instances where approval was granted above the delegated authority limit for that approver level. The purchase order approval matrix has not been updated to reflect the current authorisation policy. Recommend re-issuing the matrix and requiring re-training of approvers.',
    riskRating: 'high',
    scope: 'Procurement',
    subscope: 'Purchase Order Controls',
    taskId: 'TSK-056', findingTitle: 'Purchase orders approved above authorisation limit',
    evidenceIds: ['EV-017'],
    status: 'draft', auditor: 'Bob Smith',
    createdDate: new Date('2026-06-30'),
    company: 'Crowe KSA', division: 'Riyadh', subDivision: 'Procurement',
    isActive: true,
  },
  {
    id: 'OBS-014',
    title: 'Orphaned privileged IT accounts identified',
    description: 'Sample testing of privileged account listings identified 3 accounts belonging to employees who left the organisation more than 60 days prior, still holding active elevated access. No automated deprovisioning trigger exists for privileged roles.',
    riskRating: 'critical',
    scope: 'IT Controls',
    subscope: 'IT General Controls',
    taskId: 'TSK-052', findingTitle: 'Orphaned accounts identified',
    evidenceIds: ['EV-014'],
    status: 'submitted', auditor: 'Bob Smith',
    createdDate: new Date('2026-06-12'),
    company: 'Crowe KSA', division: 'Riyadh', subDivision: 'IT',
    isActive: true,
  },
  {
    id: 'OBS-015',
    title: 'Fixed asset capitalisation policy applied inconsistently',
    description: 'Two of the fixed asset additions sampled were expensed rather than capitalised, inconsistent with the documented capitalisation threshold policy. Reviewed with the Finance team; a correcting journal has been proposed.',
    riskRating: 'medium',
    scope: 'Fixed Assets',
    subscope: 'Financial Controls',
    taskId: 'TSK-053', findingTitle: 'Capitalisation policy applied inconsistently',
    // Left without evidence on purpose so it can be linked from the Add/Edit Evidence drawer.
    evidenceIds: [],
    status: 'reviewed', auditor: 'Bob Smith',
    createdDate: new Date('2026-06-16'),
    company: 'Crowe UAE', division: 'Dubai', subDivision: 'External Audit',
    isActive: true,
  },
  {
    id: 'OBS-016',
    title: 'Expense claim documentation gaps within tolerance',
    description: 'Of the 40 expense claims sampled, 2 had minor documentation gaps (missing itemised receipts under AED 200). Both fall within the policy\'s de-minimis tolerance and are not considered material. No further action required.',
    riskRating: 'low',
    scope: 'Expense Management',
    subscope: 'Operational Review',
    taskId: 'TSK-055', findingTitle: 'Minor policy deviations in travel claims',
    // Left without evidence on purpose so it can be linked from the Add/Edit Evidence drawer.
    evidenceIds: [],
    status: 'approved', auditor: 'Bob Smith',
    createdDate: new Date('2026-06-26'),
    company: 'Crowe UAE', division: 'Abu Dhabi', subDivision: 'Finance',
    isActive: true,
  },
];

// MOCK with company/division/sub-division/scope/subscope overridden per
// internalAuditOrgFields() above — the single source every consumer below
// (the observations signal, and the auditor-execution tab's summary/table
// helpers) reads from, so they all reflect the same real org data.
export const ORG_MOCK: Observation[] = MOCK.map((o, i) => ({ ...o, ...internalAuditOrgFields(i, o) }));
