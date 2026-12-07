import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Button, CameraView, Choice, Disclosure, Field, Note, ReasonList, SampleCard, useSubHeading } from '../components';
import { sampleCardImage } from '../data/sampleCards';
import { useI18n, type StringKey } from '../i18n';
import { useServices } from '../services';
import {
  addressRequired,
  fieldRules,
  formatMedicareNumber,
  isFilled,
  isMedicareNumber,
  isRxBin,
  isSectionValid,
  isSsnLast4,
  needsPartD,
  patientCallName,
  useSignup,
} from '../state';
import type { CardFieldName, CardFields, CardSide, InsuranceAnswer, InsuranceKind, PartDCard } from '../types';
import { focusSoon } from './focusSoon';
import { ADDRESS_IDS, firstAddressGap } from './addressIds';
import { HomeAddress } from './HomeAddress';
import { SectionActions } from './SectionActions';
import { useValidation } from './useValidation';

/** A reading below this confidence is marked for the person to check. */
const CHECK_BELOW = 0.7;

const IDS = {
  vfc: 'insurance-vfc',
  medicareNumber: 'insurance-medicare-number',
  partD: 'insurance-part-d',
  partDMemberId: 'insurance-part-d-member',
  partDBin: 'insurance-part-d-bin',
  company: 'insurance-company',
  planName: 'insurance-plan-name',
  memberId: 'insurance-member-id',
  bin: 'insurance-bin',
  ssnLast4: 'insurance-ssn4',
} as const;

/**
 * Smallest photo accepted, in bytes. A 10 by 10 black square passed before (Hailey review);
 * a readable phone photo of a card is far larger. A real readability check (blur, glare)
 * belongs to the card reader service.
 */
const MIN_PHOTO_BYTES = 4096;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp'];
const TYPE_IN = 'insurance-type-in';
const UPLOAD_INSTEAD = 'insurance-upload-instead';

const ANSWERS: readonly { value: InsuranceAnswer; label: StringKey }[] = [
  { value: 'yes', label: 'insurance.has.yes' },
  { value: 'no', label: 'insurance.has.no' },
  { value: 'notSure', label: 'insurance.has.notSure' },
];

const KINDS: readonly { value: InsuranceKind; label: StringKey }[] = [
  { value: 'medicare', label: 'insurance.kind.medicare' },
  { value: 'other', label: 'insurance.kind.other' },
];

const SIDES: readonly { side: CardSide; title: StringKey; alt: StringKey }[] = [
  { side: 'front', title: 'insurance.drop.front', alt: 'insurance.photoAlt.front' },
  { side: 'back', title: 'insurance.drop.back', alt: 'insurance.photoAlt.back' },
];

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'));
    reader.readAsDataURL(file);
  });
}

/** "Why we ask" for Insurance. */
export function InsuranceWhy() {
  const { t } = useI18n();
  const { state } = useSignup();
  const self = state.draft.forWhom === 'self';
  const name = patientCallName(state.draft) || t('patient.emailOwner.patientNoName');
  return (
    <ReasonList
      items={[
        { field: t('insurance.card.photos'), reason: t('reason.insurance.cardPhoto') },
        { field: t('insurance.medicareNumber'), reason: t('reason.insurance.medicareNumber') },
        { field: t('insurance.company'), reason: t('reason.insurance.company') },
        { field: t('insurance.planName'), reason: t('reason.insurance.planName') },
        { field: t('insurance.bin'), reason: t('reason.insurance.bin') },
        { field: t('insurance.pcn'), reason: t('reason.insurance.pcn') },
        { field: t('insurance.memberId'), reason: t('reason.insurance.memberId') },
        { field: t('insurance.groupId'), reason: t('reason.insurance.groupId') },
        { field: t('insurance.ssn4'), reason: t('reason.insurance.ssn4') },
        {
          field: t('patient.review.address'),
          reason: self ? t('reason.extras.address') : t('reason.extras.address.other', { name }),
        },
      ]}
    />
  );
}

/**
 * Insurance (SPEC 10.1, items 15 and 21). First "Do you have health insurance?": Yes, No,
 * or I'm not sure. Yes asks for photos of the card, or the details typed in: from age 65
 * the Medicare number, or else company, plan name, BIN, PCN, member ID and group ID, each
 * with the last 4 of the SSN. No and "I'm not sure" complete the section.
 */
export function InsuranceSection() {
  const { t } = useI18n();
  const { state, dispatch, config } = useSignup();
  const services = useServices();
  const Heading = useSubHeading();

  const { draft } = state;
  const { insurance } = draft;
  const { has, kind, entry } = insurance;
  const self = draft.forWhom === 'self';
  const name = patientCallName(draft);
  const manual = has === 'yes' && entry === 'manual';
  const { showMedicare, vfcAge } = fieldRules(state);
  const partDNeeded = needsPartD(state);
  const { partD, rxNotShown } = insurance;
  const household = draft.household;

  // Medicare is offered from age 65. Under 65 there is one type, so it is not asked.
  useEffect(() => {
    if (manual && !showMedicare && kind !== 'other') {
      dispatch({ type: 'insurance/update', patch: { kind: 'other' } });
    }
  }, [manual, showMedicare, kind, dispatch]);

  const [camera, setCamera] = useState<{ side: CardSide; stream: MediaStream } | null>(null);
  // Once the camera turned out to be missing or refused, the buttons open the phone's own
  // camera through a file input straight away. There is no error screen.
  const [noCamera, setNoCamera] = useState(false);
  const [reading, setReading] = useState<CardSide | null>(null);
  const [readFailed, setReadFailed] = useState(false);
  // A photo was added but no card details could be read from it.
  const [notRead, setNotRead] = useState(false);
  const [secondCard, setSecondCard] = useState(false);
  const [overZone, setOverZone] = useState<CardSide | null>(null);
  const [triedContinue, setTriedContinue] = useState(false);
  const [unusable, setUnusable] = useState(false);

  const captureInputs = useRef<Partial<Record<CardSide, HTMLInputElement | null>>>({});
  const uploadInputs = useRef<Partial<Record<CardSide, HTMLInputElement | null>>>({});
  const takeButtons = useRef<Partial<Record<CardSide, HTMLButtonElement | null>>>({});

  const other = manual && kind === 'other';
  const askPartD = manual && kind === 'medicare' && partDNeeded;
  const errors = {
    vfc: has === 'no' && vfcAge && !insurance.vfcContinue ? t('error.vfc') : null,
    medicareNumber:
      manual && kind === 'medicare' && !isMedicareNumber(insurance.medicareNumber)
        ? t('error.medicareNumber')
        : null,
    partD: askPartD && partD.has === null ? t('error.partD') : null,
    partDMemberId: askPartD && partD.has === 'yes' && !isFilled(partD.memberId) ? t('error.memberId') : null,
    partDBin: askPartD && partD.has === 'yes' && !isRxBin(partD.bin) ? t('error.rxBin') : null,
    company: other && !isFilled(insurance.card.company) ? t('error.cardDetail') : null,
    planName: other && !isFilled(insurance.card.planName) ? t('error.cardDetail') : null,
    memberId: other && !isFilled(insurance.card.memberId) ? t('error.memberId') : null,
    // RxBIN only when the card shows it; RxPCN is optional (decided by billing, Dec 2026).
    bin: other && !rxNotShown && !isRxBin(insurance.card.bin) ? t('error.rxBin') : null,
    // The last 4 of the SSN on both paths, typed and photo (decided by billing, Dec 2026).
    ssnLast4: has === 'yes' && (!manual || kind !== null) && !isSsnLast4(insurance.ssnLast4) ? t('error.ssn4') : null,
  };
  const validation = useValidation(errors);
  // A new insurance type shows its fields without errors until Continue is pressed again.
  const { reset } = validation;
  useEffect(() => {
    reset();
  }, [kind, entry, reset]);

  const images: Record<CardSide, string | null> = { front: insurance.frontImage, back: insurance.backImage };

  /**
   * Keeps the photo and reads it. What is read fills the same fields as typing it in, marked
   * as filled in for the person to check and change (Dec 2026 review). When nothing can be
   * read (not a card, or unreadable), nothing is filled in and the person is told so.
   */
  const addPhoto = async (side: CardSide, dataUrl: string) => {
    dispatch({
      type: 'insurance/update',
      patch: side === 'front' ? { frontImage: dataUrl } : { backImage: dataUrl },
    });
    setReading(side);
    setReadFailed(false);
    try {
      const result = await services.readCard(dataUrl, side, kind === 'medicare' ? 'medicare' : 'other');
      if (!result.found) {
        setNotRead(true);
        return;
      }
      setNotRead(false);
      const unsure: CardFieldName[] = [];
      const read: CardFieldName[] = [];
      const card: Partial<CardFields> = {};
      for (const [field, value] of Object.entries(result.fields) as [CardFieldName, { value: string; confidence: number }][]) {
        read.push(field);
        if (value.confidence < CHECK_BELOW) unsure.push(field);
        if (field === 'medicareNumber') {
          dispatch({ type: 'insurance/update', patch: { medicareNumber: formatMedicareNumber(value.value) } });
        } else {
          card[field] = value.value;
        }
      }
      if (Object.keys(card).length > 0) dispatch({ type: 'insurance/card', patch: card });
      // The fields shown are those of the card read: Medicare, or other insurance.
      if (read.length > 0 && kind === null) {
        dispatch({ type: 'insurance/update', patch: { kind: read.includes('medicareNumber') ? 'medicare' : 'other' } });
      }
      dispatch({ type: 'insurance/check', add: unsure, read });
    } catch {
      setReadFailed(true);
    } finally {
      setReading(null);
    }
  };

  /** Only real photos: an image type, and not so small that nothing can be read. */
  const addFile = async (side: CardSide, file: File | undefined) => {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type) || file.size < MIN_PHOTO_BYTES) {
      setUnusable(true);
      return;
    }
    setUnusable(false);
    await addPhoto(side, await readAsDataUrl(file));
  };

  /** "Take photo": asks for the camera at once; without one, opens the phone's own camera. */
  const takePhoto = async (side: CardSide) => {
    const media = navigator.mediaDevices;
    if (noCamera || !media?.getUserMedia) {
      setNoCamera(true);
      captureInputs.current[side]?.click();
      return;
    }
    try {
      const stream = await media.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      setCamera({ side, stream });
    } catch {
      setNoCamera(true);
      captureInputs.current[side]?.click();
    }
  };

  const closeCamera = (side: CardSide) => {
    setCamera(null);
    setTimeout(() => takeButtons.current[side]?.focus(), 0);
  };

  const setCard = (field: keyof CardFields, value: string) => {
    dispatch({ type: 'insurance/card', patch: { [field]: value } });
    dispatch({ type: 'insurance/check', remove: [field] });
  };

  const onDrop = (side: CardSide) => (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setOverZone(null);
    void addFile(side, event.dataTransfer.files[0]);
  };

  const fileInput = (side: CardSide, capture: boolean) => (
    <input
      key={`${side}-${capture ? 'capture' : 'upload'}`}
      className="oc-sr"
      type="file"
      accept="image/*"
      capture={capture ? 'environment' : undefined}
      tabIndex={-1}
      aria-hidden="true"
      data-side={side}
      data-capture={capture ? 'true' : undefined}
      ref={(element) => {
        (capture ? captureInputs : uploadInputs).current[side] = element;
      }}
      onChange={(event) => {
        void addFile(side, event.target.files?.[0]);
        event.target.value = '';
      }}
    />
  );

  const sectionValid = isSectionValid(state, 'insurance', config);
  // Insurance is billed, so the home address is asked here (Dec 2026 review).
  const needsAddress = addressRequired(state);
  // MOCK: in the demo, a made-up card can be added to try reading a card.
  const demoCard = config.demoNotice && !images.front && !images.back;
  const onFile = draft.lookup.record?.insurance;
  const pharmacy = state.clinic?.pharmacy.name ?? '';
  const checkHint = (field: CardFieldName) =>
    insurance.checkFields.includes(field) ? t('insurance.fieldCheck') : undefined;
  // Something was read from the card: the details show as fields to check (Dec 2026 review).
  const readSome = insurance.readFields.length > 0;
  const filled = (field: CardFieldName) => insurance.readFields.includes(field);
  const setPartD = (patch: Partial<PartDCard>) => dispatch({ type: 'insurance/partD', patch });
  const copyPlan = () => {
    if (!household?.card) return;
    dispatch({ type: 'insurance/update', patch: { entry: 'manual', kind: 'other' } });
    dispatch({ type: 'insurance/card', patch: household.card });
    focusSoon(IDS.company);
  };

  const named = (action: string, side: StringKey) => `${action}${t('insurance.ofSide', { side: t(side) })}`;

  const ssnField = (
    <Field
      id={IDS.ssnLast4}
      label={t('insurance.ssn4')}
      short
      autoComplete="off"
      inputMode="numeric"
      maxLength={4}
      value={insurance.ssnLast4}
      hint={t('insurance.ssnHint')}
      error={validation.shown('ssnLast4')}
      onChange={(event) =>
        dispatch({
          type: 'insurance/update',
          patch: { ssnLast4: event.target.value.replace(/\D/g, '').slice(0, 4) },
        })
      }
      onBlur={() => validation.touch('ssnLast4')}
    />
  );

  /** Medicare or other insurance: asked from age 65 (Medicare is offered from 65 only). */
  const kindChoice = (
    <fieldset className="oc-fieldset">
      <legend className="oc-label">{t('insurance.kind.legend')}</legend>
      <div className="oc-choices">
        {KINDS.map((option) => (
          <Choice
            key={option.value}
            kind="radio"
            name="insurance-kind"
            title={t(option.label)}
            checked={kind === option.value}
            onChange={() => dispatch({ type: 'insurance/update', patch: { kind: option.value } })}
          />
        ))}
      </div>
    </fieldset>
  );

  /** Medicare details: typed in, or read from the card photo for the person to check. */
  const medicareFields = (manualEntry: boolean) => (
    <>
      {onFile?.kind === 'medicare' ? (
        <Note>{t('insurance.onFile', { pharmacy, ending: onFile.ending })}</Note>
      ) : null}
      <Field
        id={IDS.medicareNumber}
        label={t('insurance.medicareNumber')}
        autoComplete="off"
        autoCapitalize="characters"
        value={insurance.medicareNumber}
        hint={checkHint('medicareNumber') ?? t('insurance.medicareHint')}
        error={manualEntry ? validation.shown('medicareNumber') : undefined}
        autofilled={filled('medicareNumber')}
        onChange={(event) => {
          dispatch({
            type: 'insurance/update',
            patch: { medicareNumber: formatMedicareNumber(event.target.value) },
          });
          dispatch({ type: 'insurance/check', remove: ['medicareNumber'] });
        }}
        onBlur={() => validation.touch('medicareNumber')}
      />
      <Disclosure plain label={t('insurance.medicareWhere')}>
        <SampleCard kind="medicare" />
      </Disclosure>
      {manualEntry ? ssnField : null}
      {manualEntry && askPartD ? (
        <>
          <fieldset className="oc-fieldset">
            <legend className="oc-label">{t('partD.legend')}</legend>
            <span className="oc-hint">{t('partD.hint')}</span>
            <div className="oc-choices">
              {ANSWERS.map((answer) => (
                <Choice
                  key={answer.value}
                  kind="radio"
                  name="insurance-part-d"
                  title={t(answer.label)}
                  checked={partD.has === answer.value}
                  onChange={() => setPartD({ has: answer.value })}
                />
              ))}
            </div>
          </fieldset>
          {validation.shown('partD') ? (
            <Note error id={IDS.partD}>
              {errors.partD}
            </Note>
          ) : null}
          {partD.has === 'yes' ? (
            <div className="oc-grid">
              <Field
                label={t('partD.planName')}
                optional
                autoComplete="off"
                value={partD.planName}
                onChange={(event) => setPartD({ planName: event.target.value })}
              />
              <Field
                id={IDS.partDMemberId}
                label={t('insurance.memberId')}
                autoComplete="off"
                value={partD.memberId}
                error={validation.shown('partDMemberId')}
                onChange={(event) => setPartD({ memberId: event.target.value })}
                onBlur={() => validation.touch('partDMemberId')}
              />
              <Field
                id={IDS.partDBin}
                label={t('insurance.bin')}
                autoComplete="off"
                inputMode="numeric"
                maxLength={6}
                value={partD.bin}
                hint={t('insurance.binHint')}
                error={validation.shown('partDBin')}
                onChange={(event) => setPartD({ bin: event.target.value.replace(/\D/g, '').slice(0, 6) })}
                onBlur={() => validation.touch('partDBin')}
              />
              <Field
                label={t('insurance.pcn')}
                autoComplete="off"
                value={partD.pcn}
                onChange={(event) => setPartD({ pcn: event.target.value })}
              />
            </div>
          ) : null}
          {partD.has === 'no' || partD.has === 'notSure' ? (
            <Note>{t('partD.noPlan', { pharmacy })}</Note>
          ) : null}
        </>
      ) : null}
    </>
  );

  /** Other insurance details: typed in, or read from the card photo for the person to check. */
  const otherFields = (manualEntry: boolean) => (
    <>
      <Field
        id={IDS.company}
        label={t('insurance.company')}
        autoComplete="off"
        value={insurance.card.company}
        hint={checkHint('company') ?? t('insurance.companyHint')}
        error={manualEntry ? validation.shown('company') : undefined}
        autofilled={filled('company')}
        onChange={(event) => setCard('company', event.target.value)}
        onBlur={() => validation.touch('company')}
      />
      {household?.card ? <p className="oc-hint">{t('household.samePlanHint')}</p> : null}
      <div className="oc-grid">
        <Field
          id={IDS.planName}
          label={t('insurance.planName')}
          autoComplete="off"
          value={insurance.card.planName}
          hint={checkHint('planName')}
          error={manualEntry ? validation.shown('planName') : undefined}
          autofilled={filled('planName')}
          onChange={(event) => setCard('planName', event.target.value)}
          onBlur={() => validation.touch('planName')}
        />
        <Field
          id={IDS.memberId}
          label={t('insurance.memberId')}
          autoComplete="off"
          value={insurance.card.memberId}
          hint={checkHint('memberId')}
          error={manualEntry ? validation.shown('memberId') : undefined}
          autofilled={filled('memberId')}
          onChange={(event) => setCard('memberId', event.target.value)}
          onBlur={() => validation.touch('memberId')}
        />
      </div>
      <Choice
        kind="checkbox"
        title={t('insurance.rxNotShown')}
        checked={rxNotShown}
        onChange={(checked) => {
          dispatch({ type: 'insurance/update', patch: { rxNotShown: checked } });
          if (checked) dispatch({ type: 'insurance/card', patch: { bin: '', pcn: '' } });
        }}
      />
      {rxNotShown ? null : (
        <div className="oc-grid">
          <Field
            id={IDS.bin}
            label={t('insurance.bin')}
            autoComplete="off"
            inputMode="numeric"
            maxLength={6}
            value={insurance.card.bin}
            hint={checkHint('bin') ?? t('insurance.binHint')}
            error={manualEntry ? validation.shown('bin') : undefined}
            autofilled={filled('bin')}
            onChange={(event) => setCard('bin', event.target.value.replace(/\D/g, '').slice(0, 6))}
            onBlur={() => validation.touch('bin')}
          />
          <Field
            label={t('insurance.pcn')}
            autoComplete="off"
            value={insurance.card.pcn}
            autofilled={filled('pcn')}
            hint={checkHint('pcn')}
            onChange={(event) => setCard('pcn', event.target.value)}
          />
        </div>
      )}
      <Field
        label={t('insurance.groupId')}
        optional
        autoComplete="off"
        value={insurance.card.groupId}
        autofilled={filled('groupId')}
        hint={checkHint('groupId') ?? t('insurance.groupHint')}
        onChange={(event) => setCard('groupId', event.target.value)}
      />
      <Disclosure plain label={t('insurance.whereFind')}>
        <SampleCard kind="pharmacy" />
      </Disclosure>
      {manualEntry ? ssnField : null}
    </>
  );

  return (
    <>
      <fieldset className="oc-fieldset">
        <legend className="oc-label">
          {self ? t('insurance.has.legend.self') : t('insurance.has.legend', { name })}
        </legend>
        <span className="oc-hint">{t('insurance.has.hint')}</span>
        <div className="oc-choices">
          {ANSWERS.map((answer) => (
            <Choice
              key={answer.value}
              kind="radio"
              name="insurance-has"
              title={t(answer.label)}
              checked={has === answer.value}
              onChange={() => dispatch({ type: 'insurance/update', patch: { has: answer.value } })}
            />
          ))}
        </div>
      </fieldset>

      <p className="oc-small">{t('insurance.coverage', { pharmacy })}</p>
      <p className="oc-small">{t('insurance.privacy', { pharmacy })}</p>

      {has === 'no' && !vfcAge ? <Note>{t('insurance.noneNote')}</Note> : null}
      {has === 'no' && vfcAge ? (
        <>
          <Note>{t('vfc.note')}</Note>
          <Choice
            kind="checkbox"
            top
            title={t('vfc.continue')}
            checked={insurance.vfcContinue}
            onChange={(vfcContinue) => dispatch({ type: 'insurance/update', patch: { vfcContinue } })}
          />
          {validation.shown('vfc') ? (
            <Note error id={IDS.vfc}>
              {errors.vfc}
            </Note>
          ) : null}
        </>
      ) : null}
      {has === 'notSure' ? <Note>{t('insurance.notSureNote')}</Note> : null}

      {has === 'yes' && !manual ? (
        <>
          <hr className="oc-divider" />
          <Heading className="oc-h2">
            {self ? t('insurance.card.title.self') : t('insurance.card.title', { name })}
          </Heading>
          <p className="oc-small">{t('insurance.card.hint')}</p>
          {SIDES.map(({ side }) => fileInput(side, true))}
          {SIDES.map(({ side }) => fileInput(side, false))}
          <div className="oc-grid">
            {SIDES.map(({ side, title, alt }) => (
              <div
                key={side}
                className={overZone === side ? 'oc-drop is-over' : 'oc-drop'}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOverZone(side);
                }}
                onDragLeave={() => setOverZone(null)}
                onDrop={onDrop(side)}
              >
                <span className="oc-drop__title">{t(title)}</span>
                {images[side] ? (
                  <div className="oc-rowflex">
                    <img className="oc-thumb" src={images[side] ?? undefined} alt={t(alt)} />
                    <span className="oc-hint">{t('insurance.drop.added')}</span>
                  </div>
                ) : null}
                {/* The name says which side: both tiles have the same two buttons. */}
                <Button
                  small
                  icon="upload"
                  aria-label={named(images[side] ? t('insurance.replacePhoto') : t('insurance.uploadPhoto'), title)}
                  onClick={() => uploadInputs.current[side]?.click()}
                >
                  {images[side] ? t('insurance.replacePhoto') : t('insurance.uploadPhoto')}
                </Button>
                <Button
                  variant="link"
                  icon="camera"
                  aria-label={named(images[side] ? t('insurance.retake') : t('insurance.takePhoto'), title)}
                  ref={(element) => {
                    takeButtons.current[side] = element;
                  }}
                  onClick={() => void takePhoto(side)}
                >
                  {images[side] ? t('insurance.retake') : t('insurance.takePhoto')}
                </Button>
              </div>
            ))}
          </div>

          {demoCard ? (
            <Button
              variant="tertiary"
              onClick={() => {
                void (async () => {
                  await addPhoto('front', sampleCardImage('front'));
                  await addPhoto('back', sampleCardImage('back'));
                })();
              }}
            >
              {t('insurance.sampleTry')}
            </Button>
          ) : null}

          <div aria-live="polite" className="oc-stack oc-stack--tight">
            {reading ? <p className="oc-small">{t('insurance.reading')}</p> : null}
            {unusable ? <Note error>{t('insurance.photoUnusable')}</Note> : null}
            {readFailed ? <Note error>{t('insurance.readFailed')}</Note> : null}
            {!reading && notRead && !readSome ? <Note warn>{t('insurance.notRead')}</Note> : null}
          </div>
          {readSome && !reading ? (
            // What was read fills the same fields as typing it in, to check and change.
            <section className="oc-stack" aria-labelledby="insurance-read-title">
              <div className="oc-stack oc-stack--xs">
                <p className="oc-label" id="insurance-read-title">
                  {t('insurance.readTitle')}
                </p>
                <p className="oc-small">{t('insurance.readCheck')}</p>
              </div>
              {showMedicare ? kindChoice : null}
              {kind === 'medicare' ? medicareFields(false) : otherFields(false)}
            </section>
          ) : null}
          {ssnField}
          {household?.card ? (
            <Button variant="link" onClick={copyPlan}>
              {t('household.samePlan', { name: household.name })}
            </Button>
          ) : null}

          <Button
            variant="link"
            id={TYPE_IN}
            onClick={() => {
              // What the photo already filled in shows up as "Other insurance" to check.
              dispatch({
                type: 'insurance/update',
                patch: { entry: 'manual', kind: kind ?? (readSome ? 'other' : null) },
              });
              focusSoon(UPLOAD_INSTEAD);
            }}
          >
            {t('insurance.typeIn')}
          </Button>
          <Button variant="link" aria-expanded={secondCard} onClick={() => setSecondCard((open) => !open)}>
            {t('insurance.secondCard')}
          </Button>
          {secondCard ? <Note>{t('insurance.secondCardNote')}</Note> : null}
        </>
      ) : null}

      {manual ? (
        <>
          <hr className="oc-divider" />
          <Heading className="oc-h2">
            {self ? t('insurance.details.title.self') : t('insurance.details.title', { name })}
          </Heading>
          {showMedicare ? kindChoice : null}

          {kind === 'medicare' ? medicareFields(true) : null}
          {kind === 'other' ? otherFields(true) : null}

          <Button
            variant="link"
            id={UPLOAD_INSTEAD}
            onClick={() => {
              dispatch({ type: 'insurance/update', patch: { entry: 'photo' } });
              focusSoon(TYPE_IN);
            }}
          >
            {t('insurance.uploadInstead')}
          </Button>
        </>
      ) : null}

      {needsAddress ? (
        <>
          <hr className="oc-divider" />
          <div className="oc-stack oc-stack--xs">
            <Heading className="oc-h2">
              {self ? t('extras.address.title.self') : t('extras.address.title', { name })}
            </Heading>
            <p className="oc-hint">{t('extras.address.required')}</p>
          </div>
          <HomeAddress showErrors={triedContinue} required />
        </>
      ) : null}

      <div aria-live="polite">
        {triedContinue && !sectionValid && has === null ? <Note error>{t('error.insuranceHas')}</Note> : null}
        {triedContinue && !sectionValid && has === 'yes' && !manual && !(images.front && images.back) ? (
          <Note error>{t('error.insuranceCard')}</Note>
        ) : null}
        {triedContinue && !sectionValid && manual && showMedicare && kind === null ? (
          <Note error>{t('error.insuranceKind')}</Note>
        ) : null}
      </div>
      <SectionActions
        busy={reading !== null}
        beforeContinue={() => {
          setTriedContinue(true);
          if (!config.insuranceRequired) return true;
          if (!validation.validate(IDS)) return false;
          if (needsAddress) {
            const { address } = draft.extras;
            const gap = !address ? ADDRESS_IDS.address : address.kind === 'entered' ? firstAddressGap(address) : null;
            if (gap) {
              focusSoon(gap);
              return false;
            }
          }
          return sectionValid;
        }}
      />

      {camera ? (
        <CameraView
          stream={camera.stream}
          title={camera.side === 'front' ? t('camera.front') : t('camera.back')}
          onPhoto={(dataUrl) => {
            const { side } = camera;
            closeCamera(side);
            void addPhoto(side, dataUrl);
          }}
          onCancel={() => closeCamera(camera.side)}
          onUpload={() => {
            const { side } = camera;
            closeCamera(side);
            uploadInputs.current[side]?.click();
          }}
        />
      ) : null}
    </>
  );
}
