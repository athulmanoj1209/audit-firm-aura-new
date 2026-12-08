// Audit-team seed used when CLIENT_MODE_VALUE is 'internal-audit' — the
// DAR Exchange team below (org fields match the DAR Exchange division /
// sub-division seeds, company 'ABC Broadcast'), or the XYZ Broadcast / Lulu
// Exchange team, picked by INTERNAL_AUDIT_CLIENT_KEY_VALUE (same switch as
// division-static-indi-org.data.ts). Hierarchy (same ids in every client):
// 6 Head of Audit → 1 Manager → 2/3/9/13/14; 6 → 4 → 7; 2 → 5; 6 → 8 → 10/15; 6 → 11 → 12/16.
import { INTERNAL_AUDIT_CLIENT_KEY_VALUE } from '@/app/core/config/client-mode';
import type { MemberSeed } from './models/member.model';
import { XYZ_BROADCAST_MEMBER_SEEDS } from './member-static-xyz-broadcast.data';
import { LULU_EXCHANGE_MEMBER_SEEDS } from './member-lulu-exchange.data';

const COMPANY = 'ABC Broadcast';

export const DAR_EXCHANGE_MEMBER_SEEDS: MemberSeed[] = [
  {
    id: '1', name: 'Hamid Qureshi', designation: 'Audit Manager',
    yearsOfExperience: 10, expertise: 'AML, Treasury, Financial Crime',
    email: 'hamid.qureshi@abcbroadcast.example', phone: '+971 50 201 1100', teamsZoomId: 'hamid.qureshi',
    workloadPct: 80, hourlyCostRate: 120, assignedHours: 160, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2024-11-12'),
    company: COMPANY, division: 'AML', subDivision: 'AML', region: 'UAE – Dubai',
    assignedSubDivisions: ['AML', 'Finance', 'RISK'],
    reportsToId: '6',
  },
  {
    id: '2', name: 'Divya Raman', designation: 'Senior Auditor',
    yearsOfExperience: 7, expertise: 'Finance, HR, Payroll',
    email: 'divya.raman@abcbroadcast.example', phone: '+971 55 202 2200', teamsZoomId: 'divya.raman',
    workloadPct: 65, hourlyCostRate: 95, assignedHours: 130, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2024-12-01'),
    company: COMPANY, division: 'Finance', subDivision: 'Finance', region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance', 'HR Dept'],
    reportsToId: '1',
  },
  {
    id: '3', name: 'Tariq Mahmood', designation: 'Auditor',
    yearsOfExperience: 4, expertise: 'IT, Operations',
    email: 'tariq.mahmood@abcbroadcast.example', phone: '+971 56 203 3300',
    workloadPct: 45, hourlyCostRate: 75, assignedHours: 90, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-01-09'),
    company: COMPANY, division: 'IT', subDivision: 'IT', region: 'UAE – Dubai',
    assignedSubDivisions: ['IT', 'BRANCH 1'],
    reportsToId: '1',
  },
  {
    id: '4', name: 'Maryam Al Falasi', designation: 'Risk Officer',
    yearsOfExperience: 9, expertise: 'Compliance, Regulatory',
    email: 'maryam.alfalasi@abcbroadcast.example', phone: '+971 50 204 4400', teamsZoomId: 'maryam.alfalasi',
    workloadPct: 90, hourlyCostRate: 110, assignedHours: 180, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-02-18'),
    company: COMPANY, division: 'RISK', subDivision: 'RISK', region: 'UAE – Dubai',
    assignedSubDivisions: ['RISK', 'CONSUMER PROTECTION'],
    reportsToId: '6',
  },
  {
    id: '5', name: 'Kevin DSouza', designation: 'Analyst',
    yearsOfExperience: 3, expertise: 'Finance, IT',
    email: 'kevin.dsouza@abcbroadcast.example', phone: '+971 55 205 5500',
    workloadPct: 30, hourlyCostRate: 65, assignedHours: 60, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-03-22'),
    company: COMPANY, division: 'Finance', subDivision: 'Finance', region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance'],
    reportsToId: '2',
  },
  {
    id: '6', name: 'Salem Al Nuaimi', designation: 'Audit Partner',
    yearsOfExperience: 15, expertise: 'Treasury, Governance, Strategy',
    email: 'salem.alnuaimi@abcbroadcast.example', phone: '+971 50 206 6600', teamsZoomId: 'salem.alnuaimi',
    workloadPct: 70, hourlyCostRate: 180, assignedHours: 140, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-04-05'),
    company: COMPANY, division: 'OPS', subDivision: 'BRANCH 1', region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance', 'AML', 'RISK', 'IT'],
  },
  {
    id: '7', name: 'Lina Haddad', designation: 'Compliance Officer',
    yearsOfExperience: 6, expertise: 'Consumer Protection, Policy',
    email: 'lina.haddad@abcbroadcast.example', phone: '+971 56 207 7700', teamsZoomId: 'lina.haddad',
    workloadPct: 55, hourlyCostRate: 90, assignedHours: 110, totalCapacityHours: 200,
    blocked: true, createdAt: new Date('2025-06-14'),
    company: COMPANY, division: 'CONSUMER PROTECTION', subDivision: 'CONSUMER PROTECTION', region: 'UAE – Dubai',
    assignedSubDivisions: ['CONSUMER PROTECTION'],
    reportsToId: '4',
  },
  {
    id: '8', name: 'Imran Sheikh', designation: 'Senior Auditor',
    yearsOfExperience: 8, expertise: 'AML, IT, Cybersecurity',
    email: 'imran.sheikh@abcbroadcast.example', phone: '+971 50 208 8800', teamsZoomId: 'imran.sheikh',
    workloadPct: 85, hourlyCostRate: 105, assignedHours: 170, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-07-30'),
    company: COMPANY, division: 'IT', subDivision: 'IT', region: 'UAE – Dubai',
    assignedSubDivisions: ['IT', 'AML'],
    reportsToId: '6',
  },
  {
    id: '9', name: 'Aisha Rahimi', designation: 'Junior Auditor',
    yearsOfExperience: 2, expertise: 'Branch Operations',
    email: 'aisha.rahimi@abcbroadcast.example', phone: '+971 55 209 9900',
    workloadPct: 40, hourlyCostRate: 55, assignedHours: 80, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-08-19'),
    company: COMPANY, division: 'OPS', subDivision: 'BRANCH 2', region: 'UAE – Dubai',
    assignedSubDivisions: ['BRANCH 2'],
    reportsToId: '1',
  },
  {
    id: '10', name: 'Joel Mascarenhas', designation: 'Auditor',
    yearsOfExperience: 5, expertise: 'IT, Operations',
    email: 'joel.mascarenhas@abcbroadcast.example', phone: '+971 56 210 1010',
    workloadPct: 60, hourlyCostRate: 80, assignedHours: 120, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2025-09-08'),
    company: COMPANY, division: 'OPS', subDivision: 'BRANCH 1', region: 'UAE – Dubai',
    assignedSubDivisions: ['BRANCH 1', 'IT'],
    reportsToId: '8',
  },
  {
    id: '11', name: 'Noura Al Mansoori', designation: 'Risk Officer',
    yearsOfExperience: 11, expertise: 'AML, Treasury, HR',
    email: 'noura.almansoori@abcbroadcast.example', phone: '+971 50 211 1111', teamsZoomId: 'noura.almansoori',
    workloadPct: 95, hourlyCostRate: 125, assignedHours: 190, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-01-15'),
    company: COMPANY, division: 'HR Dept', subDivision: 'HR Dept', region: 'UAE – Dubai',
    assignedSubDivisions: ['HR Dept', 'AML'],
    reportsToId: '6',
  },
  {
    id: '12', name: 'Farah Ansari', designation: 'Analyst',
    yearsOfExperience: 4, expertise: 'Operations, IT',
    email: 'farah.ansari@abcbroadcast.example', phone: '+971 55 212 1212',
    workloadPct: 35, hourlyCostRate: 70, assignedHours: 70, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-03-22'),
    company: COMPANY, division: 'HR Dept', subDivision: 'HR Dept', region: 'UAE – Dubai',
    assignedSubDivisions: ['HR Dept'],
    reportsToId: '11',
  },
  {
    id: '13', name: 'Sameer Khan', designation: 'Auditor',
    yearsOfExperience: 5, expertise: 'Finance, Treasury',
    email: 'sameer.khan@abcbroadcast.example', phone: '+971 55 213 1313', teamsZoomId: 'sameer.khan',
    workloadPct: 50, hourlyCostRate: 80, assignedHours: 100, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-05-04'),
    company: COMPANY, division: 'Finance', subDivision: 'Finance', region: 'UAE – Dubai',
    assignedSubDivisions: ['Finance'],
    reportsToId: '1',
  },
  {
    id: '14', name: 'Huda Al Marzooqi', designation: 'Junior Auditor',
    yearsOfExperience: 2, expertise: 'AML, KYC',
    email: 'huda.almarzooqi@abcbroadcast.example', phone: '+971 56 214 1414',
    workloadPct: 38, hourlyCostRate: 55, assignedHours: 76, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-06-10'),
    company: COMPANY, division: 'AML', subDivision: 'AML', region: 'UAE – Dubai',
    assignedSubDivisions: ['AML'],
    reportsToId: '1',
  },
  {
    id: '15', name: 'Ravi Shankar', designation: 'Auditor',
    yearsOfExperience: 6, expertise: 'IT General Controls, Cybersecurity',
    email: 'ravi.shankar@abcbroadcast.example', phone: '+971 50 215 1515', teamsZoomId: 'ravi.shankar',
    workloadPct: 58, hourlyCostRate: 85, assignedHours: 116, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-07-01'),
    company: COMPANY, division: 'IT', subDivision: 'IT', region: 'UAE – Dubai',
    assignedSubDivisions: ['IT'],
    reportsToId: '8',
  },
  {
    id: '16', name: 'Zainab Mirza', designation: 'Analyst',
    yearsOfExperience: 3, expertise: 'HR, Payroll Analytics',
    email: 'zainab.mirza@abcbroadcast.example', phone: '+971 55 216 1616',
    workloadPct: 32, hourlyCostRate: 65, assignedHours: 64, totalCapacityHours: 200,
    blocked: false, createdAt: new Date('2026-08-17'),
    company: COMPANY, division: 'HR Dept', subDivision: 'HR Dept', region: 'UAE – Dubai',
    assignedSubDivisions: ['HR Dept'],
    reportsToId: '11',
  },
];

export const MEMBER_INDI_ORG_SEEDS: MemberSeed[] =
  INTERNAL_AUDIT_CLIENT_KEY_VALUE === 'xyz-broadcast' ? XYZ_BROADCAST_MEMBER_SEEDS
  : INTERNAL_AUDIT_CLIENT_KEY_VALUE === 'lulu-exchange' ? LULU_EXCHANGE_MEMBER_SEEDS
  : DAR_EXCHANGE_MEMBER_SEEDS;
