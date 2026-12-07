import { useState } from 'react';
import {
  Actions,
  Button,
  Choice,
  Disclosure,
  Note,
  Segmented,
  VaccineList,
  VaccineRow,
  useSubHeading,
} from '../components';
import { HANDOUTS, WHY_SOURCE } from '../data/vaccineInfo';
import { formatDate, formatMonthYear, useI18n, type StringKey, type Translate } from '../i18n';
import {
  defaultProductChoice,
  fieldRules,
  orderedProducts,
  patientCallName,
  showsProductChoice,
  useSignup,
  vaccineList,
  type VaccineListRow,
} from '../state';
import type { ProductChoice, TalkTopic, VaccineDecision, VaccineId, VaccineProduct } from '../types';
import { focusSoon } from './focusSoon';
import { SectionActions } from './SectionActions';

const TOPICS: readonly { id: TalkTopic; label: StringKey }[] = [
  { id: 'sideEffects', label: 'vaccines.talk.sideEffects' },
  { id: 'cost', label: 'vaccines.talk.cost' },
  { id: 'notSureNeed', label: 'vaccines.talk.notSureNeed' },
  { id: 'other', label: 'vaccines.talk.other' },
];

function sameChoice(a: ProductChoice | null, b: ProductChoice): boolean {
  if (!a || a.kind !== b.kind) return false;
  return a.kind !== 'product' || (b.kind === 'product' && a.productId === b.productId);
}

function choiceLabel(choice: ProductChoice, products: readonly VaccineProduct[], t: Translate): string {
  if (choice.kind === 'noPreference') return t('vaccines.noPreference');
  if (choice.kind === 'askPharmacist') return t('vaccines.askPharmacist');
  return products.find((product) => product.id === choice.productId)?.name ?? '';
}

/** A link that opens in a new tab and says so to screen readers. */
function NewTabLink({ href, children }: { href: string; children: string }) {
  const { t } = useI18n();
  return (
    <a className="oc-link" href={href} target="_blank" rel="noreferrer">
      {children}
      <span className="oc-sr"> {t('common.newTab')}</span>
    </a>
  );
}

interface ProductChoiceProps {
  row: VaccineListRow;
  age: number | null;
  onChoose: (choice: ProductChoice) => void;
}

/**
 * Product choice (SPEC 5.3): the product the patient had before comes first, already
 * chosen. The rest sit under "Other options (n)", which always ends with "No preference"
 * and "I'd like to ask the pharmacist". Only the products the label allows at this age are
 * offered, each with one line of details (Hailey review, Dec 2026).
 */
function ProductPicker({ row, age, onChoose }: ProductChoiceProps) {
  const { t } = useI18n();
  const { vaccine, status, selection } = row;
  const chosen = selection?.product ?? null;
  const products = orderedProducts(vaccine, status, age);
  // Shown first: what is chosen now, else what the patient had before, else the first product.
  const first =
    products.find((product) => chosen?.kind === 'product' && product.id === chosen.productId) ??
    products[0];
  if (!first) return null;
  const others = products.filter((product) => product.id !== first.id);
  const group = `product-${vaccine.id}`;

  const sub = (product: VaccineProduct) =>
    [
      product.id === status.lastProductId ? t('vaccines.sameAsLast') : null,
      product.suggestedFromAge !== undefined && age !== null && age >= product.suggestedFromAge
        ? t('vaccines.suggestedFromAge', { age: product.suggestedFromAge })
        : null,
    ]
      .filter(Boolean)
      .join(t('common.separator')) || undefined;

  const option = (choice: ProductChoice, title: string, subtitle?: string, details?: string) => (
    <Choice
      key={choice.kind === 'product' ? choice.productId : choice.kind}
      kind="radio"
      name={group}
      top={Boolean(details)}
      title={title}
      sub={subtitle}
      checked={sameChoice(chosen, choice)}
      onChange={() => onChoose(choice)}
    >
      {details}
    </Choice>
  );
  const productOption = (item: VaccineProduct) =>
    option({ kind: 'product', productId: item.id }, item.name, sub(item), t(item.details));

  const hiddenChoice = chosen && chosen.kind !== 'product' ? choiceLabel(chosen, products, t) : null;

  return (
    <fieldset className="oc-fieldset">
      <legend className="oc-label">
        {t('vaccines.whichProduct', { vaccine: t(`vaccine.${vaccine.id}.short`) })}
      </legend>
      <span className="oc-hint">{t('vaccines.productDraft')}</span>
      {productOption(first)}
      {hiddenChoice ? <p className="oc-small">{t('vaccines.chosen', { choice: hiddenChoice })}</p> : null}
      <Disclosure plain label={t('vaccines.otherOptions', { count: others.length + 2 })}>
        <div className="oc-stack oc-stack--tight">
          {others.map(productOption)}
          {option({ kind: 'noPreference' }, t('vaccines.noPreference'))}
          {option({ kind: 'askPharmacist' }, t('vaccines.askPharmacist'))}
        </div>
      </Disclosure>
    </fieldset>
  );
}

const NOT_SURE_NOTE = 'vaccines-not-sure-note';

/**
 * Vaccines (SPEC 5.3, Hailey review Dec 2026). A line up front says several vaccines at one
 * visit is fine. "Recommended for you" comes first, by age and the registry record, each
 * with a one-line reason; everything else the clinic offers follows under "Other vaccines".
 * The checkbox adds a vaccine and opens its details; the chevron opens and folds them; one
 * row is open at a time. A recommended vaccine that is not picked can be marked "Not today"
 * or "Ask the pharmacist at my visit".
 */
export function VaccinesSection() {
  const { t, language } = useI18n();
  const { state, dispatch } = useSignup();
  const Heading = useSubHeading();
  const [expanded, setExpanded] = useState<VaccineId | null>(null);
  const [showError, setShowError] = useState(false);

  const { draft, clinic } = state;
  const { decisions, talkAbout } = draft.vaccines;
  const self = draft.forWhom === 'self';
  const name = patientCallName(draft);
  const { age } = fieldRules(state);
  const list = vaccineList(state);
  const withProducts = showsProductChoice(clinic);
  const { notSure } = draft.vaccines;
  const nothingChosen =
    draft.vaccines.selections.length === 0 &&
    !notSure &&
    !Object.values(decisions).includes('askAtVisit');

  const select = (row: VaccineListRow, selected: boolean) => {
    dispatch({
      type: 'vaccines/select',
      vaccineId: row.vaccine.id,
      selected,
      product: selected ? defaultProductChoice(row.vaccine, row.status, clinic) : null,
    });
    // Adding a vaccine opens its details; removing it folds them.
    setExpanded((current) => (selected ? row.vaccine.id : current === row.vaccine.id ? null : current));
  };

  const statusLabel = (row: VaccineListRow) =>
    row.status.status === 'due'
      ? t('vax.status.due')
      : row.status.status === 'had' && row.status.lastDate
        ? t('vax.status.had', { date: formatMonthYear(row.status.lastDate, language) })
        : t('vax.status.none');

  const pickLine = (row: VaccineListRow) => {
    const choice = row.selection?.product;
    if (!choice || !withProducts) return undefined;
    const label = choiceLabel(choice, row.vaccine.products, t);
    return choice.kind === 'product' && choice.productId === row.status.lastProductId
      ? t('vaccines.pickSameAsLast', { product: label })
      : label;
  };

  /** What a selected row says without being opened: the "had it" reminder. */
  const reminder = (row: VaccineListRow) => {
    const { vaccine, status, selection } = row;
    const warn = status.status === 'had' && status.lastDate && !selection?.keptAfterWarning;
    if (!warn || !status.lastDate) return undefined;
    return (
      <>
        <Note>
          {self
            ? t('vaccines.hadWarning.self', { date: formatDate(status.lastDate, language) })
            : t('vaccines.hadWarning', { name, date: formatDate(status.lastDate, language) })}
        </Note>
        <Actions>
          <Button
            small
            grow
            onClick={() => {
              dispatch({ type: 'vaccines/keep', vaccineId: vaccine.id });
              focusSoon(`vaccine-${vaccine.id}`);
            }}
          >
            {t('vax.keep')}
          </Button>
          <Button
            small
            grow
            onClick={() => {
              select(row, false);
              focusSoon(`vaccine-${vaccine.id}`);
            }}
          >
            {t('vax.remove')}
          </Button>
        </Actions>
      </>
    );
  };

  /** A recommended vaccine not picked: "Not today" or "Ask the pharmacist at my visit". */
  const decide = (row: VaccineListRow) => {
    const id = row.vaccine.id;
    const decision = decisions[id] ?? null;
    const topics = talkAbout[id] ?? [];
    return (
      <>
        <Segmented<VaccineDecision>
          label={`${t('vaccines.decide')}: ${t(`vaccine.${id}.short`)}`}
          value={decision}
          onChange={(value) =>
            dispatch({ type: 'vaccines/decide', vaccineId: id, decision: value === decision ? null : value })
          }
          options={[
            { value: 'notToday', label: t('vaccines.notToday') },
            { value: 'askAtVisit', label: t('vaccines.askAtVisit') },
          ]}
        />
        {decision === 'notToday' ? (
          <fieldset className="oc-fieldset">
            <legend className="oc-label">{t('vaccines.talk.legend')}</legend>
            {TOPICS.map((topic) => (
              <Choice
                key={topic.id}
                kind="checkbox"
                title={t(topic.label)}
                checked={topics.includes(topic.id)}
                onChange={(checked) =>
                  dispatch({
                    type: 'vaccines/talk',
                    vaccineId: id,
                    topics: checked ? [...topics, topic.id] : topics.filter((item) => item !== topic.id),
                  })
                }
              />
            ))}
          </fieldset>
        ) : null}
      </>
    );
  };

  const row = (item: VaccineListRow, recommended: boolean) => {
    const { vaccine, status } = item;
    const checklist = vaccine.id === 'hepa' ? HANDOUTS.hepa : vaccine.id === 'hepb' ? HANDOUTS.hepb : null;
    return (
      <VaccineRow
        key={vaccine.id}
        checkboxId={`vaccine-${vaccine.id}`}
        name={t(`vaccine.${vaccine.id}.name`)}
        status={status.status}
        statusLabel={statusLabel(item)}
        line={t(item.line)}
        selected={item.selection !== null}
        onSelectedChange={(selected) => select(item, selected)}
        expanded={expanded === vaccine.id}
        onExpandedChange={(open) => setExpanded(open ? vaccine.id : null)}
        pick={pickLine(item)}
        reminder={reminder(item)}
        unselected={recommended ? decide(item) : undefined}
      >
        <p className="oc-small">
          {status.lastDate
            ? t('vaccines.lastDose', { date: formatDate(status.lastDate, language) })
            : t('vaccines.noDose')}
        </p>
        {withProducts && item.selection && !vaccine.pharmacistPicks ? (
          <ProductPicker
            row={item}
            age={age}
            onChoose={(product) => dispatch({ type: 'vaccines/product', vaccineId: vaccine.id, product })}
          />
        ) : null}
        {vaccine.pharmacistPicks ? (
          <div className="oc-stack oc-stack--tight">
            <p className="oc-small">{t('vaccines.pharmacistPicks')}</p>
            <ul className="oc-list">
              {vaccine.products.map((product) => (
                <li key={product.id}>
                  <strong>{product.name}</strong>
                  {t('common.separator')}
                  {t(product.details)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div>
          <Disclosure label={t('why.matters')}>
            <p>{t(`vaccine.${vaccine.id}.why`)}</p>
            <p>
              <NewTabLink href={WHY_SOURCE[vaccine.id]}>{t('vaccines.source')}</NewTabLink>
            </p>
            {checklist ? (
              <p>
                <NewTabLink href={checklist}>{t('vaccines.checklist')}</NewTabLink>
              </p>
            ) : null}
          </Disclosure>
          <Disclosure label={t('vax.about')}>
            <p>{t('vaccines.aboutPlaceholder')}</p>
          </Disclosure>
          <Disclosure label={t('vax.goodToKnow')}>
            <p>{t('vaccines.goodToKnowPlaceholder')}</p>
          </Disclosure>
        </div>
      </VaccineRow>
    );
  };

  return (
    <>
      <p className="oc-lead">{self ? t('vaccines.lead.self') : t('vaccines.lead', { name })}</p>
      <Note>{self ? t('vaccines.together') : t('vaccines.together.other', { name })}</Note>
      {age !== null && age >= 18 ? (
        <p className="oc-small">
          <NewTabLink href={HANDOUTS.adults}>{t('vaccines.adultSheet')}</NewTabLink>
        </p>
      ) : null}

      {/* "I'm not sure" stands alone: while it is ticked the list is greyed out and cannot be used. */}
      <fieldset className="oc-fieldset oc-stack" disabled={notSure} aria-describedby={notSure ? NOT_SURE_NOTE : undefined}>
        {list.recommended.length > 0 ? (
          <>
            <Heading className="oc-h2">
              {self ? t('vaccines.recommended') : t('vaccines.recommended.other', { name })}
            </Heading>
            <VaccineList>{list.recommended.map((item) => row(item, true))}</VaccineList>
          </>
        ) : null}
        {list.other.length > 0 ? (
          <>
            <Heading className="oc-h2">{t('vaccines.otherGroup')}</Heading>
            <VaccineList>{list.other.map((item) => row(item, false))}</VaccineList>
          </>
        ) : null}
      </fieldset>

      {draft.vaccines.selections.length >= 2 ? <Note>{t('vaccines.multiple')}</Note> : null}
      <Choice
        kind="checkbox"
        top
        title={self ? t('vaccines.notSure.self') : t('vaccines.notSure', { name })}
        sub={t('vaccines.notSureSub')}
        checked={notSure}
        onChange={(checked) => {
          dispatch({ type: 'vaccines/notSure', notSure: checked });
          if (checked) setExpanded(null);
        }}
      />
      {notSure ? (
        <Note id={NOT_SURE_NOTE}>{self ? t('vaccines.notSureNote.self') : t('vaccines.notSureNote', { name })}</Note>
      ) : null}
      {clinic ? (
        <p className="oc-small">
          {t('vaccines.registry', { registry: clinic.pharmacy.registry, pharmacy: clinic.pharmacy.name })}
        </p>
      ) : null}
      <div aria-live="polite">
        {showError && nothingChosen ? <Note error>{t('error.vaccines')}</Note> : null}
      </div>
      <SectionActions
        beforeContinue={() => {
          setShowError(true);
          return !nothingChosen;
        }}
      />
    </>
  );
}
