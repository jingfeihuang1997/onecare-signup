import type { VaccineId } from '../types';

// Links that go with each vaccine: the source of its "Why it matters" numbers, its Vaccine
// Information Statements (VIS), and the Immunize.org handouts. Every link and edition date
// is from the Hailey review of Dec 4, 2026, where each was opened and checked. Links point at
// the always-current CDC and Immunize.org files, so a new edition needs no code change; the
// edition date is what the sign-up records. Check CDC's "What's New" page before each season.

export interface VisLink {
  /** Which statement, when a vaccine has more than one (pneumococcal). */
  title?: 'pcv' | 'ppsv';
  /** Edition date, YYYY-MM-DD. */
  edition: string;
  en: string;
  es?: string;
  zh?: string;
}

const CDC_VIS = 'https://www.cdc.gov/vaccines/hcp/current-vis/';
const VIS_FILES = 'https://www.immunize.org/wp-content/uploads/vis/';

function vis(cdcPage: string, file: string, edition: string, title?: VisLink['title']): VisLink {
  return {
    title,
    edition,
    en: `${CDC_VIS}${cdcPage}.html`,
    es: `${VIS_FILES}spanish_${file}.pdf`,
    zh: `${VIS_FILES}chinese_simplified_${file}.pdf`,
  };
}

/** For DTaP, Hib and rotavirus the review gives CDC's list page and the edition only. */
function cdcListOnly(edition: string): VisLink {
  return { edition, en: CDC_VIS };
}

export const VIS: Record<VaccineId, VisLink[]> = {
  flu: [vis('influenza-inactivated', 'flu_inactive', '2025-01-31')],
  covid: [vis('covid-19', 'covid-19', '2025-01-31')],
  rsv: [vis('rsv', 'rsv', '2025-01-31')],
  rsvPregnancy: [vis('rsv', 'rsv', '2025-01-31')],
  tdap: [vis('tdap', 'tdap', '2025-01-31')],
  shingles: [vis('shingles', 'zoster_recombinant', '2022-02-04')],
  pneumococcal: [
    vis('pneumococcal-conjugate', 'pcv', '2025-05-29', 'pcv'),
    vis('pneumococcal-polysaccharide', 'ppsv', '2025-05-29', 'ppsv'),
  ],
  hepb: [vis('hepatitis-b', 'hepatitis_b', '2025-01-31')],
  hepa: [vis('hepatitis-a', 'hepatitis_a', '2025-01-31')],
  mmr: [vis('mmr', 'mmr', '2025-01-31')],
  varicella: [vis('varicella', 'varicella', '2025-01-31')],
  polio: [vis('polio', 'polio_ipv', '2025-01-31')],
  menacwy: [vis('meningococcal-acwy', 'meningococcal', '2025-01-31')],
  dtap: [cdcListOnly('2021-08-06')],
  hib: [cdcListOnly('2021-08-06')],
  rotavirus: [cdcListOnly('2021-10-15')],
  hpv: [vis('hpv', 'hpv', '2021-08-06')],
};

/** Where the numbers in "Why it matters" come from. */
export const WHY_SOURCE: Record<VaccineId, string> = {
  flu: 'https://www.cdc.gov/vaccines/adults/vpd.html',
  covid: 'https://www.cdc.gov/mmwr/volumes/75/wr/mm7506a2.htm',
  rsv: 'https://www.cdc.gov/mmwr/volumes/72/wr/mm7240a1.htm',
  rsvPregnancy: 'https://www.cdc.gov/mmwr/volumes/72/wr/mm7240a1.htm',
  shingles: 'https://www.cdc.gov/shingles/data-research/index.html',
  pneumococcal: 'https://www.cdc.gov/vaccines-adults/diseases/',
  tdap: 'https://www.cdc.gov/vaccines-adults/diseases/',
  hepa: 'https://www.cdc.gov/hepatitis-surveillance-2023/about/',
  hepb: 'https://www.cdc.gov/hepatitis/php/data-research/2024-viral-hepatitis-surveillance-summaries.html',
  hpv: 'https://www.cdc.gov/vaccines-adults/diseases/',
  mmr: 'https://www.cdc.gov/measles/cases-outbreaks.html',
  varicella: 'https://cdc.gov/chickenpox/vaccination-impact/index.html',
  menacwy: 'https://www.cdc.gov/vaccines-adults/diseases/',
  polio: 'https://www.vaccineinformation.org/wp-content/uploads/resources/p4037.pdf',
  dtap: 'https://www.nyc.gov/site/doh/health/health-topics/vaccines-preventable-childhood-diseases.page',
  hib: 'https://www.vaccineinformation.org/wp-content/uploads/resources/p4037.pdf',
  rotavirus: 'https://stacks.cdc.gov/view/cdc/142923/cdc_142923_DS1.pdf',
};

/** Immunize.org handouts, linked as they are and never rewritten. */
export const HANDOUTS = {
  /** Adult Immunization: Importance of Staying Up to Date (P4033): top of Vaccines, 18 and older. */
  adults: 'https://www.immunize.org/wp-content/uploads/catg.d/p4033.pdf',
  /** Should You Be Vaccinated Against Hepatitis A? (P2190). */
  hepa: 'https://www.immunize.org/wp-content/uploads/catg.d/p2190.pdf',
  /** Should You Be Vaccinated Against Hepatitis B? (P2191). */
  hepb: 'https://www.immunize.org/wp-content/uploads/catg.d/p2191.pdf',
  /** After the Shots (P4015): confirmation page, patients under 18. */
  afterShots: 'https://www.immunize.org/wp-content/uploads/catg.d/p4015.pdf',
} as const;

/** The One Care's documents, linked from the consent and the footer. */
export const ONE_CARE = {
  terms: 'https://theonecare.ai/termsofuse',
  trustCenter: 'https://theonecare.ai/trust-center',
  /** Terms of Use issued and revised Aug 8, 2026. Stored with each signature. */
  termsVersion: 'terms-2026-08-08',
} as const;
