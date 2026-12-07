import { useState } from 'react';
import { Button, Card, ReviewList, useSubHeading } from '../components';
import { HANDOUTS } from '../data/vaccineInfo';
import { getVaccine } from '../data/vaccines';
import { useI18n, type StringKey } from '../i18n';
import { buildCalendarFile, fieldRules, patientCallName, patientFullName, stillOpen, useSignup } from '../state';
import type { ExtrasItem, SignupDraft, VaccineId } from '../types';
import { focusSoon } from './focusSoon';
import { useClinicText } from './useClinicText';
import { NewTabLink, VisList } from './VisList';

const OPEN_ROWS: Record<ExtrasItem, { label: StringKey; value: StringKey }> = {
  health: { label: 'extras.health.title', value: 'done.open.health' },
  address: { label: 'patient.review.address', value: 'extras.address.todo' },
  reminders: { label: 'extras.reminders.title', value: 'extras.reminder.email' },
};

const BRING: readonly StringKey[] = ['done.bring.id', 'done.bring.cards', 'done.bring.top'];

/** The vaccines of a sign-up, one per line: "Flu", then the product or "pharmacist will confirm". */
export function VaccinesRequested({ draft }: { draft: SignupDraft }) {
  const { t } = useI18n();
  const lines = draft.vaccines.selections
    .map((selection) => ({ selection, vaccine: getVaccine(selection.vaccineId) }))
    .sort((a, b) => a.vaccine.displayOrder - b.vaccine.displayOrder);
  if (lines.length === 0) return <span>{t('done.vaccinesNotSure')}</span>;
  return (
    <>
      {lines.map(({ selection, vaccine }) => {
        const choice = selection.product;
        const product =
          choice?.kind === 'product'
            ? vaccine.products.find((item) => item.id === choice.productId)?.name
            : undefined;
        return (
          <span key={vaccine.id}>
            <strong>{t(`vaccine.${vaccine.id}.short`)}</strong>
            {t('common.separator')}
            {product ?? t('done.pharmacistConfirms')}
          </span>
        );
      })}
    </>
  );
}

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

interface DoneSectionProps {
  /** "Sign up another person": the shell goes back to its Start screen. */
  onAnother: () => void;
  /** A "Still open" row was tapped: the shell opens the optional section. */
  onOpenExtras: () => void;
}

/**
 * Done (SPEC 5.8, Hailey review Dec 2026), below the confirmation each shell draws in its
 * own way: what to bring, how to cancel or change, the Vaccine Information Statements (and
 * "After the Shots" for children), add to calendar, add another family member, what is
 * still open, and the device-memory notice.
 */
export function DoneSection({ onAnother, onOpenExtras }: DoneSectionProps) {
  const { t } = useI18n();
  const { state, dispatch, memory } = useSignup();
  const clinic = useClinicText();
  const Heading = useSubHeading();
  const [forgotten, setForgotten] = useState(false);
  const { draft } = state;
  const open = stillOpen(state);
  const { requiresHelper } = fieldRules(state);
  const phone = state.clinic?.pharmacy.phone ?? '';
  const picked = draft.vaccines.selections.map((selection) => selection.vaccineId);
  const later = (Object.keys(draft.vaccines.decisions) as VaccineId[]).map((id) => t(`vaccine.${id}.short`));
  const confirmation = draft.confirmationId ?? '';
  // No cards to bring when the person said there is no insurance. "Not sure" keeps them:
  // the pharmacist checks the coverage at the clinic.
  const noCards = draft.insurance.has === 'no';
  const bring = noCards ? BRING.filter((item) => item !== 'done.bring.cards') : BRING;
  // "After the Shots" (P4015) is for patients under 18.
  const afterShots = requiresHelper ? (
    <p className="oc-small">
      <NewTabLink href={HANDOUTS.afterShots}>{t('done.afterShots')}</NewTabLink>
    </p>
  ) : null;

  const addToCalendar = () => {
    if (!state.clinic || !clinic) return;
    const vaccines = picked.map((id) => t(`vaccine.${id}.short`)).join(', ');
    download(
      'vaccination-clinic.ics',
      buildCalendarFile({
        clinic: state.clinic,
        title: t('done.calendarTitle', { pharmacy: clinic.pharmacy }),
        description: [
          t('done.calendar.for', { name: patientFullName(draft) }),
          vaccines ? t('done.calendar.vaccines', { vaccines }) : t('done.vaccinesNotSure'),
          t('done.calendar.confirmation', { id: confirmation }),
          t('done.calendar.phone', { phone }),
          noCards ? t('done.calendar.bringNoCards') : t('done.calendar.bring'),
        ].join('\n'),
        alarm: t('done.calendar.alarm'),
        uid: draft.confirmationId ?? draft.id,
        now: new Date(),
      }),
    );
  };

  const another = (family: boolean) => {
    dispatch({ type: 'draft/another', family });
    onAnother();
  };

  return (
    <>
      {draft.confirmationId ? (
        <p className="oc-small">{t('done.confirmation', { id: draft.confirmationId })}</p>
      ) : null}

      <Card gap>
        <Heading className="oc-h2">{t('done.bring.title')}</Heading>
        <ul className="oc-list">
          {bring.map((item) => (
            <li key={item}>{t(item)}</li>
          ))}
        </ul>
        <p className="oc-small">{t('done.change', { pharmacy: clinic?.pharmacy ?? '', phone, id: confirmation })}</p>
      </Card>

      {picked.length > 0 ? (
        <Card gap>
          <Heading className="oc-h2">{t('sign.vis.title')}</Heading>
          <VisList vaccines={picked} />
          {afterShots}
        </Card>
      ) : (
        // "Not sure" still ends in shots for a child, so the sheet is still given.
        afterShots
      )}
      {later.length > 0 ? <p className="oc-small">{t('done.decided', { vaccines: later.join(', ') })}</p> : null}

      <Button icon="calendar" onClick={addToCalendar}>
        {t('done.calendar')}
      </Button>
      <Button icon="plus" onClick={() => another(true)}>
        {t('done.family')}
      </Button>
      <Button onClick={() => another(false)}>{t('done.another')}</Button>

      {open.length > 0 ? (
        <Card gap>
          <Heading className="oc-h2">{t('done.stillOpen')}</Heading>
          <p className="oc-small">{t('done.stillOpenText')}</p>
          <ReviewList
            rows={open.map((item) => ({
              id: item,
              label: t(OPEN_ROWS[item].label, { name: patientCallName(draft) }),
              value: t(OPEN_ROWS[item].value),
              onClick: onOpenExtras,
            }))}
          />
        </Card>
      ) : null}
      {memory.enabled && draft.saveOnDevice ? (
        <Card>
          {forgotten ? (
            <p className="oc-small" id="done-forgotten" tabIndex={-1}>
              {t('done.forgotten')}
            </p>
          ) : (
            <>
              <p className="oc-small">{t('done.saved')}</p>
              <Button
                variant="tertiary"
                onClick={() => {
                  memory.forget();
                  setForgotten(true);
                  // The button is gone: move focus to the line that replaces it.
                  focusSoon('done-forgotten');
                }}
              >
                {t('welcome.forget')}
              </Button>
            </>
          )}
        </Card>
      ) : null}
    </>
  );
}
