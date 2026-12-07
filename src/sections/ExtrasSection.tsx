import { useContext, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Actions,
  Button,
  Choice,
  Field,
  Note,
  Question,
  ReasonList,
  useSubHeading,
} from '../components';
import { ETHNICITY_OPTIONS, RACE_OPTIONS } from '../data/demographics';
import type { HealthQuestion } from '../data/healthQuestions';
import { useI18n, type StringKey } from '../i18n';
import {
  addressRequired,
  fieldRules,
  healthFlagged,
  healthQuestions,
  healthUnanswered,
  isFilled,
  isUsPhone,
  patientCallName,
  reminderPhone,
  remindersValid,
  useSignup,
} from '../state';
import type { Extras, HealthAnswer, ReminderChoice } from '../types';
import { focusSoon } from './focusSoon';
import { firstAddressGap } from './addressIds';
import { HomeAddress } from './HomeAddress';
import { SectionActions } from './SectionActions';
import { ShellActionsContext } from './shellActions';
import { useValidation } from './useValidation';

const IDS = {
  phone: 'extras-phone',
  reminder: 'extras-reminder-error',
} as const;
const HEALTH_HEAD = 'extras-health';

const REMINDERS: readonly { value: ReminderChoice; label: StringKey }[] = [
  { value: 'email', label: 'extras.reminder.email' },
  { value: 'text', label: 'extras.reminder.text' },
  { value: 'both', label: 'extras.reminder.both' },
  { value: 'none', label: 'extras.reminder.none' },
];

/** The wording of a question for this patient: to the patient, about them, or to the parent. */
function questionKey(question: HealthQuestion, adultOther: boolean): StringKey {
  return (adultOther && question.text.startsWith('health.adult.') ? `${question.text}.other` : question.text) as StringKey;
}

// --- Health questions: their own view ---------------------------------------

/**
 * Health questions (Hailey review, Dec 2026): every question starts blank and must be
 * answered. Only the questions for the vaccines picked are asked, from the child list under
 * 18. A "Yes" to an allergy or a past reaction opens a box for more detail.
 */
function HealthQuestions({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { state, dispatch } = useSignup();
  const shell = useContext(ShellActionsContext);
  const heading = useRef<HTMLHeadingElement>(null);
  const Heading = useSubHeading();
  const saved = state.draft.extras.health;
  // Edited here and written to the draft only on "Save answers", so leaving discards changes.
  const [answers, setAnswers] = useState<Partial<Record<string, HealthAnswer>>>(() => ({ ...saved.answers }));
  const [allergy, setAllergy] = useState(saved.allergy);
  const [reaction, setReaction] = useState(saved.reaction);
  // Saved before, but questions were added since (other vaccines picked): mark the new ones at once.
  const [tried, setTried] = useState(() => healthUnanswered(state) > 0);
  const self = state.draft.forWhom === 'self';
  const name = patientCallName(state.draft);
  const { age } = fieldRules(state);
  const child = age !== null && age < 18;
  const questions = healthQuestions(state);
  const pharmacy = state.clinic?.pharmacy.name ?? '';

  useEffect(() => {
    heading.current?.focus();
  }, []);

  const save = () => {
    setTried(true);
    const missing = questions.find((question) => answers[question.id] === undefined);
    if (missing) {
      document.getElementById(`question-${missing.id}`)?.querySelector('button')?.focus();
      return;
    }
    // Only the answers to the questions asked are kept.
    const kept = Object.fromEntries(questions.map((question) => [question.id, answers[question.id]]));
    const askedAllergy = questions.some((question) => question.followUp === 'allergy' && kept[question.id] === 'yes');
    const askedReaction = questions.some((question) => question.followUp === 'reaction' && kept[question.id] === 'yes');
    dispatch({
      type: 'extras/saveHealth',
      health: { answers: kept, allergy: askedAllergy ? allergy : '', reaction: askedReaction ? reaction : '' },
    });
    onClose();
  };

  return (
    <>
      {shell?.titlesSubViews ? null : (
        <Heading className="oc-h2" tabIndex={-1} ref={heading}>
          {t('extras.health.title')}
        </Heading>
      )}
      <p className="oc-lead">{t('extras.health.lead')}</p>
      <p className="oc-small">
        {child || !self ? t('extras.health.reassure.child', { name }) : t('extras.health.reassure')}
      </p>
      <p className="oc-small">{t('extras.health.privacy', { pharmacy })}</p>
      {questions.map((question, index) => {
        const answer = answers[question.id];
        return (
          <div id={`question-${question.id}`} key={question.id}>
            <Question
              number={index + 1}
              text={t(questionKey(question, !self && !child), { name })}
              value={answer}
              error={tried && answer === undefined ? t('error.healthUnanswered') : undefined}
              onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))}
            >
              {question.followUp === 'allergy' && answer === 'yes' ? (
                <Field
                  label={t('extras.health.allergy')}
                  autoComplete="off"
                  value={allergy}
                  onChange={(event) => setAllergy(event.target.value)}
                />
              ) : null}
              {question.followUp === 'reaction' && answer === 'yes' ? (
                <>
                  <Field
                    label={t('extras.health.reaction')}
                    autoComplete="off"
                    value={reaction}
                    onChange={(event) => setReaction(event.target.value)}
                  />
                  <Note>{t('extras.health.reactionNote')}</Note>
                </>
              ) : null}
            </Question>
          </div>
        );
      })}
      <Actions>
        {shell?.onBack ? <Button onClick={onClose}>{t('common.back')}</Button> : null}
        <Button variant="primary" grow onClick={save}>
          {t('extras.health.save')}
        </Button>
      </Actions>
    </>
  );
}

// --- The section ---------------------------------------------------------------

/** "Why we ask" for Save time at the clinic. */
export function ExtrasWhy() {
  const { t } = useI18n();
  const { state } = useSignup();
  const self = state.draft.forWhom === 'self';
  const name = patientCallName(state.draft) || t('patient.emailOwner.patientNoName');
  return (
    <ReasonList
      items={[
        { field: t('extras.health.title'), reason: t('reason.extras.health') },
        {
          field: t('patient.review.address'),
          reason: self ? t('reason.extras.address') : t('reason.extras.address.other', { name }),
        },
        { field: t('extras.phone'), reason: t('reason.extras.phone') },
        { field: t('extras.reminders.title'), reason: t('reason.extras.reminders') },
        {
          field: t('race.label'),
          reason: self ? t('reason.patient.race') : t('reason.patient.race.other', { name }),
        },
      ]}
    />
  );
}

/**
 * Save time at the clinic (SPEC 5.6, 10.1 item 16, Hailey review Dec 2026). Everything is on
 * view: the health questions in a highlighted block that opens their own view, then home
 * address (required when insurance is billed), phone number, one reminder question, and
 * race and ethnicity. "Continue to sign" and "Skip for now" have the same size.
 */
export function ExtrasSection() {
  const { t } = useI18n();
  const { state, dispatch } = useSignup();
  const shell = useContext(ShellActionsContext);
  const Heading = useSubHeading();
  const [search, setSearch] = useSearchParams();
  const [tried, setTried] = useState(false);

  const { draft } = state;
  const { extras } = draft;
  const self = draft.forWhom === 'self';
  const name = patientCallName(draft);
  const pharmacy = state.clinic?.pharmacy.name ?? '';
  const facility = state.clinic?.facility ?? '';
  const required = addressRequired(state);
  const household = draft.household;

  const textChosen = extras.reminder === 'text' || extras.reminder === 'both';
  const errors = {
    phone: !isFilled(extras.phone) || isUsPhone(extras.phone) ? null : t('error.phone'),
    reminder: remindersValid(state) ? null : t('extras.reminder.noPhone'),
  };
  const validation = useValidation(errors);

  if (search.get('view') === 'health') {
    return (
      <HealthQuestions
        onClose={() => {
          setSearch({});
          focusSoon(HEALTH_HEAD);
        }}
      />
    );
  }

  const update = (patch: Partial<Omit<Extras, 'health' | 'skipped'>>) =>
    dispatch({ type: 'extras/update', patch });

  const flagged = healthFlagged(state);
  const unanswered = healthUnanswered(state);
  const healthStatus = !extras.health.saved
    ? t('extras.health.notStarted')
    : unanswered > 0
      ? null
      : flagged === 0
      ? t('extras.health.savedNone')
      : flagged === 1
        ? t('extras.health.savedOne')
        : t('extras.health.savedSome', { count: flagged });

  const toggleRace = (id: string, checked: boolean) => {
    // "Prefer not to say" stands alone.
    if (id === 'prefer-not') return update({ race: checked ? ['prefer-not'] : [] });
    const others = extras.race.filter((item) => item !== 'prefer-not' && item !== id);
    return update({ race: checked ? [...others, id] : others });
  };

  return (
    <>
      <p className="oc-lead">{t('extras.lead')}</p>

      <div className="oc-card oc-card--tint">
        <Heading className="oc-h2">{t('extras.health.title')}</Heading>
        <div className="oc-stack oc-stack--tight">
          <p className="oc-small">{t('extras.health.text')}</p>
          <p className="oc-small">{t('extras.health.privacy', { pharmacy })}</p>
        </div>
        {healthStatus ? (
          <p className="oc-small">
            <strong>{healthStatus}</strong>
          </p>
        ) : (
          // Questions added after saving (other vaccines, or "I'm not sure") must stand out.
          <Note warn>
            {unanswered === 1 ? t('extras.health.newOne') : t('extras.health.newSome', { count: unanswered })}
          </Note>
        )}
        <Button
          variant={unanswered > 0 ? 'primary' : 'link'}
          id={HEALTH_HEAD}
          onClick={() => setSearch({ view: 'health' })}
        >
          {unanswered > 0
            ? t('extras.health.answerNew')
            : extras.health.saved
              ? t('extras.health.change')
              : t('extras.health.open')}
        </Button>
      </div>

      {/* Required when insurance is billed: then it is asked in Insurance, and this section
          holds only optional details (Dec 2026 review). */}
      {required ? null : (
        <>
          <hr className="oc-divider" />
          <Heading className="oc-h2">
            {self ? t('extras.address.title.self') : t('extras.address.title', { name })}
            {' '}
            <span className="oc-optional">{t('field.optional')}</span>
          </Heading>
          <HomeAddress showErrors={tried} required={false} />
        </>
      )}

      <hr className="oc-divider" />
      {household && isFilled(household.phone) && !isFilled(extras.phone) ? (
        <Button variant="link" onClick={() => update({ phone: household.phone })}>
          {t('household.samePhone', { name: household.name })}
        </Button>
      ) : null}
      <Field
        id={IDS.phone}
        label={t('extras.phone')}
        optional
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        value={extras.phone}
        hint={self ? t('extras.phoneHint.self') : t('extras.phoneHint', { name })}
        error={validation.shown('phone')}
        onChange={(event) => update({ phone: event.target.value })}
        onBlur={() => validation.touch('phone')}
      />

      <hr className="oc-divider" />
      <fieldset className="oc-fieldset">
        <legend className="oc-label">{t('extras.reminders.legend')}</legend>
        <div className="oc-choices">
          {REMINDERS.map((option) => (
            <Choice
              key={option.value}
              kind="radio"
              name="reminder"
              title={t(option.label)}
              checked={extras.reminder === option.value}
              onChange={() => update({ reminder: option.value })}
            />
          ))}
        </div>
      </fieldset>
      {extras.reminder === 'email' || extras.reminder === 'both' ? (
        <p className="oc-small">{t('extras.reminder.emailTo', { email: draft.patient.email.trim() })}</p>
      ) : null}
      {textChosen ? (
        <p className="oc-small">
          {t('extras.reminder.textConsent', { pharmacy, facility, phone: reminderPhone(state) || t('extras.phone') })}
        </p>
      ) : null}
      {validation.shown('reminder') ? (
        <Note error id={IDS.reminder}>
          {errors.reminder}
        </Note>
      ) : null}

      <hr className="oc-divider" />
      <fieldset className="oc-fieldset">
        <legend className="oc-label">{t('extras.race')}</legend>
        <span className="oc-hint">{self ? t('reason.patient.race') : t('reason.patient.race.other', { name })}</span>
        {RACE_OPTIONS.map((option) => (
          <Choice
            key={option.id}
            kind="checkbox"
            title={t(option.label)}
            checked={extras.race.includes(option.id)}
            onChange={(checked) => toggleRace(option.id, checked)}
          />
        ))}
      </fieldset>
      <fieldset className="oc-fieldset">
        <legend className="oc-label">
          {self ? t('extras.ethnicity') : t('extras.ethnicity.other', { name })}
        </legend>
        {ETHNICITY_OPTIONS.map((option) => (
          <Choice
            key={option.id}
            kind="radio"
            name="ethnicity"
            title={t(option.label)}
            checked={extras.ethnicity === option.id}
            onChange={() => update({ ethnicity: option.id })}
          />
        ))}
      </fieldset>

      <SectionActions
        label={t('extras.continue')}
        beforeContinue={() => {
          setTried(true);
          if (!validation.validate({ phone: IDS.phone, reminder: IDS.phone })) return false;
          // A required address belongs to Insurance; here a typed one only has to be complete.
          const typed = !required && extras.address?.kind === 'entered' ? extras.address : null;
          const gap = typed ? firstAddressGap(typed) : null;
          if (gap) {
            focusSoon(gap);
            return false;
          }
          return true;
        }}
      />
      {shell ? (
        <Button
          onClick={() => {
            // Moves on like Continue, then records that the optional details were skipped.
            shell.onContinue();
            dispatch({ type: 'extras/skip' });
          }}
        >
          {t('extras.skip')}
        </Button>
      ) : null}
    </>
  );
}
