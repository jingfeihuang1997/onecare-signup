import type {
  CardFieldName,
  CardFields,
  Clinic,
  Extras,
  HealthAnswers,
  Helper,
  Household,
  Insurance,
  PartDCard,
  LookupResult,
  Patient,
  ProductChoice,
  SectionId,
  SignState,
  Signature,
  SignupDraft,
  TalkTopic,
  VaccineDecision,
  VaccineId,
  VaccineStatus,
} from '../types';
import { createEmptyDraft, emptyHelper, type SignupState } from './draft';
import { nextSection } from './selectors';
import { patientFullName } from './summaries';
import { isFilled } from './validation';

export type SignupAction =
  | { type: 'clinic/loaded'; clinic: Clinic }
  | { type: 'start/choose'; forWhom: 'self' | 'other' }
  | { type: 'patient/update'; patch: Partial<Omit<Patient, 'recordId'>> }
  | { type: 'lookup/result'; result: LookupResult; statuses: VaccineStatus[] }
  | { type: 'lookup/confirm' }
  | { type: 'lookup/reject' }
  | { type: 'helper/update'; patch: Partial<Helper> }
  | { type: 'vaccines/select'; vaccineId: VaccineId; selected: boolean; product?: ProductChoice | null }
  | { type: 'vaccines/product'; vaccineId: VaccineId; product: ProductChoice | null }
  | { type: 'vaccines/keep'; vaccineId: VaccineId }
  | { type: 'vaccines/notSure'; notSure: boolean }
  | { type: 'vaccines/decide'; vaccineId: VaccineId; decision: VaccineDecision | null }
  | { type: 'vaccines/talk'; vaccineId: VaccineId; topics: TalkTopic[] }
  | { type: 'insurance/update'; patch: Partial<Omit<Insurance, 'card' | 'partD'>> }
  | { type: 'insurance/card'; patch: Partial<CardFields> }
  | { type: 'insurance/partD'; patch: Partial<PartDCard> }
  | {
      type: 'insurance/check';
      /** Fields to check: read with low confidence. */
      add?: readonly CardFieldName[];
      /** Fields the person changed: no longer marked as to check or as read from the card. */
      remove?: readonly CardFieldName[];
      /** Fields filled in from the card photo. */
      read?: readonly CardFieldName[];
    }
  | { type: 'extras/update'; patch: Partial<Omit<Extras, 'health' | 'skipped'>> }
  | { type: 'extras/saveHealth'; health: Omit<HealthAnswers, 'saved'> }
  | { type: 'extras/skip' }
  | { type: 'sign/update'; patch: Partial<SignState> }
  /** At signing, someone who chose "Myself" says they are the patient's legal guardian or representative. */
  | { type: 'sign/guardianSigns' }
  /** ...and back: the patient signs for themselves after all. */
  | { type: 'sign/patientSigns' }
  | { type: 'section/open'; section: SectionId }
  | { type: 'section/continue'; section: SectionId }
  | { type: 'submitted'; signature: Signature; confirmationId: string }
  | { type: 'draft/restore'; draft: SignupDraft }
  | { type: 'draft/update'; patch: Partial<Pick<SignupDraft, 'saveOnDevice' | 'helperReuse' | 'restored'>> }
  | { type: 'draft/another'; id?: string; family?: boolean }
  | { type: 'draft/reset' };

function withDraft(state: SignupState, patch: Partial<SignupDraft>): SignupState {
  return { ...state, draft: { ...state.draft, ...patch } };
}

function without<T>(list: readonly T[], item: T): T[] {
  return list.filter((entry) => entry !== item);
}

/** The lookup depends on these, so changing one of them means it has to run again. */
function changesIdentity(patient: Patient, patch: Partial<Patient>): boolean {
  const dob = patch.dob;
  return (
    (patch.firstName !== undefined && patch.firstName !== patient.firstName) ||
    (patch.lastName !== undefined && patch.lastName !== patient.lastName) ||
    (dob !== undefined &&
      (dob.month !== patient.dob.month || dob.day !== patient.dob.day || dob.year !== patient.dob.year))
  );
}

export function signupReducer(state: SignupState, action: SignupAction): SignupState {
  const { draft } = state;
  switch (action.type) {
    case 'clinic/loaded':
      return { ...state, clinic: action.clinic };

    case 'start/choose':
      return withDraft(state, { forWhom: action.forWhom, currentSection: 'patient' });

    case 'patient/update': {
      const patient = { ...draft.patient, ...action.patch };
      if (!changesIdentity(draft.patient, action.patch)) return withDraft(state, { patient });
      // A different person: forget the record, its vaccine history and its address on file.
      return {
        ...state,
        statuses: [],
        draft: {
          ...draft,
          patient: { ...patient, recordId: null },
          lookup: { status: 'idle', record: null, confirmed: false },
          extras:
            draft.extras.address?.kind === 'onFile'
              ? { ...draft.extras, address: null }
              : draft.extras,
          confirmed: without(draft.confirmed, 'patient'),
        },
      };
    }

    case 'lookup/result':
      return {
        ...state,
        statuses: action.statuses,
        draft: {
          ...draft,
          lookup: {
            status: action.result.found ? 'found' : 'notFound',
            record: action.result.maskedRecord,
            confirmed: false,
          },
        },
      };

    case 'lookup/confirm': {
      const record = draft.lookup.record;
      if (draft.lookup.status !== 'found' || !record) return state;
      // A found record prefills the home address only (SPEC 10.2).
      const address =
        draft.extras.address ??
        (record.address ? { kind: 'onFile' as const, masked: record.address } : null);
      return withDraft(state, {
        patient: { ...draft.patient, recordId: record.patientId },
        lookup: { ...draft.lookup, confirmed: true },
        extras: { ...draft.extras, address },
      });
    }

    case 'lookup/reject': {
      // "This is not Maria": back to empty fields.
      const empty = createEmptyDraft(draft.clinicToken, draft.id);
      return {
        ...state,
        statuses: [],
        draft: {
          ...draft,
          // The person filling in the form is the same, so their email stays.
          patient: {
            ...empty.patient,
            email: draft.patient.email,
            emailOwner: draft.patient.emailOwner,
          },
          lookup: empty.lookup,
          vaccines: empty.vaccines,
          extras:
            draft.extras.address?.kind === 'onFile'
              ? { ...draft.extras, address: null }
              : draft.extras,
          confirmed: without(draft.confirmed, 'patient'),
        },
      };
    }

    case 'helper/update':
      return withDraft(state, { helper: { ...draft.helper, ...action.patch } });

    case 'vaccines/select': {
      const others = draft.vaccines.selections.filter(
        (selection) => selection.vaccineId !== action.vaccineId,
      );
      const selections = action.selected
        ? [
            ...others,
            { vaccineId: action.vaccineId, product: action.product ?? null, keptAfterWarning: false },
          ]
        : others;
      // Picking a vaccine replaces "Not today" or "Ask at my visit" for it.
      const decisions = { ...draft.vaccines.decisions };
      const talkAbout = { ...draft.vaccines.talkAbout };
      if (action.selected) {
        delete decisions[action.vaccineId];
        delete talkAbout[action.vaccineId];
      }
      return withDraft(state, { vaccines: { ...draft.vaccines, selections, decisions, talkAbout } });
    }

    case 'vaccines/product':
      return withDraft(state, {
        vaccines: {
          ...draft.vaccines,
          selections: draft.vaccines.selections.map((selection) =>
            selection.vaccineId === action.vaccineId
              ? { ...selection, product: action.product }
              : selection,
          ),
        },
      });

    case 'vaccines/keep':
      return withDraft(state, {
        vaccines: {
          ...draft.vaccines,
          selections: draft.vaccines.selections.map((selection) =>
            selection.vaccineId === action.vaccineId
              ? { ...selection, keptAfterWarning: true }
              : selection,
          ),
        },
      });

    case 'vaccines/decide': {
      const decisions = { ...draft.vaccines.decisions };
      const talkAbout = { ...draft.vaccines.talkAbout };
      if (action.decision === null) delete decisions[action.vaccineId];
      else decisions[action.vaccineId] = action.decision;
      if (action.decision !== 'notToday') delete talkAbout[action.vaccineId];
      return withDraft(state, { vaccines: { ...draft.vaccines, decisions, talkAbout } });
    }

    case 'vaccines/talk':
      return withDraft(state, {
        vaccines: {
          ...draft.vaccines,
          talkAbout: { ...draft.vaccines.talkAbout, [action.vaccineId]: action.topics },
        },
      });

    case 'vaccines/notSure':
      // "I'm not sure" stands alone (Dec 2026 review): the pharmacist goes through what the
      // patient needs, so anything picked or decided above is cleared and the list is greyed out.
      return withDraft(state, {
        vaccines: action.notSure
          ? { ...draft.vaccines, notSure: true, selections: [], decisions: {}, talkAbout: {} }
          : { ...draft.vaccines, notSure: false },
      });

    case 'insurance/update':
      return withDraft(state, { insurance: { ...draft.insurance, ...action.patch } });

    case 'insurance/card':
      return withDraft(state, {
        insurance: { ...draft.insurance, card: { ...draft.insurance.card, ...action.patch } },
      });

    case 'insurance/partD':
      return withDraft(state, {
        insurance: { ...draft.insurance, partD: { ...draft.insurance.partD, ...action.patch } },
      });

    case 'insurance/check': {
      // Merged here, not by the caller: two card readings can finish one after the other.
      const kept = draft.insurance.checkFields.filter((field) => !action.remove?.includes(field));
      const checkFields = [...new Set([...kept, ...(action.add ?? [])])];
      const keptRead = draft.insurance.readFields.filter((field) => !action.remove?.includes(field));
      const readFields = [...new Set([...keptRead, ...(action.read ?? [])])];
      return withDraft(state, { insurance: { ...draft.insurance, checkFields, readFields } });
    }

    case 'extras/update':
      return withDraft(state, { extras: { ...draft.extras, ...action.patch } });

    case 'extras/saveHealth':
      return withDraft(state, {
        extras: { ...draft.extras, health: { ...action.health, answers: { ...action.health.answers }, saved: true } },
      });

    case 'extras/skip':
      return withDraft(state, {
        extras: { ...draft.extras, skipped: true },
        confirmed: [...without(draft.confirmed, 'extras'), 'extras'],
        currentSection: nextSection(state, 'extras') ?? draft.currentSection,
      });

    case 'sign/update':
      return withDraft(state, { sign: { ...draft.sign, ...action.patch } });

    case 'sign/guardianSigns':
      // The form now belongs to someone signing for the patient: "Your details" is added,
      // with the relationship that allows it. The email stays the patient's.
      if (draft.forWhom !== 'self') return state;
      return withDraft(state, {
        forWhom: 'other',
        patient: { ...draft.patient, emailOwner: draft.patient.emailOwner ?? 'patient' },
        helper: { ...emptyHelper(), relationship: 'guardian' },
        helperReuse: null,
        sign: { ...draft.sign, signerRole: 'helper', signerName: '', drawing: null, fromSelf: true },
      });

    case 'sign/patientSigns':
      if (!draft.sign.fromSelf) {
        return withDraft(state, { sign: { ...draft.sign, signerRole: 'patient', signerName: '', drawing: null } });
      }
      return withDraft(state, {
        forWhom: 'self',
        helper: emptyHelper(),
        confirmed: without(draft.confirmed, 'helper'),
        sign: { ...draft.sign, signerRole: 'patient', signerName: '', drawing: null, fromSelf: false },
      });

    case 'section/open':
      return withDraft(state, { currentSection: action.section });

    case 'section/continue':
      return withDraft(state, {
        confirmed: [...without(draft.confirmed, action.section), action.section],
        currentSection: nextSection(state, action.section) ?? draft.currentSection,
        extras:
          action.section === 'extras' ? { ...draft.extras, skipped: false } : draft.extras,
      });

    case 'submitted':
      return withDraft(state, {
        signature: action.signature,
        confirmationId: action.confirmationId,
        confirmed: [...without(draft.confirmed, 'sign'), 'sign'],
        currentSection: 'done',
      });

    case 'draft/restore':
      return { ...state, statuses: [], draft: action.draft };

    case 'draft/update':
      return withDraft(state, action.patch);

    case 'draft/another': {
      // "Sign up another person": back to Start, helper details kept (SPEC 5.5). They are
      // reused only once the helper confirms they are still the same person (Hailey review).
      const fresh = createEmptyDraft(draft.clinicToken, action.id);
      // "Add another family member": the person who just signed up for themselves becomes
      // the helper, and address, phone and plan can be copied into editable fields.
      const helper: Helper =
        action.family && draft.forWhom === 'self'
          ? { ...emptyHelper(), firstName: draft.patient.firstName, lastName: draft.patient.lastName, phone: draft.extras.phone }
          : draft.helper;
      const card = draft.insurance.has === 'yes' && draft.insurance.kind !== 'medicare' ? draft.insurance.card : null;
      const household: Household | null = action.family
        ? {
            name: patientFullName(draft),
            address: draft.extras.address?.kind === 'entered' ? draft.extras.address : null,
            phone: draft.extras.phone,
            card: card && Object.values(card).some(isFilled) ? { ...card } : null,
          }
        : null;
      return {
        ...state,
        statuses: [],
        draft: {
          ...fresh,
          helper,
          helperReuse: isFilled(helper.firstName) ? 'ask' : null,
          household,
          saveOnDevice: draft.saveOnDevice,
          patient: { ...fresh.patient, email: action.family ? draft.patient.email : '' },
        },
      };
    }

    case 'draft/reset':
      // "Forget what is saved on this device": nothing is kept, the helper included.
      return { ...state, statuses: [], draft: createEmptyDraft(draft.clinicToken) };
  }
}
