import type { AppConfig } from '../app/config';
import type { StringKey } from '../i18n';
import { questionsFor, type HealthQuestion } from '../data/healthQuestions';
import { placeVaccine, type Group } from '../data/recommendations';
import { canConsentFor } from '../data/relationships';
import { getVaccine, productsForAge } from '../data/vaccines';
import type {
  Clinic,
  EmailOwner,
  ExtrasItem,
  HomeAddress,
  ProductChoice,
  SectionId,
  SignerRole,
  Vaccine,
  VaccineId,
  VaccineProduct,
  VaccineSelection,
  VaccineStatus,
  VaccineStatusKind,
} from '../types';
import { ageOn, calendarDay, compareDates, parseDob, parseIsoDate } from './dates';
import type { SignupState } from './draft';
import {
  isEmail,
  isFilled,
  isMedicareNumber,
  isName,
  isRxBin,
  isSsnLast4,
  isUsPhone,
  isZip,
  sameName,
} from './validation';

// Pure functions over the store. Sections and shells read the draft only through these,
// so option A and option B always agree.

// --- Age-based rules (SPEC 5.2) -------------------------------------------

const ADULT_AGE = 18;
const MEDICARE_AGE = 65;
/** Vaccines for Children covers children under 19 (Hailey review, Dec 2026). */
const VFC_AGE = 19;
/** Medicare pays for these only through a drug plan (Part D), not Part B (CMS). */
const PART_D_VACCINES: readonly VaccineId[] = ['shingles', 'rsv', 'rsvPregnancy', 'tdap'];

/** The patient's age in whole years on the clinic date (SPEC 10.2). Null until both are known. */
export function patientAge(state: SignupState): number | null {
  const birth = parseDob(state.draft.patient.dob);
  const clinicDay = state.clinic ? parseIsoDate(state.clinic.date) : null;
  if (!birth || !clinicDay || compareDates(birth, clinicDay) > 0) return null;
  return ageOn(birth, clinicDay);
}

export interface FieldRules {
  age: number | null;
  /** Under 18: a parent or legal guardian signs up and signs for the patient. */
  requiresHelper: boolean;
  /** 65 and over: Medicare can be chosen when the insurance details are typed in. */
  showMedicare: boolean;
  /** Under 19: the Vaccines for Children note applies when there is no insurance. */
  vfcAge: boolean;
}

export function fieldRules(state: SignupState): FieldRules {
  const age = patientAge(state);
  return {
    age,
    requiresHelper: age !== null && age < ADULT_AGE,
    showMedicare: age !== null && age >= MEDICARE_AGE,
    vfcAge: age !== null && age < VFC_AGE,
  };
}

/** Sign-up closes the day after the clinic has started (Hailey review, Dec 2026). */
export function clinicClosed(clinic: Clinic | null, now: Date): boolean {
  const day = clinic ? parseIsoDate(clinic.date) : null;
  return day !== null && compareDates(calendarDay(now), day) > 0;
}

// --- Sections (SPEC 2 and 10.1) -------------------------------------------

/** True when someone else is signing up the patient: by choice, or because the patient is under 18. */
export function hasHelper(state: SignupState): boolean {
  return state.draft.forWhom === 'other' || fieldRules(state).requiresHelper;
}

/**
 * The sections of this sign-up, in order. "Your details" exists only on the helper path,
 * and not when it began at the signature: then it is filled in inside the sign section.
 */
export function sectionList(state: SignupState): SectionId[] {
  return hasHelper(state) && !state.draft.sign.fromSelf
    ? ['patient', 'helper', 'vaccines', 'insurance', 'extras', 'sign']
    : ['patient', 'vaccines', 'insurance', 'extras', 'sign'];
}

export function nextSection(state: SignupState, after: SectionId): SectionId | null {
  const list = sectionList(state);
  const index = list.indexOf(after);
  return index === -1 ? null : (list[index + 1] ?? null);
}

/** Whose email the confirmation goes to. Until chosen: the person filling in the form. */
export function emailOwner(state: SignupState): EmailOwner {
  return state.draft.patient.emailOwner ?? (state.draft.forWhom === 'other' ? 'helper' : 'patient');
}

/** The phone number a text reminder goes to: the patient's, else the helper's. */
export function reminderPhone(state: SignupState): string {
  const { extras, helper } = state.draft;
  if (isUsPhone(extras.phone)) return extras.phone.trim();
  return hasHelper(state) && isUsPhone(helper.phone) ? helper.phone.trim() : '';
}

/** A text reminder needs a phone number to go to. Email always has one: it is required. */
export function remindersValid(state: SignupState): boolean {
  const { reminder } = state.draft.extras;
  return !(reminder === 'text' || reminder === 'both') || reminderPhone(state) !== '';
}

/** Insurance is billed, so the home address is required (Medicare claims need it). */
export function addressRequired(state: SignupState): boolean {
  return state.draft.insurance.has === 'yes';
}

function addressComplete(address: HomeAddress | null): boolean {
  if (!address) return false;
  if (address.kind === 'onFile') return true;
  return isFilled(address.street) && isFilled(address.city) && isFilled(address.state) && isZip(address.zip);
}

/** Medicare pays for a picked vaccine only through a drug plan: ask for that card too. */
export function needsPartD(state: SignupState): boolean {
  const { insurance, vaccines } = state.draft;
  return (
    insurance.has === 'yes' &&
    insurance.entry === 'manual' &&
    insurance.kind === 'medicare' &&
    vaccines.selections.some((selection) => PART_D_VACCINES.includes(selection.vaccineId))
  );
}

// --- Signing ------------------------------------------------------------------

/**
 * Who may sign (Hailey review, Dec 2026). Under 18: the parent or legal guardian only.
 * An adult signs for themselves; someone else may sign for an adult only as their legal
 * guardian or representative.
 */
export function signerOptions(state: SignupState): SignerRole[] {
  const { requiresHelper } = fieldRules(state);
  if (requiresHelper) return ['helper'];
  if (!hasHelper(state)) return ['patient'];
  return canConsentFor(state.draft.helper.relationship, false) ? ['helper', 'patient'] : ['patient'];
}

/** The name on file of the person signing. The typed signature must match it. */
export function signerFullName(state: SignupState, role: SignerRole | null): string {
  const { patient, helper } = state.draft;
  const person = role === 'helper' ? helper : patient;
  return `${person.firstName.trim()} ${person.lastName.trim()}`.trim();
}

// --- Validity ---------------------------------------------------------------------

/** Whether a section's own content is filled in correctly. `now` is injectable for tests. */
export function isSectionValid(
  state: SignupState,
  section: SectionId,
  config: AppConfig,
  now: Date = new Date(),
): boolean {
  const { draft } = state;
  const rules = fieldRules(state);
  switch (section) {
    case 'patient': {
      const { patient } = draft;
      const birth = parseDob(patient.dob);
      const looked =
        draft.lookup.status === 'notFound' ||
        (draft.lookup.status === 'found' && draft.lookup.confirmed);
      return (
        isName(patient.firstName) &&
        isName(patient.lastName) &&
        (!isFilled(patient.preferredName) || isName(patient.preferredName)) &&
        birth !== null &&
        compareDates(birth, calendarDay(now)) <= 0 &&
        patient.sex !== null &&
        isEmail(patient.email) &&
        looked
      );
    }
    case 'helper': {
      const { helper } = draft;
      const relationshipGiven = rules.requiresHelper
        ? canConsentFor(helper.relationship, true)
        : helper.relationship !== null &&
          (helper.relationship !== 'other' || isFilled(helper.relationshipOther));
      return (
        draft.helperReuse !== 'ask' &&
        isName(helper.firstName) &&
        isName(helper.lastName) &&
        relationshipGiven &&
        isUsPhone(helper.phone)
      );
    }
    case 'vaccines':
      return (
        draft.vaccines.selections.length > 0 ||
        draft.vaccines.notSure ||
        Object.values(draft.vaccines.decisions).includes('askAtVisit')
      );
    case 'insurance': {
      const { insurance } = draft;
      if (!config.insuranceRequired) return true;
      if (insurance.has === 'notSure') return true;
      // No Vaccines for Children for now: under 19 without insurance continues only to pay.
      if (insurance.has === 'no') return !rules.vfcAge || insurance.vfcContinue;
      if (insurance.has !== 'yes') return false;
      // The last 4 of the SSN is asked on both paths (decided by billing, Dec 2026).
      if (!isSsnLast4(insurance.ssnLast4)) return false;
      // Billing needs the home address: asked here when there is insurance (Dec 2026 review).
      if (!addressComplete(draft.extras.address)) return false;
      if (insurance.entry === 'photo') {
        return insurance.frontImage !== null && insurance.backImage !== null;
      }
      if (insurance.kind === 'medicare') {
        if (!isMedicareNumber(insurance.medicareNumber)) return false;
        if (!needsPartD(state)) return true;
        const { partD } = insurance;
        if (partD.has === null) return false;
        return partD.has !== 'yes' || (isFilled(partD.memberId) && isRxBin(partD.bin));
      }
      if (insurance.kind === 'other') {
        const { company, planName, memberId, bin } = insurance.card;
        // RxBIN only when the card shows it; RxPCN and the group number are optional.
        const binGiven = insurance.rxNotShown || isRxBin(bin);
        return [company, planName, memberId].every(isFilled) && binGiven;
      }
      return false;
    }
    case 'extras': {
      const { extras } = draft;
      // The address is checked here only when it is optional; when required, Insurance asks it.
      const typed = !addressRequired(state) && extras.address?.kind === 'entered' ? extras.address : null;
      return (
        (typed === null || addressComplete(typed)) &&
        (!isFilled(extras.phone) || isUsPhone(extras.phone)) &&
        remindersValid(state)
      );
    }
    case 'sign': {
      const { sign } = draft;
      const allowed = sign.signerRole !== null && signerOptions(state).includes(sign.signerRole);
      return (
        allowed &&
        sameName(sign.signerName, signerFullName(state, sign.signerRole)) &&
        (sign.method === 'typed' || sign.drawing !== null) &&
        sign.pharmacyConsent &&
        sign.onecareConsent
      );
    }
  }
}

/** A section is complete once it is valid and the person has moved on from it. */
export function isSectionComplete(
  state: SignupState,
  section: SectionId,
  config: AppConfig,
  now: Date = new Date(),
): boolean {
  if (section === 'sign') return state.draft.signature !== null;
  return state.draft.confirmed.includes(section) && isSectionValid(state, section, config, now);
}

/** Sections that still need attention before the sign-up can be sent. */
export function missingSections(
  state: SignupState,
  config: AppConfig,
  now: Date = new Date(),
): SectionId[] {
  return sectionList(state).filter(
    (section) => section !== 'sign' && !isSectionValid(state, section, config, now),
  );
}

export function canSubmit(state: SignupState, config: AppConfig, now: Date = new Date()): boolean {
  return (
    missingSections(state, config, now).length === 0 && isSectionValid(state, 'sign', config, now)
  );
}

// --- Vaccines (SPEC 5.3, Hailey review Dec 2026) ----------------------------------

const STATUS_RANK: Record<VaccineStatusKind, number> = { due: 0, had: 1, none: 2 };

export interface VaccineListRow {
  vaccine: Vaccine;
  status: VaccineStatus;
  selection: VaccineSelection | null;
  group: Exclude<Group, 'hidden'>;
  /** The one line under the name: why it is recommended, or what the pharmacist will check. */
  line: StringKey;
}

export interface VaccineList {
  /** "Recommended for you": by age and the registry record. */
  recommended: VaccineListRow[];
  /** Everything else the clinic offers, due first, then had, then no record. */
  other: VaccineListRow[];
}

function statusOf(state: SignupState, vaccineId: VaccineId): VaccineStatus {
  // RSV during pregnancy shares the RSV record.
  const recordId = vaccineId === 'rsvPregnancy' ? 'rsv' : vaccineId;
  const status = state.statuses.find((item) => item.vaccineId === recordId);
  if (vaccineId === 'rsvPregnancy') return { vaccineId, status: 'none', lastDate: null, lastProductId: null };
  return status ?? { vaccineId, status: 'none', lastDate: null, lastProductId: null };
}

export function vaccineList(state: SignupState): VaccineList {
  const age = patientAge(state);
  const { clinic } = state;
  const rows = (clinic?.offeredVaccines ?? [])
    .map(getVaccine)
    .map((vaccine) => {
      const status = statusOf(state, vaccine.id);
      const placement = placeVaccine(vaccine.id, {
        age,
        sex: state.draft.patient.sex,
        status,
        clinicDate: clinic?.date ?? '',
      });
      return {
        vaccine,
        status,
        selection: state.draft.vaccines.selections.find((item) => item.vaccineId === vaccine.id) ?? null,
        group: placement.group,
        line: placement.line,
      };
    })
    // A vaccine hidden at this age stays in the list while it is picked, so it can be removed.
    .filter((row) => row.group !== 'hidden' || row.selection !== null)
    .map((row) => ({ ...row, group: row.group === 'hidden' ? ('other' as const) : row.group }));

  const byOrder = (a: VaccineListRow, b: VaccineListRow) => a.vaccine.displayOrder - b.vaccine.displayOrder;
  return {
    recommended: rows.filter((row) => row.group === 'recommended').sort(byOrder),
    other: rows
      .filter((row) => row.group === 'other')
      .sort((a, b) => STATUS_RANK[a.status.status] - STATUS_RANK[b.status.status] || byOrder(a, b)),
  };
}

/** Product choice is a clinic setting that defaults from the pharmacy. */
export function showsProductChoice(clinic: Clinic | null): boolean {
  if (!clinic) return false;
  return clinic.productChoice ?? clinic.pharmacy.productChoice;
}

/** The products this patient can have, with the one they had before first. */
export function orderedProducts(vaccine: Vaccine, status: VaccineStatus, age: number | null = null): VaccineProduct[] {
  return [...productsForAge(vaccine, age)].sort(
    (a, b) => Number(b.id === status.lastProductId) - Number(a.id === status.lastProductId),
  );
}

/** The product preselected when a vaccine is added: the one the patient had before, if any. */
export function defaultProductChoice(
  vaccine: Vaccine,
  status: VaccineStatus,
  clinic: Clinic | null,
): ProductChoice | null {
  if (!showsProductChoice(clinic) || vaccine.pharmacistPicks) return null;
  const previous = vaccine.products.find((product) => product.id === status.lastProductId);
  return previous ? { kind: 'product', productId: previous.id } : null;
}

// --- Health questions (Hailey review, Dec 2026) ------------------------------------

/** The questions to ask: the child list under 18, only those for the vaccines picked. */
export function healthQuestions(state: SignupState): HealthQuestion[] {
  const { vaccines, patient } = state.draft;
  const picked = vaccines.selections.map((selection) => selection.vaccineId);
  return questionsFor({
    age: patientAge(state),
    sex: patient.sex,
    vaccines: picked,
    showAll: vaccines.notSure || picked.length === 0,
  });
}

/** Questions answered "Yes" or "Not sure", among those asked. */
export function healthFlagged(state: SignupState): number {
  const { answers } = state.draft.extras.health;
  return healthQuestions(state).filter((question) => {
    const answer = answers[question.id];
    return answer === 'yes' || answer === 'notSure';
  }).length;
}

/**
 * Questions asked now that have no saved answer. Saved answers can fall short later: picking
 * other vaccines, or "I'm not sure", adds questions (Dec 2026 review). Zero until saved once.
 */
export function healthUnanswered(state: SignupState): number {
  const { health } = state.draft.extras;
  if (!health.saved) return 0;
  return healthQuestions(state).filter((question) => health.answers[question.id] === undefined).length;
}

// --- Optional details (SPEC 5.6 and 5.8) ----------------------------------

/** Optional parts not filled in yet. They appear under "Still open" on the Done screen. */
export function stillOpen(state: SignupState): ExtrasItem[] {
  const { extras } = state.draft;
  const open: ExtrasItem[] = [];
  if (!extras.health.saved || healthUnanswered(state) > 0) open.push('health');
  if (extras.address === null) open.push('address');
  return open;
}
