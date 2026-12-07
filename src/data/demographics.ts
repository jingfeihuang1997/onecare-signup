import type { StringKey } from '../i18n';

// Sex, race and ethnicity choices (Hailey review, Dec 4, 2026). Race and ethnicity use the
// standard lists that immunization registries, MCIR included, accept in their HL7 messages
// (race in PID-10, ethnicity in PID-22; "Prefer not to say" is sent as refusal code PHC1175).
// The sex list is the builder's choice. See docs/TO-BE-VERIFIED.md.

export const SEX_OPTIONS: readonly { id: string; label: StringKey }[] = [
  { id: 'female', label: 'sex.female' },
  { id: 'male', label: 'sex.male' },
  { id: 'another', label: 'sex.another' },
  { id: 'prefer-not', label: 'sex.preferNot' },
];

/** Race: "Select all that apply". "Prefer not to say" clears the others, and the others clear it. */
export const RACE_OPTIONS: readonly { id: string; label: StringKey }[] = [
  { id: 'aian', label: 'race.aian' },
  { id: 'asian', label: 'race.asian' },
  { id: 'black', label: 'race.black' },
  { id: 'nhpi', label: 'race.nhpi' },
  { id: 'white', label: 'race.white' },
  { id: 'other', label: 'race.other' },
  { id: 'prefer-not', label: 'race.preferNot' },
];

export const ETHNICITY_OPTIONS: readonly { id: string; label: StringKey }[] = [
  { id: 'hispanic', label: 'ethnicity.hispanic' },
  { id: 'not-hispanic', label: 'ethnicity.notHispanic' },
  { id: 'prefer-not', label: 'ethnicity.preferNot' },
];

/** Two-letter codes for the state list of a typed address: the 50 states, DC and territories. */
export const US_STATES: readonly string[] = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY', 'AS', 'GU', 'MP', 'PR', 'VI',
];
