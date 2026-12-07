import type { StringKey } from '../i18n';
import type { VaccineId, VaccineStatus } from '../types';
import { pregnancyPossible } from './healthQuestions';

// "Recommended for you" (Hailey review, Dec 4, 2026). The settings table follows CDC's adult
// immunization schedule as of Dec 4, 2026, as quoted in the review. It is data so that it can
// be updated without changing the code. Re-check it against CDC's schedule before each season.
//
// General rules, from the review:
// - The registry record comes first: a vaccine on record as complete is not recommended, and
//   one the registry says is due now is.
// - Adults 18 and older: the table below.
// - Under 18: no age rules of our own. The registry's "due now" status where there is one;
//   everything else under "Other vaccines" with "The pharmacist will confirm what [name] needs."

export type Group = 'recommended' | 'other' | 'hidden';

export interface Placement {
  group: Group;
  /** The one line shown under the vaccine's name. */
  line: StringKey;
}

interface AgeBand {
  from?: number;
  to?: number;
}

interface AdultRule {
  /** Ages at which it is recommended, unless the record says it is done. */
  recommend?: AgeBand;
  reason?: StringKey;
  /** Ages at which it is hidden. */
  hide?: AgeBand[];
  /** Line shown under "Other vaccines" at any other age. */
  otherLine?: StringKey;
  /** A dose on record means it is done (one-time or series vaccines). */
  doneIfHad?: boolean;
  /** Done when given since the start of this flu season. */
  seasonal?: boolean;
  /** Done when given in the last 10 years. */
  tenYears?: boolean;
}

const OTHER: StringKey = 'vaccines.line.pharmacistConfirms';

export const ADULT_RULES: Partial<Record<VaccineId, AdultRule>> = {
  flu: { recommend: { from: 18 }, reason: 'vaccines.line.flu', seasonal: true },
  covid: { recommend: { from: 65 }, reason: 'vaccines.line.covid', otherLine: 'vaccines.line.covidOther' },
  rsv: {
    recommend: { from: 75 },
    reason: 'vaccines.line.rsv',
    hide: [{ to: 49 }],
    otherLine: 'vaccines.line.rsvOther',
    doneIfHad: true,
  },
  shingles: {
    recommend: { from: 50 },
    reason: 'vaccines.line.shingles',
    otherLine: 'vaccines.line.shinglesOther',
    doneIfHad: true,
  },
  pneumococcal: {
    recommend: { from: 50 },
    reason: 'vaccines.line.pneumococcal',
    otherLine: 'vaccines.line.pneumococcalOther',
    doneIfHad: true,
  },
  tdap: { recommend: { from: 18 }, reason: 'vaccines.line.tdap', tenYears: true },
  hepb: {
    recommend: { from: 18, to: 59 },
    reason: 'vaccines.line.hepb',
    otherLine: 'vaccines.line.hepbOther',
    doneIfHad: true,
  },
  hpv: {
    recommend: { from: 18, to: 26 },
    reason: 'vaccines.line.hpv',
    hide: [{ from: 46 }],
    otherLine: 'vaccines.line.hpvOther',
    doneIfHad: true,
  },
};

function inBand(age: number, band: AgeBand): boolean {
  return (band.from === undefined || age >= band.from) && (band.to === undefined || age <= band.to);
}

/** First day of the flu season the clinic falls in: August 1. */
function seasonStart(clinicDate: string): string {
  const [year = 0, month = 1] = clinicDate.split('-').map(Number);
  return `${month >= 8 ? year : year - 1}-08-01`;
}

function yearsBefore(clinicDate: string, years: number): string {
  const [year = 0, ...rest] = clinicDate.split('-');
  return [String(Number(year) - years), ...rest].join('-');
}

interface Who {
  age: number | null;
  sex: string | null;
  status: VaccineStatus;
  /** The clinic date, YYYY-MM-DD. */
  clinicDate: string;
}

/** Where a vaccine goes in the list for this patient, and the line under its name. */
export function placeVaccine(vaccineId: VaccineId, { age, sex, status, clinicDate }: Who): Placement {
  // RSV during pregnancy: adults who could be pregnant, never recommended by age.
  if (vaccineId === 'rsvPregnancy') {
    const shown = age !== null && age >= 18 && pregnancyPossible(age, sex);
    return { group: shown ? 'other' : 'hidden', line: 'vaccines.line.rsvPregnancy' };
  }

  const due = status.status === 'due';
  // Until the age is known no rule can apply.
  if (age === null) return { group: due ? 'recommended' : 'other', line: due ? 'vaccines.line.due' : OTHER };

  const rule = ADULT_RULES[vaccineId];
  if (age < 18) {
    if (rule?.hide?.some((band) => inBand(age, band)) && vaccineId !== 'hpv') return { group: 'hidden', line: OTHER };
    return due ? { group: 'recommended', line: 'vaccines.line.due' } : { group: 'other', line: 'vaccines.line.child' };
  }

  if (!rule) return due ? { group: 'recommended', line: 'vaccines.line.due' } : { group: 'other', line: OTHER };
  if (rule.hide?.some((band) => inBand(age, band))) return { group: 'hidden', line: OTHER };

  const last = status.lastDate;
  const done =
    (rule.doneIfHad && status.status === 'had') ||
    (rule.seasonal && last !== null && last >= seasonStart(clinicDate)) ||
    (rule.tenYears && last !== null && last > yearsBefore(clinicDate, 10));
  if (done) return { group: 'other', line: OTHER };
  const reason = vaccineId === 'flu' && age >= 65 ? 'vaccines.line.flu65' : (rule.reason ?? 'vaccines.line.due');
  if (due || (rule.recommend && inBand(age, rule.recommend))) return { group: 'recommended', line: reason };
  return { group: 'other', line: rule.otherLine ?? OTHER };
}
