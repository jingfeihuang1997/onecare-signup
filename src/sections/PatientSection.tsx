import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Button,
  Choice,
  DateOfBirthField,
  Field,
  Note,
  ReasonList,
  ReviewList,
  SelectField,
  Suggestion,
  type ReviewRow,
} from '../components';
import { SEX_OPTIONS } from '../data/demographics';
import { formatDate, useI18n } from '../i18n';
import {
  calendarDay,
  capitalizeFirst,
  compareDates,
  emailOwner,
  emailSuggestion,
  fieldRules,
  isEmail,
  isFilled,
  isName,
  parseDob,
  patientCallName,
  patientFullName,
  toIsoDate,
  useSignup,
} from '../state';
import type { DateOfBirth, EmailOwner } from '../types';
import { focusSoon } from './focusSoon';
import { SectionActions } from './SectionActions';
import { usePatientLookup } from './usePatientLookup';
import { useValidation } from './useValidation';

const IDS = {
  firstName: 'patient-first-name',
  lastName: 'patient-last-name',
  preferredName: 'patient-preferred-name',
  dob: 'patient-dob',
  sex: 'patient-sex',
  email: 'patient-email',
} as const;


function isEmptyDob(dob: DateOfBirth): boolean {
  return !dob.month && !dob.day && !dob.year;
}

/** "Why we ask" for the Patient section. Worded to the patient, or about them by name. */
export function PatientWhy() {
  const { t } = useI18n();
  const { state } = useSignup();
  const self = state.draft.forWhom === 'self';
  const name = patientCallName(state.draft) || t('patient.emailOwner.patientNoName');
  return (
    <ReasonList
      items={[
        { field: t('patient.name'), reason: self ? t('reason.patient.name') : t('reason.patient.name.other', { name }) },
        { field: t('patient.preferredName'), reason: t('reason.patient.preferredName') },
        { field: t('dob.legend'), reason: self ? t('reason.patient.dob') : t('reason.patient.dob.other', { name }) },
        { field: t('patient.sex'), reason: t('reason.patient.sex') },
        { field: t('patient.email'), reason: t('reason.patient.email') },
      ]}
    />
  );
}

/** Names accept letters in any language, accents, spaces, hyphens and apostrophes. */
function nameError(value: string, missing: string, invalid: string): string | null {
  if (!isFilled(value)) return missing;
  return isName(value) ? null : invalid;
}

/**
 * Patient (SPEC 5.2): name, preferred name and date of birth, then the record lookup.
 * Found: the record as review rows to confirm. Not found: a gentle note, and on we go.
 */
export function PatientSection() {
  const { t, language } = useI18n();
  const { state, dispatch, config, memory } = useSignup();
  const { draft } = state;
  const { patient, lookup } = draft;
  const lookupRun = usePatientLookup();
  // Choosing No, or nothing, removes anything saved before: saving is opt-in.
  const saveNo = draft.saveOnDevice !== true;
  useEffect(() => {
    if (saveNo && memory.enabled) memory.forgetDraft(draft.id);
  }, [saveNo, memory, draft.id]);
  // True while the person is changing a field of a record that was found.
  const [editing, setEditing] = useState(false);

  const self = draft.forWhom === 'self';
  const name = patientCallName(draft);
  const rules = fieldRules(state);

  const birth = parseDob(patient.dob);
  const dobError = isEmptyDob(patient.dob)
    ? t('error.dobMissing')
    : !birth
      ? t('error.dobInvalid')
      : compareDates(birth, calendarDay(new Date())) > 0
        ? t('error.dobFuture')
        : null;
  const errors = {
    firstName: nameError(patient.firstName, t('error.firstName'), t('error.name')),
    lastName: nameError(patient.lastName, t('error.lastName'), t('error.name')),
    preferredName: !isFilled(patient.preferredName) || isName(patient.preferredName) ? null : t('error.name'),
    dob: dobError,
    sex: patient.sex ? null : t('error.sex'),
    email: isEmail(patient.email) ? null : t('error.email'),
  };
  const validation = useValidation(errors);
  const fieldsValid = !errors.firstName && !errors.lastName && !errors.dob;

  // Look the record up shortly after name and date of birth are complete.
  const { identity, run } = lookupRun;
  const needsLookup = fieldsValid && identity !== null && lookup.status === 'idle';
  useEffect(() => {
    if (!needsLookup) return;
    const timer = setTimeout(() => void run(), config.lookupDelayMs);
    return () => clearTimeout(timer);
  }, [needsLookup, identity, run, config.lookupDelayMs]);

  // When the record replaces the fields, the input that had focus is gone. Move focus to
  // the top of the record so keyboard and screen-reader users are not left nowhere.
  const showRecord = lookup.status === 'found' && lookup.record !== null && !editing;
  const recordLead = useRef<HTMLParagraphElement>(null);
  const hadFields = useRef(!showRecord);
  useEffect(() => {
    // Someone already typing further down (the email) keeps their place.
    const lostFocus = !document.activeElement || document.activeElement === document.body;
    if (showRecord && hadFields.current && lostFocus) recordLead.current?.focus();
    hadFields.current = !showRecord;
  }, [showRecord]);

  const minorNote = rules.requiresHelper ? (
    <Note>{self ? t('patient.minorNote.self') : t('patient.minorNote', { name })}</Note>
  ) : null;

  // Whose email it is (Hailey review, Dec 2026): "Mine", "[Name]'s" or "Someone else's".
  const mine: EmailOwner = self ? 'patient' : 'helper';
  const owners: { id: EmailOwner; label: string }[] = [
    { id: mine, label: t('patient.emailOwner.mine') },
    ...(self
      ? []
      : [
          {
            id: 'patient' as const,
            label: name ? t('patient.emailOwner.patient', { name }) : t('patient.emailOwner.patientNoName'),
          },
        ]),
    { id: 'other', label: t('patient.emailOwner.other') },
  ];
  const suggestion = emailSuggestion(patient.email);
  // Saving on this device is opt-in and asked once, here (Hailey review, Dec 2026).
  const askSave = config.deviceMemory && memory.enabled;
  // A choice that is not in this list (the form changed hands) falls back to "Mine".
  const chosen = emailOwner(state);
  const owner = owners.some((item) => item.id === chosen) ? chosen : mine;

  // Sex and the confirmation email are asked whether or not a record was found.
  const contactFields = (
    <>
      <SelectField
        id={IDS.sex}
        label={t('patient.sex')}
        autoComplete="sex"
        value={patient.sex ?? ''}
        error={validation.shown('sex')}
        onChange={(event) => dispatch({ type: 'patient/update', patch: { sex: event.target.value || null } })}
        onBlur={() => validation.touch('sex')}
      >
        <option value="" disabled>
          {t('extras.more.choose')}
        </option>
        {SEX_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {t(option.label)}
          </option>
        ))}
      </SelectField>
      <div className="oc-grid">
        <Field
          id={IDS.email}
          label={t('patient.email')}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={patient.email}
          hint={t('patient.emailHint')}
          error={validation.shown('email')}
          after={
            suggestion ? (
              <Suggestion
                value={suggestion}
                onReplace={() => {
                  dispatch({ type: 'patient/update', patch: { email: suggestion } });
                  focusSoon(IDS.email);
                }}
              />
            ) : null
          }
          onChange={(event) => dispatch({ type: 'patient/update', patch: { email: event.target.value } })}
          onBlur={() => validation.touch('email')}
        />
        <SelectField
          label={t('patient.emailOwner')}
          value={owner}
          onChange={(event) =>
            dispatch({
              type: 'patient/update',
              patch: { emailOwner: owners.find((item) => item.id === event.target.value)?.id ?? null },
            })
          }
        >
          {owners.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </SelectField>
      </div>
      {askSave ? (
        <fieldset className="oc-fieldset">
          <legend className="oc-label">{t('save.legend')}</legend>
          <span className="oc-hint">{t('save.hint')}</span>
          <div className="oc-choices">
            <Choice
              kind="radio"
              name="save-on-device"
              title={t('save.no')}
              checked={draft.saveOnDevice === false}
              onChange={() => dispatch({ type: 'draft/update', patch: { saveOnDevice: false } })}
            />
            <Choice
              kind="radio"
              name="save-on-device"
              title={t('save.yes')}
              checked={draft.saveOnDevice === true}
              onChange={() => dispatch({ type: 'draft/update', patch: { saveOnDevice: true } })}
            />
          </div>
        </fieldset>
      ) : null}
    </>
  );

  // The same frame for both views, so the fields below the record keep their focus and
  // what was typed when the record appears.
  const layout = (top: ReactNode, actions: ReactNode) => (
    <>
      <div className="oc-stack">{top}</div>
      <div className="oc-stack">{contactFields}</div>
      {minorNote}
      {actions}
    </>
  );

  // --- Record found: review rows to confirm -------------------------------
  if (showRecord && lookup.record) {
    const record = lookup.record;
    const edit = () => {
      setEditing(true);
      focusSoon(IDS.firstName);
    };
    const rows: ReviewRow[] = [
      { id: 'name', label: t('patient.name'), value: patientFullName(draft), onClick: edit },
      {
        id: 'preferred',
        label: t('patient.review.preferred'),
        value: patient.preferredName.trim() || t('patient.review.addName'),
        onClick: edit,
      },
      {
        id: 'dob',
        label: t('dob.legend'),
        value: birth ? formatDate(toIsoDate(birth), language) : '',
        onClick: edit,
      },
    ];
    // What the pharmacy has on file arrives masked. It is shown, not edited, here.
    if (record.address) rows.push({ id: 'address', label: t('patient.review.address'), value: record.address });
    if (record.phone) rows.push({ id: 'phone', label: t('patient.review.phone'), value: record.phone });
    if (record.insurance) {
      rows.push({
        id: 'insurance',
        label: t('patient.review.insurance'),
        value:
          record.insurance.kind === 'medicare'
            ? t('record.medicareEnding', { ending: record.insurance.ending })
            : record.insurance.company,
      });
    }
    const pharmacy = state.clinic?.pharmacy.name ?? '';
    return layout(
      <>
        <p className="oc-lead" tabIndex={-1} ref={recordLead}>
          {t('patient.foundLead')}
        </p>
        <Note>
          {self ? t('patient.foundNote.self', { pharmacy }) : t('patient.foundNote', { name, pharmacy })}
        </Note>
        <ReviewList rows={rows} />
      </>,
      <>
        <SectionActions
          label={t('patient.confirm')}
          beforeContinue={() => {
            if (!validation.validate(IDS)) return false;
            dispatch({ type: 'lookup/confirm' });
            return true;
          }}
        />
        <Button
          variant="link"
          onClick={() => {
            dispatch({ type: 'lookup/reject' });
            validation.reset();
            focusSoon(IDS.firstName);
          }}
        >
          {self ? t('patient.reject.self') : t('patient.reject', { name })}
        </Button>
      </>,
    );
  }

  // --- The fields ---------------------------------------------------------
  const onContinue = async (): Promise<boolean> => {
    if (!validation.validate({ ...IDS, dob: `${IDS.dob}-month` })) {
      return false;
    }
    // Nothing moves on before the lookup has answered.
    const result = lookup.status === 'idle' ? await lookupRun.run() : { found: lookup.status === 'found' };
    if (!result) return false;
    if (result.found) {
      // Show the record for the person to confirm instead of moving on.
      setEditing(false);
      return false;
    }
    return true;
  };

  return layout(
    <>
      <p className="oc-lead">{t('patient.lead')}</p>
      <div className="oc-grid">
        <Field
          id={IDS.firstName}
          label={t('patient.firstName')}
          autoComplete="given-name"
          autoCapitalize="words"
          value={patient.firstName}
          error={validation.shown('firstName')}
          onChange={(event) =>
            dispatch({ type: 'patient/update', patch: { firstName: capitalizeFirst(event.target.value) } })
          }
          onBlur={() => validation.touch('firstName')}
        />
        <Field
          id={IDS.lastName}
          label={t('patient.lastName')}
          autoComplete="family-name"
          autoCapitalize="words"
          value={patient.lastName}
          error={validation.shown('lastName')}
          onChange={(event) =>
            dispatch({ type: 'patient/update', patch: { lastName: capitalizeFirst(event.target.value) } })
          }
          onBlur={() => validation.touch('lastName')}
        />
      </div>
      <Field
        id={IDS.preferredName}
        label={t('patient.preferredName')}
        optional
        error={validation.shown('preferredName')}
        onBlur={() => validation.touch('preferredName')}
        autoComplete="off"
        autoCapitalize="words"
        hint={self ? t('patient.preferredHint.self') : t('patient.preferredHint')}
        value={patient.preferredName}
        onChange={(event) =>
          dispatch({ type: 'patient/update', patch: { preferredName: capitalizeFirst(event.target.value) } })
        }
      />
      <DateOfBirthField
        id={IDS.dob}
        value={patient.dob}
        error={validation.shown('dob')}
        onChange={(dob) => dispatch({ type: 'patient/update', patch: { dob } })}
        onBlur={() => validation.touch('dob')}
      />
      <div aria-live="polite">
        {lookupRun.looking ? <p className="oc-small">{t('patient.looking')}</p> : null}
        {lookupRun.failed ? <Note warn>{t('error.lookupFailed')}</Note> : null}
        {lookup.status === 'notFound' && fieldsValid ? (
          <Note>{self ? t('patient.notFound.self') : t('patient.notFound', { name })}</Note>
        ) : null}
      </div>
    </>,
    <SectionActions beforeContinue={onContinue} busy={lookupRun.looking} />,
  );
}
