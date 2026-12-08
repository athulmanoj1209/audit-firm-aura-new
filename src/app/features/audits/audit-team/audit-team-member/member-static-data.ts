// Audit-team member seeds. The audit-firm team lives here; the internal-audit
// teams (DAR Exchange / XYZ Broadcast / Lulu Exchange) live in
// member-static-indi-org.data.ts and its siblings. Org fields (company /
// division / sub-division) are real units from the matching org seed, so they
// show up in the members listing's Company → Division → Sub-Division filters.
// Hierarchy (same ids in every client): 6 Partner → 1 Manager → 2/3/9/13/14;
// 6 → 4 → 7; 2 → 5; 6 → 8 → 10/15; 6 → 11 → 12/16.
import { CLIENT_MODE_VALUE } from '@/app/core/config/client-mode';
import type { Member, MemberSeed } from './models/member.model';
import { buildMemberRoster } from './helper/member-roster.helper';
import { MEMBER_INDI_ORG_SEEDS } from './member-static-indi-org.data';

const AUDIT_FIRM_MEMBER_SEEDS: MemberSeed[] = [
  {
    id: '1', name: 'Michael Chen', designation: 'Audit Manager',
    yearsOfExperience: 10, expertise: 'AML, Treasury, Financial Crime',
    email: 'michael.chen@cygnus.ae', phone: '+971 50 110 0022', teamsZoomId: 'michael.chen',
    workloadPct: 80, hourlyCostRate: 120, assignedHours: 160, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2024-11-12'),
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship', subDivision: 'Finance & Accounting',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance & Accounting', 'Gold & Diamond Sourcing', 'Retail Operations'],
    reportsToId: '6',
  },
  {
    id: '2', name: 'Amy Elsner', designation: 'Senior Auditor',
    yearsOfExperience: 7, expertise: 'Finance, HR, Payroll',
    email: 'amy.elsner@cygnus.ae', phone: '+971 55 222 3344', teamsZoomId: 'amy.elsner',
    workloadPct: 65, hourlyCostRate: 95, assignedHours: 130, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2024-12-01'),
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship', subDivision: 'Retail Operations',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Retail Operations', 'Finance & Accounting'],
    reportsToId: '1',
  },
  {
    id: '3', name: 'Asiya Javayant', designation: 'Auditor',
    yearsOfExperience: 4, expertise: 'IT, Operations',
    email: 'asiya.j@cygnus.ae', phone: '+971 56 999 8877',
    workloadPct: 45, hourlyCostRate: 75, assignedHours: 90, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-01-09'),
    company: 'Al Noor Jewellery Group', division: 'Sharjah Showroom', subDivision: 'Loss Prevention & Security',
    region: 'UAE – Sharjah',
    assignedSubDivisions: ['Loss Prevention & Security', 'Retail Operations'],
    reportsToId: '1',
  },
  {
    id: '4', name: 'Ioni Bowcher', designation: 'Risk Officer',
    yearsOfExperience: 9, expertise: 'AML, Compliance, Regulatory',
    email: 'ioni.b@cygnus.ae', phone: '+971 50 411 5566', teamsZoomId: 'ioni.bowcher',
    workloadPct: 90, hourlyCostRate: 110, assignedHours: 180, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-02-18'),
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio', subDivision: 'Design & Merchandising',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Design & Merchandising', 'Gold & Diamond Sourcing', 'E-Commerce'],
    reportsToId: '6',
  },
  {
    id: '5', name: 'Xu Xuefeng', designation: 'Analyst',
    yearsOfExperience: 3, expertise: 'Finance, IT',
    email: 'xu.x@cygnus.ae', phone: '+971 55 100 2030',
    workloadPct: 30, hourlyCostRate: 65, assignedHours: 60, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-03-22'),
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship', subDivision: 'Inventory & Warehousing',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Inventory & Warehousing'],
    reportsToId: '2',
  },
  {
    id: '6', name: 'Stephen Shaw', designation: 'Audit Partner',
    yearsOfExperience: 15, expertise: 'Treasury, Finance, Strategy, Governance',
    email: 'stephen.s@cygnus.ae', phone: '+966 50 555 6677', teamsZoomId: 'stephen.shaw',
    workloadPct: 70, hourlyCostRate: 180, assignedHours: 140, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-04-05'),
    company: 'Falcon Gulf Jewellery Trading', division: 'Abu Dhabi Corniche Showroom', subDivision: 'Retail Operations',
    region: 'UAE – Abu Dhabi',
    assignedSubDivisions: ['Retail Operations', 'Showroom Operations', 'Finance & Accounting'],
  },
  {
    id: '7', name: 'Anna Fali', designation: 'Compliance Officer',
    yearsOfExperience: 6, expertise: 'HR, Operations, Policy',
    email: 'anna.f@cygnus.ae', phone: '+974 33 220 1100', teamsZoomId: 'anna.fali',
    workloadPct: 55, hourlyCostRate: 90, assignedHours: 110, totalCapacityHours: 200,
    blocked: true, createdAt: new Date('2025-06-14'),
    company: 'Zumurrud Diamonds LLC', division: 'Dubai Design District Studio', subDivision: 'E-Commerce',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['E-Commerce'],
    reportsToId: '4',
  },
  {
    id: '8', name: 'Bernardo Dominic', designation: 'Senior Auditor',
    yearsOfExperience: 8, expertise: 'AML, IT, Cybersecurity',
    email: 'bernardo.d@cygnus.ae', phone: '+965 99 888 7766', teamsZoomId: 'bernardo.dominic',
    workloadPct: 85, hourlyCostRate: 105, assignedHours: 170, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-07-30'),
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk', subDivision: 'Hallmarking & Certification',
    region: 'UAE – Ajman',
    assignedSubDivisions: ['Hallmarking & Certification', 'Retail Operations'],
    reportsToId: '6',
  },
  {
    id: '9', name: 'Elwin Sharvill', designation: 'Junior Auditor',
    yearsOfExperience: 2, expertise: 'Finance',
    email: 'elwin.s@cygnus.ae', phone: '+973 36 770 4433',
    workloadPct: 40, hourlyCostRate: 55, assignedHours: 80, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-08-19'),
    company: 'Al Noor Jewellery Group', division: 'Sharjah Showroom', subDivision: 'Retail Operations',
    region: 'UAE – Sharjah',
    assignedSubDivisions: ['Retail Operations'],
    reportsToId: '1',
  },
  {
    id: '10', name: 'Ivan Magalhaes', designation: 'Auditor',
    yearsOfExperience: 5, expertise: 'IT, Operations',
    email: 'ivan.m@cygnus.ae', phone: '+968 92 113 2233',
    workloadPct: 60, hourlyCostRate: 80, assignedHours: 120, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-09-08'),
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk', subDivision: 'Human Resources',
    region: 'UAE – Ajman',
    assignedSubDivisions: ['Human Resources'],
    reportsToId: '8',
  },
  {
    id: '11', name: 'Onyama Limba', designation: 'Risk Officer',
    yearsOfExperience: 11, expertise: 'AML, Treasury, HR',
    email: 'onyama.l@cygnus.ae', phone: '+966 54 322 1100', teamsZoomId: 'onyama.limba',
    workloadPct: 95, hourlyCostRate: 125, assignedHours: 190, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-01-15'),
    company: 'Kanz Al Emarat Jewellery', division: 'Ras Al Khaimah Showroom', subDivision: 'Gold & Diamond Sourcing',
    region: 'UAE – Ras Al Khaimah',
    assignedSubDivisions: ['Gold & Diamond Sourcing', 'Finance & Accounting'],
    reportsToId: '6',
  },
  {
    id: '12', name: 'Reem Al Dosari', designation: 'Analyst',
    yearsOfExperience: 4, expertise: 'Operations, IT',
    email: 'reem.d@cygnus.ae', phone: '+966 56 778 9900',
    workloadPct: 35, hourlyCostRate: 70, assignedHours: 70, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-03-22'),
    company: 'Desert Rose Retail Group', division: 'Dubai Mall Flagship', subDivision: 'Customer Service',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Customer Service', 'Sales & Marketing'],
    reportsToId: '11',
  },
  {
    id: '13', name: 'Hannah Joseph', designation: 'Auditor',
    yearsOfExperience: 5, expertise: 'Finance, Inventory',
    email: 'hannah.j@cygnus.ae', phone: '+971 55 313 1313', teamsZoomId: 'hannah.joseph',
    workloadPct: 50, hourlyCostRate: 80, assignedHours: 100, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-05-04'),
    company: 'Al Noor Jewellery Group', division: 'Deira Gold Souk Flagship', subDivision: 'Finance & Accounting',
    region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance & Accounting', 'Inventory & Warehousing'],
    reportsToId: '1',
  },
  {
    id: '14', name: 'Rashid Al Ameri', designation: 'Junior Auditor',
    yearsOfExperience: 2, expertise: 'Retail, Operations',
    email: 'rashid.a@cygnus.ae', phone: '+971 56 314 1414',
    workloadPct: 38, hourlyCostRate: 55, assignedHours: 76, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-06-10'),
    company: 'Al Noor Jewellery Group', division: 'Sharjah Showroom', subDivision: 'Retail Operations',
    region: 'UAE – Sharjah',
    assignedSubDivisions: ['Retail Operations'],
    reportsToId: '1',
  },
  {
    id: '15', name: 'Lucas Pereira', designation: 'Auditor',
    yearsOfExperience: 6, expertise: 'IT, Hallmarking, Controls',
    email: 'lucas.p@cygnus.ae', phone: '+971 50 315 1515', teamsZoomId: 'lucas.pereira',
    workloadPct: 58, hourlyCostRate: 85, assignedHours: 116, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-07-01'),
    company: 'Marwa Gold & Gems', division: 'Ajman Central Souk', subDivision: 'Hallmarking & Certification',
    region: 'UAE – Ajman',
    assignedSubDivisions: ['Hallmarking & Certification'],
    reportsToId: '8',
  },
  {
    id: '16', name: 'Mariam Saleh', designation: 'Analyst',
    yearsOfExperience: 3, expertise: 'Sourcing, Data Analytics',
    email: 'mariam.s@cygnus.ae', phone: '+971 55 316 1616',
    workloadPct: 32, hourlyCostRate: 65, assignedHours: 64, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-08-17'),
    company: 'Kanz Al Emarat Jewellery', division: 'Ras Al Khaimah Showroom', subDivision: 'Gold & Diamond Sourcing',
    region: 'UAE – Ras Al Khaimah',
    assignedSubDivisions: ['Gold & Diamond Sourcing'],
    reportsToId: '11',
  },
];

/**
 * The live audit-team roster every consumer imports (members listing, Auditor
 * Capacity). Picked at module scope by CLIENT_MODE_VALUE, like
 * DIVISION_STATIC_COMPANIES: the audit-firm team above, or the active
 * internal-audit client's team.
 */
export const MEMBER_STATIC_DATA: Member[] = buildMemberRoster(
  CLIENT_MODE_VALUE === 'internal-audit' ? MEMBER_INDI_ORG_SEEDS : AUDIT_FIRM_MEMBER_SEEDS,
);
