import { Field, SelectField } from '../components';
import { canConsentFor, relationshipsFor } from '../data/relationships';
import { useI18n } from '../i18n';
import { capitalizeFirst, fieldRules, isFilled, isName, isUsPhone, patientCallName, useSignup } from '../state';
import type { Helper } from '../types';
import { useValidation } from './useValidation';

const IDS = {
  firstName: 'helper-first-name',
  lastName: 'helper-last-name',
  relationship: 'helper-relationship',
  relationshipOther: 'helper-relationship-other',
  phone: 'helper-phone',
} as const;

function nameError(value: string, missing: string, invalid: string): string | null {
  if (!isFilled(value)) return missing;
  return isName(value) ? null : invalid;
}

/**
 * The fields of "Your details", with their checks. Used by the section and, when someone who
 * chose "Myself" says at signing that they sign as the patient's legal guardian or
 * representative, inside the Sign section (Dec 2026 review).
 */
export function useHelperForm() {
  const { t } = useI18n();
  const { state, dispatch } = useSignup();
  const { helper, helperReuse } = state.draft;
  const name = patientCallName(state.draft);
  const nameOrPatient = name || t('patient.emailOwner.patientNoName');
  const update = (patch: Partial<Helper>) => dispatch({ type: 'helper/update', patch });
  // Under 18, only a parent or legal guardian may sign up the patient (Hailey review).
  const minor = fieldRules(state).requiresHelper;
  const choices = relationshipsFor(minor);

  const errors = {
    reuse: helperReuse === 'ask' ? t('error.helperReuse') : null,
    firstName: nameError(helper.firstName, t('error.helperFirstName'), t('error.name')),
    lastName: nameError(helper.lastName, t('error.helperLastName'), t('error.name')),
    relationship: !helper.relationship
      ? t('error.relationship', { name: nameOrPatient })
      : minor && !canConsentFor(helper.relationship, true)
        ? t('error.relationshipMinor')
        : null,
    relationshipOther:
      helper.relationship !== 'other' || isFilled(helper.relationshipOther)
        ? null
        : t('error.relationshipOther', { name: nameOrPatient }),
    phone: isUsPhone(helper.phone) ? null : t('error.phone'),
  };
  const validation = useValidation(errors);

  const fields = (
    <>
      <div className="oc-grid">
        <Field
          id={IDS.firstName}
          label={t('helper.firstName')}
          autoComplete="given-name"
          autoCapitalize="words"
          value={helper.firstName}
          error={validation.shown('firstName')}
          onChange={(event) => update({ firstName: capitalizeFirst(event.target.value) })}
          onBlur={() => validation.touch('firstName')}
        />
        <Field
          id={IDS.lastName}
          label={t('helper.lastName')}
          autoComplete="family-name"
          autoCapitalize="words"
          value={helper.lastName}
          error={validation.shown('lastName')}
          onChange={(event) => update({ lastName: capitalizeFirst(event.target.value) })}
          onBlur={() => validation.touch('lastName')}
        />
      </div>
      <SelectField
        id={IDS.relationship}
        label={name ? t('helper.relationship', { name }) : t('helper.relationshipNoName')}
        value={helper.relationship ?? ''}
        error={validation.shown('relationship')}
        onChange={(event) =>
          update({ relationship: choices.find((item) => item.id === event.target.value)?.id ?? null })
        }
        onBlur={() => validation.touch('relationship')}
      >
        <option value="" disabled>
          {t('helper.relationshipChoose')}
        </option>
        {choices.map((item) => (
          <option key={item.id} value={item.id}>
            {t(item.label)}
          </option>
        ))}
      </SelectField>
      {helper.relationship === 'other' ? (
        <Field
          id={IDS.relationshipOther}
          label={t('helper.relationshipOther')}
          autoComplete="off"
          value={helper.relationshipOther}
          error={validation.shown('relationshipOther')}
          onChange={(event) => update({ relationshipOther: event.target.value })}
          onBlur={() => validation.touch('relationshipOther')}
        />
      ) : null}
      <Field
        id={IDS.phone}
        label={t('helper.phone')}
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        value={helper.phone}
        error={validation.shown('phone')}
        onChange={(event) => update({ phone: event.target.value })}
        onBlur={() => validation.touch('phone')}
      />
    </>
  );

  return { fields, errors, validation, ids: IDS };
}
