import type { Clinic, HealthAnswers, Helper, Insurance, SignupDraft, VaccineStatus } from '../types';

/** Everything the store holds: what was loaded for this clinic and patient, and the draft. */
export interface SignupState {
  clinic: Clinic | null;
  /** Vaccine status of the current patient. Empty until the lookup has run. */
  statuses: VaccineStatus[];
  draft: SignupDraft;
}

export function newDraftId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function emptyHelper(): Helper {
  return {
    firstName: '',
    lastName: '',
    relationship: null,
    relationshipOther: '',
    phone: '',
  };
}

/** Health questions start unanswered (Hailey review, Dec 2026: never pre-set to "No"). */
export function emptyHealth(): HealthAnswers {
  return { saved: false, answers: {}, allergy: '', reaction: '' };
}

export function emptyInsurance(): Insurance {
  return {
    has: null,
    kind: null,
    medicareNumber: '',
    ssnLast4: '',
    card: { company: '', planName: '', bin: '', pcn: '', memberId: '', groupId: '' },
    frontImage: null,
    backImage: null,
    entry: 'photo',
    checkFields: [],
    readFields: [],
    rxNotShown: false,
    partD: { has: null, planName: '', memberId: '', bin: '', pcn: '' },
    vfcContinue: false,
  };
}

export function createEmptyDraft(clinicToken: string, id: string = newDraftId()): SignupDraft {
  return {
    id,
    clinicToken,
    forWhom: null,
    patient: {
      recordId: null,
      firstName: '',
      lastName: '',
      preferredName: '',
      dob: { month: '', day: '', year: '' },
      sex: null,
      email: '',
      emailOwner: null,
    },
    lookup: { status: 'idle', record: null, confirmed: false },
    helper: emptyHelper(),
    vaccines: { selections: [], notSure: false, decisions: {}, talkAbout: {} },
    insurance: emptyInsurance(),
    extras: {
      health: emptyHealth(),
      race: [],
      ethnicity: null,
      address: null,
      phone: '',
      // Email is preselected: the confirmation email is required. Text never is.
      reminder: 'email',
      skipped: false,
    },
    sign: {
      signerRole: null,
      signerName: '',
      method: 'typed',
      drawing: null,
      fromSelf: false,
      pharmacyConsent: false,
      onecareConsent: false,
    },
    confirmed: [],
    currentSection: 'start',
    signature: null,
    confirmationId: null,
    saveOnDevice: null,
    helperReuse: null,
    restored: false,
    household: null,
  };
}

export function createInitialState(clinicToken: string, draft?: SignupDraft): SignupState {
  return { clinic: null, statuses: [], draft: draft ?? createEmptyDraft(clinicToken) };
}
