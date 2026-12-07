import type { StringKey } from '../i18n';
import type { VaccineId } from '../types';

// Health questions (Hailey review, Dec 4, 2026). Plain wording, checked line by line against
// Immunize.org's Screening Checklists for Contraindications to Vaccines: P4065 for adults
// (14 questions) and P4060 for children and teens (16 questions, worded to the parent), both
// of Jun 24, 2026. Each question lists the vaccines it applies to; questions with no list
// apply always. The wording is in the dictionaries under health.adult.* and health.child.*.

export const SCREENING_SOURCES = {
  adult: 'https://www.immunize.org/wp-content/uploads/catg.d/p4065.pdf',
  child: 'https://www.immunize.org/wp-content/uploads/catg.d/p4060.pdf',
} as const;

export type FollowUp = 'allergy' | 'reaction';

export interface HealthQuestion {
  id: string;
  text: StringKey;
  /** Vaccines the question applies to. Undefined: always asked. */
  vaccines?: readonly VaccineId[];
  /** Asked only when a pregnancy is possible (see `pregnancyPossible`). */
  pregnancy?: boolean;
  /** Never asked from this form: the vaccine it is for (nasal flu) is not offered. */
  notOffered?: boolean;
  /** A "Yes" opens a box for more detail. */
  followUp?: FollowUp;
}

const LIVE = ['mmr', 'varicella'] as const satisfies readonly VaccineId[];
const PREGNANCY = ['hpv', 'polio', 'mmr', 'varicella'] as const satisfies readonly VaccineId[];

export const ADULT_QUESTIONS: readonly HealthQuestion[] = [
  { id: 'a1', text: 'health.adult.q1' },
  { id: 'a2', text: 'health.adult.q2', followUp: 'allergy' },
  { id: 'a3', text: 'health.adult.q3', followUp: 'reaction' },
  { id: 'a4', text: 'health.adult.q4', vaccines: LIVE },
  { id: 'a5', text: 'health.adult.q5', vaccines: LIVE },
  { id: 'a6', text: 'health.adult.q6', vaccines: LIVE },
  { id: 'a7', text: 'health.adult.q7', vaccines: LIVE },
  { id: 'a8', text: 'health.adult.q8', vaccines: ['flu', 'tdap'] },
  { id: 'a9', text: 'health.adult.q9', vaccines: ['covid'] },
  { id: 'a10', text: 'health.adult.q10', vaccines: LIVE },
  { id: 'a11', text: 'health.adult.q11', vaccines: PREGNANCY, pregnancy: true },
  { id: 'a12', text: 'health.adult.q12', vaccines: ['covid', ...LIVE] },
  { id: 'a13', text: 'health.adult.q13' },
  { id: 'a14', text: 'health.adult.q14', vaccines: LIVE },
];

export const CHILD_QUESTIONS: readonly HealthQuestion[] = [
  { id: 'c1', text: 'health.child.q1' },
  { id: 'c2', text: 'health.child.q2', followUp: 'allergy' },
  { id: 'c3', text: 'health.child.q3', followUp: 'reaction' },
  { id: 'c4', text: 'health.child.q4', vaccines: LIVE },
  // Nasal flu, ages 2 to 4: the nasal flu vaccine is not on the clinic's list.
  { id: 'c5', text: 'health.child.q5', notOffered: true },
  { id: 'c6', text: 'health.child.q6', vaccines: ['rotavirus'] },
  { id: 'c7', text: 'health.child.q7', vaccines: ['dtap', 'tdap', 'flu'] },
  { id: 'c8', text: 'health.child.q8', vaccines: ['covid'] },
  { id: 'c9', text: 'health.child.q9', vaccines: [...LIVE, 'rotavirus'] },
  { id: 'c10', text: 'health.child.q10', vaccines: [...LIVE, 'rotavirus'] },
  { id: 'c11', text: 'health.child.q11', vaccines: LIVE },
  { id: 'c12', text: 'health.child.q12', vaccines: LIVE },
  { id: 'c13', text: 'health.child.q13', vaccines: PREGNANCY, pregnancy: true },
  { id: 'c14', text: 'health.child.q14', vaccines: LIVE },
  { id: 'c15', text: 'health.child.q15' },
  { id: 'c16', text: 'health.child.q16' },
];

/**
 * DRAFT ages for the pregnancy question. The review asks that it not show for a 76-year-old
 * or a young boy, and leaves the teen age to the pharmacist. See docs/TO-BE-VERIFIED.md.
 */
export const PREGNANCY_AGES = { min: 11, max: 55 } as const;

/** True when the pregnancy question could apply: the right age and sex not "Male". */
export function pregnancyPossible(age: number | null, sex: string | null): boolean {
  if (sex === 'male') return false;
  if (age === null) return true;
  return age >= PREGNANCY_AGES.min && age <= PREGNANCY_AGES.max;
}

interface Who {
  age: number | null;
  sex: string | null;
  /** The vaccines picked. */
  vaccines: readonly VaccineId[];
  /** "I'm not sure what I need", or nothing picked yet: every question is asked. */
  showAll: boolean;
}

/** The questions to ask this patient: the child list under 18, then only those that apply. */
export function questionsFor({ age, sex, vaccines, showAll }: Who): HealthQuestion[] {
  const list = age !== null && age < 18 ? CHILD_QUESTIONS : ADULT_QUESTIONS;
  return list.filter((question) => {
    if (question.pregnancy && !pregnancyPossible(age, sex)) return false;
    if (showAll) return true;
    if (question.notOffered) return false;
    if (!question.vaccines) return true;
    return question.vaccines.some((vaccine) => vaccines.includes(vaccine));
  });
}
