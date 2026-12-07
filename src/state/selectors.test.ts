import { getVaccine } from '../data/vaccines';
import { emptyState, referenceState, stateBornOn, testConfig } from '../test/fixtures';
import {
  canSubmit,
  defaultProductChoice,
  fieldRules,
  emailOwner,
  hasHelper,
  isSectionComplete,
  addressRequired,
  clinicClosed,
  healthQuestions,
  healthUnanswered,
  isSectionValid,
  missingSections,
  needsPartD,
  nextSection,
  orderedProducts,
  patientAge,
  reminderPhone,
  remindersValid,
  sectionList,
  showsProductChoice,
  signerOptions,
  stillOpen,
  vaccineList,
} from './selectors';

// The seed clinic is on Dec 1, 2026. Age is counted on that day (SPEC 10.2).
const NOW = new Date(2026, 10, 14);

describe('age rules', () => {
  it('counts age on the clinic date', () => {
    expect(patientAge(stateBornOn({ month: '04', day: '12', year: '1954' }))).toBe(72);
    expect(patientAge(stateBornOn({ month: '12', day: '01', year: '2008' }))).toBe(18);
    expect(patientAge(stateBornOn({ month: '12', day: '02', year: '2008' }))).toBe(17);
  });

  it('is unknown without a real date of birth, or for a date after the clinic', () => {
    expect(patientAge(emptyState())).toBeNull();
    expect(patientAge(stateBornOn({ month: '02', day: '30', year: '1990' }))).toBeNull();
    expect(patientAge(stateBornOn({ month: '01', day: '01', year: '2030' }))).toBeNull();
    expect(fieldRules(emptyState())).toEqual({ age: null, requiresHelper: false, showMedicare: false, vfcAge: false });
  });

  it('at 17 the patient needs a helper', () => {
    const state = stateBornOn({ month: '12', day: '02', year: '2008' }, 'self');
    expect(fieldRules(state)).toEqual({ age: 17, requiresHelper: true, showMedicare: false, vfcAge: true });
    // "Myself" was chosen, but an under-18 patient cannot sign up alone.
    expect(hasHelper(state)).toBe(true);
    expect(sectionList(state)).toContain('helper');
  });

  it('at 18 the patient can sign up alone', () => {
    const state = stateBornOn({ month: '12', day: '01', year: '2008' }, 'self');
    expect(fieldRules(state)).toEqual({ age: 18, requiresHelper: false, showMedicare: false, vfcAge: true });
    expect(hasHelper(state)).toBe(false);
  });

  it('Medicare is offered from 65, not at 64', () => {
    expect(fieldRules(stateBornOn({ month: '12', day: '02', year: '1961' })).showMedicare).toBe(false);
    expect(fieldRules(stateBornOn({ month: '12', day: '01', year: '1961' })).showMedicare).toBe(true);
  });

  it('the confirmation email belongs to whoever fills in the form, until they say otherwise', () => {
    const self = stateBornOn({ month: '09', day: '23', year: '1988' }, 'self');
    expect(emailOwner(self)).toBe('patient');
    const other = stateBornOn({ month: '09', day: '23', year: '1988' }, 'other');
    expect(emailOwner(other)).toBe('helper');
    other.draft.patient.emailOwner = 'other';
    expect(emailOwner(other)).toBe('other');
  });

  it('sign-up closes the day after the clinic', () => {
    const { clinic } = referenceState();
    expect(clinicClosed(clinic, new Date(2026, 11, 1, 18))).toBe(false);
    expect(clinicClosed(clinic, new Date(2026, 11, 2, 8))).toBe(true);
    expect(clinicClosed(null, new Date(2030, 0, 1))).toBe(false);
  });
});

describe('reminders', () => {
  it('email is chosen to begin with; a text goes to the phone given earlier', () => {
    const state = referenceState();
    expect(state.draft.extras.reminder).toBe('email');
    expect(remindersValid(state)).toBe(true);

    state.draft.extras.reminder = 'both';
    // The helper's mobile number stands in until the patient's phone is given.
    expect(reminderPhone(state)).toBe('(313) 555-0142');
    state.draft.extras.phone = '(313) 555-0199';
    expect(reminderPhone(state)).toBe('(313) 555-0199');
    expect(remindersValid(state)).toBe(true);
  });

  it('a text reminder with no phone number anywhere is not valid', () => {
    const state = stateBornOn({ month: '09', day: '23', year: '1988' }, 'self');
    state.draft.extras.reminder = 'text';
    expect(reminderPhone(state)).toBe('');
    expect(remindersValid(state)).toBe(false);
  });
});

describe('sections', () => {
  it('"Myself" has five sections, with no "Your details"', () => {
    const state = stateBornOn({ month: '09', day: '23', year: '1988' }, 'self');
    expect(sectionList(state)).toEqual(['patient', 'vaccines', 'insurance', 'extras', 'sign']);
    expect(nextSection(state, 'patient')).toBe('vaccines');
  });

  it('"Someone else" has six, with "Your details" right after Patient', () => {
    const state = referenceState();
    expect(sectionList(state)).toEqual(['patient', 'helper', 'vaccines', 'insurance', 'extras', 'sign']);
    expect(nextSection(state, 'patient')).toBe('helper');
    expect(nextSection(state, 'sign')).toBeNull();
  });

  it('the reference scenario is complete up to Sign and can be submitted', () => {
    const state = referenceState();
    for (const section of ['patient', 'helper', 'vaccines', 'insurance', 'extras'] as const) {
      expect(isSectionComplete(state, section, testConfig, NOW)).toBe(true);
    }
    expect(isSectionComplete(state, 'sign', testConfig, NOW)).toBe(false);
    expect(missingSections(state, testConfig, NOW)).toEqual([]);
    expect(canSubmit(state, testConfig, NOW)).toBe(true);
  });

  it('a valid section is not complete until the person has moved on from it', () => {
    const state = referenceState();
    state.draft.confirmed = ['patient'];
    expect(isSectionValid(state, 'vaccines', testConfig, NOW)).toBe(true);
    expect(isSectionComplete(state, 'vaccines', testConfig, NOW)).toBe(false);
  });

  it('Patient needs both names, a real past date of birth, an email and a finished lookup', () => {
    const state = referenceState();
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(true);

    state.draft.lookup = { ...state.draft.lookup, confirmed: false };
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(false);

    state.draft.lookup = { status: 'notFound', record: null, confirmed: false };
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(true);

    state.draft.patient.dob = { month: '11', day: '15', year: '2026' };
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(false);

    state.draft.patient.dob = { month: '04', day: '12', year: '1954' };
    state.draft.patient.lastName = '  ';
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(false);

    state.draft.patient.lastName = 'Lopez';
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(true);
    state.draft.patient.email = 'ana.lopez@';
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(false);

    state.draft.patient.email = 'ana.lopez@example.com';
    state.draft.patient.sex = null;
    expect(isSectionValid(state, 'patient', testConfig, NOW)).toBe(false);
  });

  it('"Your details" accepts a typed relationship for "Other"', () => {
    const state = referenceState();
    state.draft.helper = { ...state.draft.helper, relationship: 'other', relationshipOther: '' };
    expect(isSectionValid(state, 'helper', testConfig, NOW)).toBe(false);
    state.draft.helper.relationshipOther = 'Neighbor';
    expect(isSectionValid(state, 'helper', testConfig, NOW)).toBe(true);
    state.draft.helper.phone = '313555';
    expect(isSectionValid(state, 'helper', testConfig, NOW)).toBe(false);
  });

  it('Vaccines needs a vaccine, "not sure", or "Ask the pharmacist at my visit"', () => {
    const state = referenceState();
    state.draft.vaccines = { selections: [], notSure: false, decisions: { flu: 'notToday' }, talkAbout: {} };
    expect(isSectionValid(state, 'vaccines', testConfig, NOW)).toBe(false);
    expect(missingSections(state, testConfig, NOW)).toEqual(['vaccines']);
    expect(canSubmit(state, testConfig, NOW)).toBe(false);
    state.draft.vaccines.decisions = { flu: 'askAtVisit' };
    expect(isSectionValid(state, 'vaccines', testConfig, NOW)).toBe(true);
    state.draft.vaccines = { selections: [], notSure: true, decisions: {}, talkAbout: {} };
    expect(isSectionValid(state, 'vaccines', testConfig, NOW)).toBe(true);
  });

  it('Insurance: No, not sure, photos with SSN, or the details typed in (billing rules, Dec 2026)', () => {
    const state = referenceState();
    const blank = emptyState().draft.insurance;

    state.draft.insurance = { ...blank };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance = { ...blank, has: 'no' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);
    state.draft.insurance = { ...blank, has: 'notSure' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);

    // Photos: both sides and, as on the typed path, the last 4 of the SSN.
    state.draft.insurance = { ...blank, has: 'yes', frontImage: 'data:front', backImage: 'data:back' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.ssnLast4 = '6789';
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);

    // Medicare: a real MBI (CMS format), the SSN digits, and the drug plan question for RSV.
    state.draft.insurance = { ...blank, has: 'yes', entry: 'manual', kind: 'medicare', ssnLast4: '6789', medicareNumber: '1EG4-TE5-MKS2' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.medicareNumber = '1EG4-TE5-MK72';
    expect(needsPartD(state)).toBe(true);
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.partD = { ...blank.partD, has: 'yes', memberId: 'D1', bin: '12345' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.partD.bin = '123456';
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);

    // Other insurance: RxBIN only when the card shows it, RxPCN and group optional.
    state.draft.insurance = {
      ...blank,
      has: 'yes',
      entry: 'manual',
      kind: 'other',
      ssnLast4: '6789',
      card: { ...blank.card, company: 'A', planName: 'B', memberId: '3' },
    };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.card.bin = '610014';
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);
    state.draft.insurance.card.bin = '';
    state.draft.insurance.rxNotShown = true;
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);
  });

  it('Insurance: a child without insurance continues only once the parent chooses to pay', () => {
    const state = referenceState();
    state.draft.patient.dob = { month: '06', day: '01', year: '2015' };
    state.draft.insurance = { ...emptyState().draft.insurance, has: 'no' };
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    state.draft.insurance.vfcContinue = true;
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);
  });

  it('Insurance is not required when the config flag is off', () => {
    const state = referenceState();
    state.draft.insurance = { ...emptyState().draft.insurance };
    expect(isSectionValid(state, 'insurance', { ...testConfig, insuranceRequired: false }, NOW)).toBe(true);
  });

  it('the home address is required when insurance is billed, and then belongs to Insurance', () => {
    const state = referenceState();
    expect(addressRequired(state)).toBe(true);
    state.draft.extras.address = null;
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(false);
    expect(isSectionValid(state, 'extras', testConfig, NOW)).toBe(true);
    expect(missingSections(state, testConfig, NOW)).toEqual(['insurance']);
    state.draft.insurance.has = 'no';
    expect(isSectionValid(state, 'insurance', testConfig, NOW)).toBe(true);
  });

  it('Sign: the typed name must match the signer on file, and both boxes ticked', () => {
    const state = referenceState();
    expect(isSectionValid(state, 'sign', testConfig, NOW)).toBe(true);
    state.draft.sign.signerName = '  maria   lopez ';
    expect(isSectionValid(state, 'sign', testConfig, NOW)).toBe(true);
    state.draft.sign.signerName = 'Totally Different';
    expect(isSectionValid(state, 'sign', testConfig, NOW)).toBe(false);
    state.draft.sign.signerName = 'Maria Lopez';
    state.draft.sign.onecareConsent = false;
    expect(isSectionValid(state, 'sign', testConfig, NOW)).toBe(false);
  });

  it('who may sign: a parent or guardian for a child; for an adult, the adult or their legal representative', () => {
    const state = referenceState();
    // Ana is Maria's daughter: Maria signs.
    expect(signerOptions(state)).toEqual(['patient']);
    state.draft.helper.relationship = 'guardian';
    expect(signerOptions(state)).toEqual(['helper', 'patient']);
    state.draft.patient.dob = { month: '06', day: '01', year: '2015' };
    expect(signerOptions(state)).toEqual(['helper']);
    // A neighbor cannot sign up a child.
    state.draft.helper.relationship = 'other';
    state.draft.helper.relationshipOther = 'Neighbor';
    expect(isSectionValid(state, 'helper', testConfig, NOW)).toBe(false);
    state.draft.helper.relationship = 'parent';
    expect(isSectionValid(state, 'helper', testConfig, NOW)).toBe(true);
  });
});

describe('vaccine list', () => {
  it('puts what the patient is due for first: "Recommended for you", then the rest', () => {
    const list = vaccineList(referenceState());
    // Maria is 72: flu and COVID-19 are due on her record; she has had RSV, shingles,
    // pneumococcal and Tdap. HPV is hidden at her age.
    expect(list.recommended.map((row) => row.vaccine.id)).toEqual(['flu', 'covid']);
    expect(list.recommended.map((row) => row.line)).toEqual(['vaccines.line.flu65', 'vaccines.line.covid']);
    expect(list.other.map((row) => row.vaccine.id)).toEqual([
      'rsv', 'tdap', 'shingles', 'pneumococcal',
      'hepb', 'hepa', 'mmr', 'varicella', 'polio', 'menacwy', 'dtap', 'hib', 'rotavirus',
    ]);
  });

  it('follows the adult schedule by age', () => {
    const at = (year: string) => vaccineList(stateBornOn({ month: '01', day: '01', year }, 'self'));
    // 40: flu, Tdap and hepatitis B recommended; RSV hidden under 50; HPV under "Other".
    const forty = at('1986');
    expect(forty.recommended.map((row) => row.vaccine.id)).toEqual(['flu', 'tdap', 'hepb']);
    expect(forty.other.map((row) => row.vaccine.id)).not.toContain('rsv');
    expect(forty.other.find((row) => row.vaccine.id === 'hpv')?.line).toBe('vaccines.line.hpvOther');
    // 80: RSV once at 75 and older, shingles and pneumococcal at 50 and older.
    expect(at('1946').recommended.map((row) => row.vaccine.id)).toEqual([
      'flu', 'covid', 'rsv', 'tdap', 'shingles', 'pneumococcal',
    ]);
  });

  it('under 18: no age rules of its own, and no adult RSV', () => {
    const child = vaccineList(stateBornOn({ month: '06', day: '01', year: '2019' }, 'other'));
    expect(child.recommended).toEqual([]);
    expect(child.other.map((row) => row.vaccine.id)).not.toContain('rsv');
    expect(child.other.every((row) => row.line === 'vaccines.line.child')).toBe(true);
  });

  it('offers RSV during pregnancy only to adults who could be pregnant', () => {
    const woman = stateBornOn({ month: '01', day: '01', year: '1996' }, 'self');
    woman.draft.patient.sex = 'female';
    expect(vaccineList(woman).other.map((row) => row.vaccine.id)).toContain('rsvPregnancy');
    woman.draft.patient.sex = 'male';
    expect(vaccineList(woman).other.map((row) => row.vaccine.id)).not.toContain('rsvPregnancy');
  });

  it('carries the selection of each row', () => {
    const list = vaccineList(referenceState());
    expect(list.recommended.find((row) => row.vaccine.id === 'flu')?.selection?.product).toEqual({
      kind: 'product',
      productId: 'fluzone-hd',
    });
    expect(list.other.find((row) => row.vaccine.id === 'tdap')?.selection).toBeNull();
  });

  it('shows only what the clinic offers', () => {
    const state = emptyState();
    state.clinic = state.clinic && { ...state.clinic, offeredVaccines: ['covid', 'flu', 'hpv'] };
    const list = vaccineList(state);
    expect([...list.recommended, ...list.other].map((row) => row.vaccine.id).sort()).toEqual(['covid', 'flu', 'hpv']);
    expect(vaccineList({ ...state, clinic: null })).toEqual({ recommended: [], other: [] });
  });

  it('preselects the product the patient had before, lists it first, and keeps to the label ages', () => {
    const state = referenceState();
    const covid = getVaccine('covid');
    const hadComirnaty = { vaccineId: 'covid' as const, status: 'due' as const, lastDate: '2025-10-14', lastProductId: 'comirnaty' };
    expect(defaultProductChoice(covid, hadComirnaty, state.clinic)).toEqual({ kind: 'product', productId: 'comirnaty' });
    expect(orderedProducts(covid, hadComirnaty).map((product) => product.id)).toEqual([
      'comirnaty', 'spikevax', 'mnexspike', 'nuvaxovid',
    ]);
    // Menveo is for ages 2 months to 55 years; Adacel 10 to 64.
    const none = { ...hadComirnaty, lastProductId: null };
    expect(orderedProducts(getVaccine('menacwy'), { ...none, vaccineId: 'menacwy' }, 72).map((item) => item.id)).toEqual(['menquadfi']);
    expect(orderedProducts(getVaccine('tdap'), { ...none, vaccineId: 'tdap' }, 72).map((item) => item.id)).toEqual(['boostrix']);
    expect(defaultProductChoice(covid, none, state.clinic)).toBeNull();
    // The pharmacist picks the RSV vaccine.
    expect(defaultProductChoice(getVaccine('rsv'), { ...none, vaccineId: 'rsv', lastProductId: 'arexvy' }, state.clinic)).toBeNull();
  });

  it('product choice is a clinic setting that defaults from the pharmacy', () => {
    const { clinic } = referenceState();
    if (!clinic) throw new Error('fixture has a clinic');
    expect(showsProductChoice(clinic)).toBe(true);
    expect(showsProductChoice({ ...clinic, productChoice: false })).toBe(false);
    expect(showsProductChoice({ ...clinic, pharmacy: { ...clinic.pharmacy, productChoice: false } })).toBe(false);
    expect(showsProductChoice({ ...clinic, productChoice: true, pharmacy: { ...clinic.pharmacy, productChoice: false } })).toBe(true);
    expect(showsProductChoice(null)).toBe(false);

    const off = { ...clinic, productChoice: false };
    const status = { vaccineId: 'flu' as const, status: 'due' as const, lastDate: null, lastProductId: 'fluzone-hd' };
    expect(defaultProductChoice(getVaccine('flu'), status, off)).toBeNull();
  });
});

describe('health questions', () => {
  it('asks only the questions for the vaccines picked, from the child list under 18', () => {
    const state = referenceState();
    // Flu, COVID-19 and RSV for Maria, 72: no pregnancy or live-vaccine questions.
    expect(healthQuestions(state).map((question) => question.id)).toEqual(['a1', 'a2', 'a3', 'a8', 'a9', 'a12', 'a13']);
    state.draft.vaccines.selections = [];
    state.draft.vaccines.notSure = true;
    // "Not sure": every question, but never the pregnancy question at 72.
    expect(healthQuestions(state).map((question) => question.id)).not.toContain('a11');
    expect(healthQuestions(state)).toHaveLength(13);

    state.draft.patient.dob = { month: '06', day: '01', year: '2019' };
    state.draft.patient.sex = 'male';
    expect(healthQuestions(state).every((question) => question.id.startsWith('c'))).toBe(true);
  });
});

describe('still open', () => {
  it('lists the health questions and the address while they are not given', () => {
    expect(stillOpen(emptyState())).toEqual(['health', 'address']);
    // Reference scenario: health questions saved and address added.
    const state = referenceState();
    // Saved, but questions without an answer (more vaccines picked since) keep it open.
    expect(stillOpen(state)).toEqual(['health']);
    expect(healthUnanswered(state)).toBeGreaterThan(0);
    for (const question of healthQuestions(state)) state.draft.extras.health.answers[question.id] = 'no';
    expect(healthUnanswered(state)).toBe(0);
    expect(stillOpen(state)).toEqual([]);
  });
});
