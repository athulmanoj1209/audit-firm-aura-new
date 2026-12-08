/**
 * Static scope for the client Recommendations page (/client/recommendations).
 *
 * Until the client's company / division / sub-division comes from the logged-in
 * user, the page is scoped by the values below. Every company, division and
 * sub-division from company-org-data.ts is listed; to change the scope,
 * comment out the active line and uncomment the one you want (one of each).
 *
 * The client page has no filter panel; it shows only the recommendations that
 * match this company + division + sub-division.
 */
export interface ClientRecommendationsScope {
  company: string;
  division: string;
  subDivision: string;
}

/* ── Company ──────────────────────────────────────────────────────── */
const COMPANY =
  'Al Noor Jewellery Group';
  // 'Zumurrud Diamonds LLC';
  // 'Falcon Gulf Jewellery Trading';
  // 'Marwa Gold & Gems';
  // 'Kanz Al Emarat Jewellery';
  // 'Desert Rose Retail Group';
  // 'Gulf Horizon Logistics';
  // 'Al Waha Construction & Contracting';

/* ── Division (must belong to the company above) ──────────────────── */
const DIVISION =
  // Al Noor Jewellery Group
  // 'Deira Gold Souk Flagship';
  'Sharjah Showroom';
  // Zumurrud Diamonds LLC
  // 'Dubai Design District Studio';
  // Falcon Gulf Jewellery Trading
  // 'Abu Dhabi Corniche Showroom';
  // 'Al Ain Branch';
  // Marwa Gold & Gems
  // 'Ajman Central Souk';
  // Kanz Al Emarat Jewellery
  // 'Ras Al Khaimah Showroom';
  // Desert Rose Retail Group
  // 'Dubai Mall Flagship';
  // Gulf Horizon Logistics
  // 'Jebel Ali Free Zone HQ';
  // Al Waha Construction & Contracting
  // 'Dubai Investment Park Office';

/* ── Sub-Division (must belong to the division above) ─────────────── */
const SUB_DIVISION =
  // Al Noor Jewellery Group → Deira Gold Souk Flagship
  // 'Retail Operations';
  // 'Gold & Diamond Sourcing';
  // 'Hallmarking & Certification';
  // 'Inventory & Warehousing';
  // 'Finance & Accounting';
  // Al Noor Jewellery Group → Sharjah Showroom
  'Retail Operations';
  // 'Loss Prevention & Security';
  // Zumurrud Diamonds LLC → Dubai Design District Studio
  // 'Design & Merchandising';
  // 'Gold & Diamond Sourcing';
  // 'E-Commerce';
  // 'Finance & Accounting';
  // Falcon Gulf Jewellery Trading → Abu Dhabi Corniche Showroom
  // 'Retail Operations';
  // 'Showroom Operations';
  // 'Inventory & Warehousing';
  // Falcon Gulf Jewellery Trading → Al Ain Branch
  // 'Retail Operations';
  // 'Finance & Accounting';
  // Marwa Gold & Gems → Ajman Central Souk
  // 'Retail Operations';
  // 'Hallmarking & Certification';
  // 'Human Resources';
  // Kanz Al Emarat Jewellery → Ras Al Khaimah Showroom
  // 'Retail Operations';
  // 'Gold & Diamond Sourcing';
  // 'Finance & Accounting';
  // 'Inventory & Warehousing';
  // Desert Rose Retail Group → Dubai Mall Flagship
  // 'Sales & Marketing';
  // 'Inventory & Warehousing';
  // 'Customer Service';
  // 'Finance & Accounting';
  // Gulf Horizon Logistics → Jebel Ali Free Zone HQ
  // 'Operations';
  // 'Procurement & Supply Chain';
  // 'Information Technology';
  // 'Human Resources';
  // Al Waha Construction & Contracting → Dubai Investment Park Office
  // 'Operations';
  // 'Legal & Governance';
  // 'Finance & Accounting';
  // 'Quality Assurance';

export const CLIENT_RECOMMENDATIONS_SCOPE: ClientRecommendationsScope = {
  company: COMPANY,
  division: DIVISION,
  subDivision: SUB_DIVISION,
};
