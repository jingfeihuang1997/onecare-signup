// Data model for the sign-up (SPEC section 8). Shared by options A and B.

import type { StringKey } from '../i18n';

// --- Clinic and pharmacy ---------------------------------------------------

export type VaccineId =
  | 'flu'
  | 'covid'
  | 'tdap'
  | 'shingles'
  | 'pneumococcal'
  | 'rsv'
  | 'hepb'
  | 'mmr'
  | 'varicella'
  | 'hpv'
  | 'menacwy'
  | 'dtap'
  | 'hib'
  | 'rotavirus'
  | 'polio'
  | 'hepa'
  /** RSV during pregnancy (Abrysvo only), a choice of its own (Hailey review, Dec 2026). */
  | 'rsvPregnancy';

export interface Pharmacy {
  id: string;
  name: string;
  /** Placeholder in square brackets until the real number is supplied. */
  phone: string;
  /** Two-letter US state. */
  state: string;
  /** Short name of the state immunization registry, for example "MCIR". */
  registry: string;
  /** Whether people may choose a product (brand) for a vaccine. Clinics inherit it. */
  productChoice: boolean;
}

export interface Clinic {
  token: string;
  pharmacy: Pharmacy;
  /** Local date of the clinic, YYYY-MM-DD. */
  date: string;
  /** Local start time, HH:mm (24 hour). */
  time: string;
  timeZone: string;
  /** Placeholder in square brackets until the real address is supplied. */
  address: string;
  /** Where the clinic is held, named in the consent. Placeholder until supplied. */
  facility: string;
  offeredVaccines: VaccineId[];
  /** null means: use the pharmacy's setting. */
  productChoice: boolean | null;
}

// --- People ----------------------------------------------------------------

/** Date of birth as typed: three numeric strings. */
export interface DateOfBirth {
  month: string;
  day: string;
  year: string;
}

export interface Patient {
  /** Id of the pharmacy record, once the person confirmed it is the right one. */
  recordId: string | null;
  firstName: string;
  lastName: string;
  preferredName: string;
  dob: DateOfBirth;
  /** Required, as shown on the insurance card or ID. Never written to device memory. */
  sex: string | null;
  /** Where the confirmation goes. Required (SPEC 10.1, item 14). */
  email: string;
  /** Whose email that is. null means the usual owner: see the `emailOwner` selector. */
  emailOwner: EmailOwner | null;
}

/** "Mine", "[Name]'s" or "Someone else's" (Hailey review, Dec 2026). */
export type EmailOwner = 'patient' | 'helper' | 'other';

/** What the lookup returns about an existing record. Values arrive already masked. */
export interface MaskedRecord {
  patientId: string;
  address: string | null;
  phone: string | null;
  insurance: { kind: 'medicare'; ending: string } | { kind: 'other'; company: string } | null;
}

export interface LookupResult {
  found: boolean;
  maskedRecord: MaskedRecord | null;
}

export type RelationshipId = 'child' | 'spouse' | 'parent' | 'guardian' | 'other';

/** The person signing up someone else. Not always a parent, so the wording stays neutral. */
export interface Helper {
  firstName: string;
  lastName: string;
  relationship: RelationshipId | null;
  /** Free text, used when the relationship is "other" (SPEC 10.1, item 8). */
  relationshipOther: string;
  phone: string;
}

// --- Vaccines --------------------------------------------------------------

export interface VaccineProduct {
  id: string;
  /** Brand name as shown in the list, for example "Spikevax (Moderna)". */
  name: string;
  /** Brand name for one-line summaries, for example "Spikevax". */
  shortName: string;
  /** Dictionary key of the one-line note shown under the product. */
  details: StringKey;
  /** Shows "Suggested for age N+" from this age. */
  suggestedFromAge?: number;
  /** The product is offered only from / up to these ages (from its label). */
  minAge?: number;
  maxAge?: number;
}

/** A catalog entry. Its name and "Why it matters" copy live in the dictionaries. */
export interface Vaccine {
  id: VaccineId;
  /** Position in the list, used after the status sort. */
  displayOrder: number;
  products: VaccineProduct[];
  /** The pharmacist picks the product: the products are listed for information only. */
  pharmacistPicks?: boolean;
}

export type VaccineStatusKind = 'due' | 'had' | 'none';

export interface VaccineStatus {
  vaccineId: VaccineId;
  status: VaccineStatusKind;
  /** Last dose on record, YYYY-MM-DD. */
  lastDate: string | null;
  lastProductId: string | null;
}

export type ProductChoice =
  | { kind: 'product'; productId: string }
  | { kind: 'noPreference' }
  | { kind: 'askPharmacist' };

/** What the person said about a recommended vaccine they did not pick. */
export type VaccineDecision = 'notToday' | 'askAtVisit';

/** "Anything you'd like the pharmacist to talk through?" */
export type TalkTopic = 'sideEffects' | 'cost' | 'notSureNeed' | 'other';

export interface VaccineSelection {
  vaccineId: VaccineId;
  /** null when the vaccine has no product choice. */
  product: ProductChoice | null;
  /** The person pressed "Keep it" on the "had it" warning. */
  keptAfterWarning: boolean;
}

// --- Insurance -------------------------------------------------------------

export type CardSide = 'front' | 'back';

export interface CardFields {
  company: string;
  planName: string;
  bin: string;
  pcn: string;
  memberId: string;
  groupId: string;
}

export type CardFieldName = keyof CardFields | 'medicareNumber';

/** What the card reader found, with a confidence between 0 and 1 for each field. */
export interface CardReading {
  side: CardSide;
  /** False when no card details could be found in the picture (not a card, or unreadable). */
  found: boolean;
  fields: Partial<Record<CardFieldName, { value: string; confidence: number }>>;
}

/** Answer to "Do you have health insurance?" (SPEC 10.1, item 15). */
export type InsuranceAnswer = 'yes' | 'no' | 'notSure';

/** The insurance type chosen when the details are typed in. */
export type InsuranceKind = 'medicare' | 'other';

export interface Insurance {
  has: InsuranceAnswer | null;
  kind: InsuranceKind | null;
  medicareNumber: string;
  ssnLast4: string;
  card: CardFields;
  /** Card photos as data URLs, kept for the pharmacy. Never written to device memory. */
  frontImage: string | null;
  backImage: string | null;
  /** Photos of the card (the default), or the details typed in. */
  entry: 'photo' | 'manual';
  /** Fields the reader was unsure about, for the person to check. */
  checkFields: CardFieldName[];
  /** Fields filled in from the card photo and not changed since: shown as filled in for them. */
  readFields: CardFieldName[];
  /** "My card doesn't show these": no RxBIN or RxPCN on the card. */
  rxNotShown: boolean;
  /** Medicare drug plan (Part D) card, asked when Medicare pays for a picked vaccine only through Part D. */
  partD: PartDCard;
  /** Under 19 without insurance: the parent chose to continue and pay at the clinic. */
  vfcContinue: boolean;
}

export interface PartDCard {
  has: InsuranceAnswer | null;
  planName: string;
  memberId: string;
  bin: string;
  pcn: string;
}

// --- Optional details ------------------------------------------------------

export type HealthAnswer = 'yes' | 'no' | 'notSure';

export interface EnteredAddress {
  kind: 'entered';
  street: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
}

/** The record's own address. Only its masked form ever reaches the browser. */
export interface AddressOnFile {
  kind: 'onFile';
  masked: string;
}

export type HomeAddress = EnteredAddress | AddressOnFile;

export interface AddressSuggestion {
  id: string;
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface HealthAnswers {
  /** True once the person answered every question shown and pressed "Save answers". */
  saved: boolean;
  /** Answers by question id. Every question starts unanswered. */
  answers: Partial<Record<string, HealthAnswer>>;
  /** Follow-ups to a "Yes": what the allergy is, and what the past reaction was. */
  allergy: string;
  reaction: string;
}

/** "How should we remind you about your visit?" Email is preselected; text never is. */
export type ReminderChoice = 'email' | 'text' | 'both' | 'none';

export interface Extras {
  health: HealthAnswers;
  /** Race: any number of the standard categories. Optional. */
  race: string[];
  /** "Are you Hispanic or Latino?" Optional. */
  ethnicity: string | null;
  address: HomeAddress | null;
  /** The patient's phone number, in case the pharmacy needs to reach them. */
  phone: string;
  reminder: ReminderChoice;
  /** The person pressed "Skip for now". */
  skipped: boolean;
}

export type ExtrasItem = 'health' | 'address' | 'reminders';

// --- Signing ---------------------------------------------------------------

export type SignerRole = 'patient' | 'helper';

/** What the person has entered on the Sign step so far. */
export interface SignState {
  signerRole: SignerRole | null;
  /** The name typed as the signature. It must match the signer's name on file. */
  signerName: string;
  /** Typed (the default) or drawn as well (SPEC 5.7). The typed name is asked either way. */
  method: 'typed' | 'drawn';
  /** The drawn signature as a PNG data URL. Never written to device memory. */
  drawing: string | null;
  /**
   * The person chose "Myself" at the start, then said at signing that they are the patient's
   * legal guardian or representative. Choosing the patient again returns to "Myself".
   */
  fromSelf: boolean;
  /** Box 1: who is signing, consent to the vaccines, and billing when there is insurance. */
  pharmacyConsent: boolean;
  /** Box 2: The One Care's Terms of Use and Privacy Notice. */
  onecareConsent: boolean;
}

/** The record stored with a submitted sign-up (SPEC 5.7, Hailey review Dec 2026). */
export interface Signature {
  signerName: string;
  signerRole: SignerRole;
  method: 'typed' | 'drawn';
  /** The drawn signature (PNG data URL), when drawn. */
  drawing: string | null;
  /** ISO 8601 timestamp. */
  signedAt: string;
  consentVersion: string;
  /** The text of box 1 exactly as the signer read it, names filled in. */
  consentText: string;
  /** Versions of The One Care documents agreed to. */
  termsVersion: string;
  /** The Vaccine Information Statement shown for each vaccine, with its edition date. */
  vis: { vaccineId: VaccineId; edition: string }[];
  userAgent: string;
}

// --- The draft -------------------------------------------------------------

/** Sections in flow order (SPEC 10.1, item 2). "helper" exists only when someone else signs up. */
export type SectionId = 'patient' | 'helper' | 'vaccines' | 'insurance' | 'extras' | 'sign';

export type DraftPosition = 'start' | SectionId | 'done';

export interface SignupDraft {
  /** Random id of this draft. Identifies its entry in device memory. */
  id: string;
  clinicToken: string;
  forWhom: 'self' | 'other' | null;
  patient: Patient;
  lookup: {
    status: 'idle' | 'found' | 'notFound';
    record: MaskedRecord | null;
    /** The person pressed "Yes, this is right". */
    confirmed: boolean;
  };
  helper: Helper;
  vaccines: {
    selections: VaccineSelection[];
    /** "I'm not sure what [name] needs". Sent along with any selections. */
    notSure: boolean;
    /** "Not today" or "Ask the pharmacist at my visit", for recommended vaccines not picked. */
    decisions: Partial<Record<VaccineId, VaccineDecision>>;
    /** Optional topics to talk through, for a recommended vaccine marked "Not today". */
    talkAbout: Partial<Record<VaccineId, TalkTopic[]>>;
  };
  insurance: Insurance;
  extras: Extras;
  sign: SignState;
  /** Sections the person has pressed Continue on. */
  confirmed: SectionId[];
  currentSection: DraftPosition;
  signature: Signature | null;
  confirmationId: string | null;
  /** "Save these details on this device for next time?" null until asked; No by default. */
  saveOnDevice: boolean | null;
  /** The helper's details came from an earlier sign-up and must be confirmed before reuse. */
  helperReuse: 'ask' | 'confirmed' | null;
  /** Restored after a reload: some answers were not kept and must be given again. */
  restored: boolean;
  /** The previous person's details, offered to copy when adding another family member. */
  household: Household | null;
}

/** What "Add another family member" can copy into editable fields. Never stored on the device. */
export interface Household {
  name: string;
  address: EnteredAddress | null;
  phone: string;
  /** Plan details of "Other insurance" typed in or read from the card. */
  card: CardFields | null;
}
