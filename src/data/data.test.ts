import { en, formatClinicDate, formatClinicTime, formatDate, translate } from '../i18n';
import { parseDob, toIsoDate } from '../state/dates';
import { ADULT_QUESTIONS, CHILD_QUESTIONS, pregnancyPossible } from './healthQuestions';
import { RELATIONSHIPS } from './relationships';
import { SEED_CLINIC, SEED_HELPER, SEED_MARIA, SEED_NEW_PATIENT, SEED_RECORDS } from './seed';
import { getVaccine, VACCINE_IDS, VACCINES } from './vaccines';

describe('vaccine catalog', () => {
  it('has the 16 vaccines of SPEC 5.3, plus RSV during pregnancy as its own choice', () => {
    const spec = [
      'flu', 'covid', 'tdap', 'shingles', 'pneumococcal', 'rsv', 'hepb', 'mmr',
      'varicella', 'hpv', 'menacwy', 'dtap', 'hib', 'rotavirus', 'polio', 'hepa', 'rsvPregnancy',
    ];
    expect(VACCINES).toHaveLength(17);
    expect([...VACCINE_IDS].sort()).toEqual([...spec].sort());
    expect(new Set(VACCINES.map((vaccine) => vaccine.displayOrder)).size).toBe(17);
    expect(getVaccine('rsvPregnancy').products.map((product) => product.name)).toEqual(['Abrysvo (Pfizer)']);
  });

  it('has a name, a short name and "Why it matters" copy for every vaccine', () => {
    for (const id of VACCINE_IDS) {
      expect(en[`vaccine.${id}.name`]).toBeTruthy();
      expect(en[`vaccine.${id}.short`]).toBeTruthy();
      expect(en[`vaccine.${id}.why`]).toBeTruthy();
    }
    expect(en['vaccine.flu.name']).toBe('Influenza (flu)');
    expect(getVaccine('covid').products[0]?.name).toBe('Spikevax (Moderna)');
  });

});

describe('health questions', () => {
  it('has the 14 adult and 16 child questions of the June 2026 checklists, each with its wording', () => {
    expect(ADULT_QUESTIONS).toHaveLength(14);
    expect(CHILD_QUESTIONS).toHaveLength(16);
    for (const question of [...ADULT_QUESTIONS, ...CHILD_QUESTIONS]) expect(en[question.text]).toBeTruthy();
    expect(en['health.adult.q1']).toBe('Are you sick today?');
    expect(en['health.child.q1']).toBe('Is {name} sick today?');
  });

  it('asks about pregnancy only when it could apply', () => {
    expect(pregnancyPossible(76, 'female')).toBe(false);
    expect(pregnancyPossible(7, 'male')).toBe(false);
    expect(pregnancyPossible(30, 'male')).toBe(false);
    expect(pregnancyPossible(30, 'female')).toBe(true);
    expect(pregnancyPossible(30, 'prefer-not')).toBe(true);
  });
});

describe('seed data', () => {
  it('reproduces the reference scenario', () => {
    expect(SEED_CLINIC.pharmacy.name).toBe('Cedar Lane Pharmacy');
    expect(
      translate('en', 'clinic.dateAtTime', {
        date: formatClinicDate(SEED_CLINIC.date, 'en'),
        time: formatClinicTime(SEED_CLINIC.time, 'en'),
      }),
    ).toBe('Tue, Dec 1, 2026 at 10:00 AM');

    const birth = parseDob(SEED_MARIA.dob);
    expect(`${SEED_MARIA.firstName} ${SEED_MARIA.lastName}`).toBe('Maria Lopez');
    expect(birth && formatDate(toIsoDate(birth), 'en')).toBe('Apr 12, 1954');
    expect(`${SEED_HELPER.firstName} ${SEED_HELPER.lastName}`).toBe('Ana Lopez');
    expect(SEED_CLINIC.offeredVaccines).toHaveLength(17);
  });

  it('keeps placeholders visible instead of inventing values', () => {
    expect(SEED_CLINIC.address).toBe('[Clinic address]');
    expect(SEED_CLINIC.pharmacy.phone).toBe('[pharmacy phone]');
  });

  it('has a second patient with no record', () => {
    const known = SEED_RECORDS.some(
      (record) =>
        record.firstName === SEED_NEW_PATIENT.firstName && record.lastName === SEED_NEW_PATIENT.lastName,
    );
    expect(known).toBe(false);
    expect(parseDob(SEED_NEW_PATIENT.dob)).not.toBeNull();
  });

  it('offers five relationships, ending with a free-text "Other"', () => {
    expect(RELATIONSHIPS.map((item) => en[item.label])).toEqual([
      'Daughter or son',
      'Spouse or partner',
      'Parent',
      'Legal guardian or representative',
      'Other',
    ]);
  });
});

describe('products', () => {
  it('every vaccine lists at least one product, each with a note in the dictionary', async () => {
    const { VACCINES } = await import('./vaccines');
    const { en } = await import('../i18n/en');
    const ids = new Set<string>();
    for (const vaccine of VACCINES) {
      expect(vaccine.products.length, vaccine.id).toBeGreaterThan(0);
      for (const product of vaccine.products) {
        expect(en[product.details], product.id).toBeTruthy();
        expect(product.details).toBe(`product.${product.id}.details`);
        expect(ids.has(product.id), `${product.id} is listed once`).toBe(false);
        ids.add(product.id);
      }
    }
  });
});
