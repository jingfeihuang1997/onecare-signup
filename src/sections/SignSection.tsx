import { useContext, useEffect, useState, type ReactNode } from 'react';
import {
  Button,
  Choice,
  Field,
  Note,
  ReasonList,
  Segmented,
  SignatureBox,
  SignaturePad,
  Suggestion,
  useSubHeading,
} from '../components';
import { canConsentFor } from '../data/relationships';
import { ONE_CARE } from '../data/vaccineInfo';
import { useI18n, type StringKey } from '../i18n';
import { useServices } from '../services';
import {
  buildSignature,
  capitalizeFirst,
  fieldRules,
  hasHelper,
  helperFullName,
  isSectionValid,
  missingSections,
  nameSuggestion,
  patientCallName,
  patientFullName,
  relationshipLabel,
  sameName,
  signerFullName,
  useSignup,
} from '../state';
import type { SectionId, SignerRole, SignState } from '../types';
import { focusSoon } from './focusSoon';
import { useHelperForm } from './useHelperForm';
import { SectionActions } from './SectionActions';
import { ShellActionsContext } from './shellActions';
import { NewTabLink, VisList } from './VisList';

const NAME_ID = 'sign-signer-name';
const BLOCKERS = 'sign-blockers';

/** "Why we ask" for Consent and signature. */
export function SignWhy() {
  const { t } = useI18n();
  return (
    <ReasonList
      items={[
        { field: t('sign.who'), reason: t('reason.sign.signer') },
        { field: t('sign.signature'), reason: t('reason.sign.signature') },
        { field: t('sign.pharmacyConsent'), reason: t('reason.sign.pharmacyConsent') },
        { field: t('sign.onecareConsent'), reason: t('reason.sign.onecareConsent') },
      ]}
    />
  );
}

/**
 * Consent and signature (SPEC 5.7, Hailey review and Dec 2026 review).
 *
 * Who signs: an adult patient signs for themselves; for a patient under 18 the parent or legal
 * guardian signs; someone else may sign for an adult only as legal guardian or representative.
 * "Who is signing?" is always asked for an adult, so a person who is not the patient says so
 * here. Someone who chose "Myself" and now says they are the guardian gets "Your details" added,
 * with its fields shown right here. Someone helping an adult who is not their legal guardian
 * is told, before pressing anything, that the patient has to sign, with a link back to their
 * details.
 *
 * The typed name must match the signer's name on file; a near miss offers "Did you mean …?".
 * The signature is typed by default, or drawn. Sign up stays disabled, with a list of what is
 * still needed, until everything is in place.
 */
export function SignSection() {
  const { t } = useI18n();
  const { state, dispatch, config } = useSignup();
  const services = useServices();
  const shell = useContext(ShellActionsContext);
  const Heading = useSubHeading();
  const helperForm = useHelperForm();

  const { draft } = state;
  const { sign, helper } = draft;
  const self = draft.forWhom === 'self';
  const helperPath = hasHelper(state);
  const { requiresHelper } = fieldRules(state);
  const name = patientCallName(draft);
  const patientName = patientFullName(draft);
  const helperName = helperFullName(helper);
  const pharmacy = state.clinic?.pharmacy.name ?? '';
  const phone = state.clinic?.pharmacy.phone ?? '';
  const facility = state.clinic?.facility ?? '';

  const [nameTouched, setNameTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const update = (patch: Partial<SignState>) => dispatch({ type: 'sign/update', patch });

  // Only one person can sign: someone signing up themselves (until they say otherwise), or
  // the parent or guardian of a patient under 18. Then the choice is made for them.
  const onlyRole: SignerRole | null = requiresHelper ? 'helper' : self ? 'patient' : null;
  useEffect(() => {
    if (onlyRole && sign.signerRole === null) {
      dispatch({ type: 'sign/update', patch: { signerRole: onlyRole, signerName: '' } });
    }
  }, [onlyRole, sign.signerRole, dispatch]);

  const role = sign.signerRole;
  const expectedName = role ? signerFullName(state, role) : '';
  const signingForOther = role === 'helper';
  const helperDetailsDone = isSectionValid(state, 'helper', config);

  // The helper's authority, in the words of box 1.
  const roleKey: StringKey =
    helper.relationship === 'parent'
      ? 'sign.role.parent'
      : requiresHelper
        ? 'sign.role.guardian'
        : 'sign.role.representative';
  const billed = draft.insurance.has === 'yes';
  const visShown = draft.vaccines.selections.length > 0;
  // Box 1 opens with who is signing (in bold), then the consent, billing only when insured.
  const identity = signingForOther
    ? t('sign.identity.other', { helper: helperName || t('sign.yourNameBlank'), patient: patientName, role: t(roleKey) })
    : t('sign.identity.self', { patient: patientName });
  const consent = [
    signingForOther
      ? t('sign.box1.other', { patient: patientName, pharmacy, facility })
      : t('sign.box1.self', { pharmacy, facility }),
    // Says the sheets were received only when they are listed on this page.
    visShown ? t('sign.visShown') : t('sign.visLater'),
    billed
      ? signingForOther
        ? t('sign.billing.other', { pharmacy, patient: patientName })
        : t('sign.billing.self', { pharmacy })
      : null,
    t('sign.changeMind'),
  ]
    .filter(Boolean)
    .join(' ');
  const box1 = `${identity} ${consent}`;

  const missing = missingSections(state, config);
  const nameMissing = sign.signerName.trim() === '';
  const nameMatches = role !== null && sameName(sign.signerName, expectedName);
  const suggestion = role && !nameMissing && !nameMatches ? nameSuggestion(sign.signerName, expectedName) : null;
  const drawingMissing = sign.method === 'drawn' && sign.drawing === null;
  const boxesTicked = sign.pharmacyConsent && sign.onecareConsent;
  // A helper for an adult who is not their legal guardian or representative cannot sign.
  const helperNotGuardian = role === 'helper' && !requiresHelper && helper.relationship !== null && !canConsentFor(helper.relationship, false);

  // Everything still needed, in the order it appears. Sign up stays disabled until it is empty.
  const blockers: ReactNode[] = [];
  const sectionLink = (section: SectionId) =>
    shell?.openSection ? (
      <button type="button" className="oc-inline-link" onClick={() => shell.openSection?.(section)}>
        {t(`section.${section}`)}
      </button>
    ) : (
      t(`section.${section}`)
    );
  // "Your details" filled in here is not a section (see sectionList): it has its own line below.
  const sectionsMissing = missing;
  if (sectionsMissing.length > 0) {
    const [lead = '', tail = ''] = t('sign.need.sections', { sections: '\u0000' }).split('\u0000');
    blockers.push(
      <>
        {lead}
        {sectionsMissing.map((section, index) => (
          <span key={section}>
            {index > 0 ? t('common.separator') : null}
            {sectionLink(section)}
          </span>
        ))}
        {tail}
      </>,
    );
  }
  if (role === null) blockers.push(t('sign.need.who'));
  if (helperNotGuardian) blockers.push(t('sign.need.guardian', { name }));
  if (role === 'helper' && sign.fromSelf && !helperDetailsDone) blockers.push(t('sign.need.yourDetails'));
  // Until the signer's name is known, the line about their details stands in for this one.
  if (role !== null && expectedName !== '' && !nameMatches) blockers.push(t('sign.need.name', { name: expectedName }));
  if (drawingMissing) blockers.push(t('sign.need.drawing'));
  if (!boxesTicked) blockers.push(t('sign.need.boxes'));
  const ready = blockers.length === 0;

  const submit = async (): Promise<boolean> => {
    setFailed(false);
    if (!ready) return false;
    const signature = buildSignature(draft, {
      now: new Date(),
      userAgent: navigator.userAgent,
      consentVersion: config.consentVersion,
      consentText: box1,
      termsVersion: ONE_CARE.termsVersion,
    });
    if (!signature) return false;
    setSending(true);
    try {
      const { confirmationId } = await services.submitSignup({ ...draft, signature });
      dispatch({ type: 'submitted', signature, confirmationId });
      return true;
    } catch {
      setFailed(true);
      return false;
    } finally {
      setSending(false);
    }
  };

  const chooseRole = (next: SignerRole) => {
    setNameTouched(false);
    if (next === 'helper' && self) dispatch({ type: 'sign/guardianSigns' });
    else if (next === 'patient' && sign.fromSelf) dispatch({ type: 'sign/patientSigns' });
    else update({ signerRole: next, signerName: '', drawing: null });
  };

  // --- Who is signing -----------------------------------------------------------
  let who: ReactNode;
  if (requiresHelper) {
    // Under 18: the parent or legal guardian given in "Your details" signs.
    who = (
      <div className="oc-stack oc-stack--tight">
        <p className="oc-label">{t('sign.who')}</p>
        <p className="oc-q__text">
          {helperName && helper.relationship
            ? t('sign.minorSigner', { helper: helperName, name, role: relationshipLabel(helper, t).toLocaleLowerCase() })
            : t('sign.minorSignerNoName', { name })}
        </p>
        <p className="oc-hint">{t('sign.minorWho', { name })}</p>
        {shell?.openSection ? (
          <Button variant="link" onClick={() => shell.openSection?.('helper')}>
            {t('sign.changeDetails')}
          </Button>
        ) : null}
      </div>
    );
  } else {
    const helperTitle = self || sign.fromSelf
      ? t('sign.who.guardian.self', { name })
      : t('sign.who.guardian', { helper: helperName || t('sign.who.me'), name });
    who = (
      <fieldset className="oc-fieldset">
        <legend className="oc-label">{t('sign.who')}</legend>
        <span className="oc-hint">{t('sign.whoHint', { name })}</span>
        <Choice
          kind="radio"
          name="signer"
          title={self ? t('sign.who.patient.self', { patient: patientName }) : t('sign.who.patient', { patient: patientName })}
          sub={self ? t('sign.who.patientSub.self') : t('sign.who.patientSub', { name })}
          checked={role === 'patient'}
          onChange={() => chooseRole('patient')}
        />
        <Choice
          kind="radio"
          name="signer"
          title={helperTitle}
          sub={t('sign.who.guardianSub', { name })}
          checked={role === 'helper'}
          onChange={() => chooseRole('helper')}
        />
      </fieldset>
    );
  }

  return (
    <>
      <p className="oc-lead">{t('sign.lead')}</p>
      {shell?.reviewList}

      {who}

      {/* Said before Sign up is pressed: who has to be holding the device. */}
      {role === 'patient' && helperPath ? <Note>{t('sign.handOver', { name })}</Note> : null}
      {helperNotGuardian ? (
        <Note warn>
          {/* The option label sits mid-sentence here, so it is lowercased. */}
          {t('sign.notGuardian', { name, relationship: relationshipLabel(helper, t).toLocaleLowerCase() })}{' '}
          {/* Details given here are changed here; otherwise the link opens Your details. */}
          {sign.fromSelf || shell?.openSection ? (
            <button
              type="button"
              className="oc-inline-link"
              onClick={() =>
                sign.fromSelf ? focusSoon(helperForm.ids.relationship) : shell?.openSection?.('helper')
              }
            >
              {t('sign.changeRelationship')}
            </button>
          ) : null}
        </Note>
      ) : null}
      {/* Someone who chose "Myself" and signs as guardian adds their details here. */}
      {role === 'helper' && sign.fromSelf ? (
        <section className="oc-card oc-card--gap" aria-labelledby="sign-your-details">
          <Heading className="oc-h2" id="sign-your-details">
            {t('section.helper')}
          </Heading>
          <p className="oc-small">{t('sign.yourDetailsLead', { name })}</p>
          {helperForm.fields}
        </section>
      ) : null}

      {visShown ? (
        <section className="oc-stack oc-stack--tight">
          <Heading className="oc-h2">{t('sign.vis.title')}</Heading>
          <p className="oc-small">{t('sign.vis.lead')}</p>
          <VisList vaccines={draft.vaccines.selections.map((selection) => selection.vaccineId)} />
        </section>
      ) : null}

      <Choice
        kind="checkbox"
        top
        title={t('sign.pharmacyConsent')}
        checked={sign.pharmacyConsent}
        onChange={(pharmacyConsent) => update({ pharmacyConsent })}
      >
        <strong>{identity}</strong> {consent}
      </Choice>

      <div className="oc-stack oc-stack--xs">
        <Choice
          kind="checkbox"
          top
          title={t('sign.onecareConsent')}
          checked={sign.onecareConsent}
          onChange={(onecareConsent) => update({ onecareConsent })}
        >
          {t('sign.box2')}
        </Choice>
        {/* Links sit under the box, not inside its text, so following one does not tick it. */}
        <p className="oc-small">
          <NewTabLink href={ONE_CARE.terms}>{t('sign.terms')}</NewTabLink>
          {t('common.separator')}
          <NewTabLink href={ONE_CARE.trustCenter}>{t('sign.privacy')}</NewTabLink>
        </p>
      </div>

      {role !== null ? (
        <>
          <Field
            id={NAME_ID}
            label={signingForOther || self ? t('sign.signerName') : t('sign.signerName.patient', { name })}
            autoComplete="name"
            autoCapitalize="words"
            value={sign.signerName}
            hint={expectedName ? t('sign.signerNameHint', { name: expectedName }) : undefined}
            error={
              nameTouched && !nameMissing && !nameMatches && !suggestion
                ? t('error.signerMismatch', { name: expectedName })
                : undefined
            }
            after={
              suggestion ? (
                <Suggestion
                  value={suggestion}
                  onReplace={() => {
                    update({ signerName: suggestion });
                    focusSoon(NAME_ID);
                  }}
                />
              ) : null
            }
            onChange={(event) => update({ signerName: capitalizeFirst(event.target.value) })}
            onBlur={() => setNameTouched(true)}
          />
          <div className="oc-stack oc-stack--tight">
            <Segmented<SignState['method']>
              label={t('sign.method')}
              value={sign.method}
              onChange={(method) => update({ method, drawing: null })}
              options={[
                { value: 'typed', label: t('sign.method.typed') },
                { value: 'drawn', label: t('sign.method.drawn') },
              ]}
            />
            {sign.method === 'typed' ? (
              <SignatureBox name={sign.signerName} />
            ) : (
              <SignaturePad
                label={t('sign.drawArea')}
                clearLabel={t('sign.clear')}
                drawnLabel={t('sign.drawn')}
                value={sign.drawing}
                onChange={(drawing) => update({ drawing })}
              />
            )}
          </div>
        </>
      ) : null}

      <div className="oc-stack oc-stack--tight">
        <p className="oc-small">{sign.method === 'drawn' ? t('sign.esign.drawn') : t('sign.esign')}</p>
        <p className="oc-small">{t('sign.expect')}</p>
      </div>

      <div aria-live="polite" className="oc-stack oc-stack--tight">
        {!ready ? (
          <Note error id={BLOCKERS}>
            <div className="oc-stack oc-stack--xs">
              <strong>{t('sign.need.title')}</strong>
              <ul className="oc-list">
                {blockers.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </Note>
        ) : null}
        {failed ? <Note error>{t('error.submit', { pharmacy, phone })}</Note> : null}
      </div>
      <SectionActions beforeContinue={submit} busy={sending} disabled={!ready} describedBy={ready ? undefined : BLOCKERS} />
    </>
  );
}
