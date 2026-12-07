import { Actions, Button, Card, Note, ReasonList, useSubHeading } from '../components';
import { useI18n } from '../i18n';
import { emptyHelper, helperFullName, patientCallName, useSignup } from '../state';
import { focusSoon } from './focusSoon';
import { SectionActions } from './SectionActions';
import { useHelperForm } from './useHelperForm';

/** "Why we ask" for the Your details section. */
export function HelperWhy() {
  const { t } = useI18n();
  const { state } = useSignup();
  const name = patientCallName(state.draft) || t('patient.emailOwner.patientNoName');
  return (
    <ReasonList
      items={[
        { field: t('helper.name'), reason: t('reason.helper.name') },
        { field: t('helper.relationshipNoName'), reason: t('reason.helper.relationship', { name }) },
        { field: t('helper.phone'), reason: t('reason.helper.phone', { name }) },
      ]}
    />
  );
}

/**
 * Your details (SPEC 5.5): who is signing up the patient. The wording stays neutral,
 * because the helper is not always a parent, and "Other" opens a free-text field.
 */
export function HelperSection() {
  const { t } = useI18n();
  const { state, dispatch } = useSignup();
  const { helper, helperReuse } = state.draft;
  const name = patientCallName(state.draft);
  const Heading = useSubHeading();
  const { fields, errors, validation, ids: IDS } = useHelperForm();

  // Details from an earlier sign-up are reused only once the person confirms who they are.
  if (helperReuse === 'ask') {
    return (
      <>
        <Card gap>
          <Heading className="oc-h2" id="helper-reuse" tabIndex={-1}>
            {t('helper.reuse.title', { name: helperFullName(helper) })}
          </Heading>
          <p className="oc-small">{t('helper.reuse.text')}</p>
          <Actions>
            <Button
              variant="primary"
              grow
              onClick={() => {
                dispatch({ type: 'draft/update', patch: { helperReuse: 'confirmed' } });
                focusSoon(IDS.firstName);
              }}
            >
              {t('helper.reuse.yes')}
            </Button>
            <Button
              grow
              onClick={() => {
                dispatch({ type: 'helper/update', patch: emptyHelper() });
                dispatch({ type: 'draft/update', patch: { helperReuse: null } });
                focusSoon(IDS.firstName);
              }}
            >
              {t('helper.reuse.no')}
            </Button>
          </Actions>
        </Card>
        {validation.shown('reuse') ? <Note error>{errors.reuse}</Note> : null}
        <SectionActions beforeContinue={() => validation.validate({ reuse: 'helper-reuse' })} />
      </>
    );
  }

  return (
    <>
      <p className="oc-lead">{name ? t('helper.lead', { name }) : t('helper.leadNoName')}</p>
      {fields}
      <SectionActions beforeContinue={() => validation.validate(IDS)} />
    </>
  );
}
