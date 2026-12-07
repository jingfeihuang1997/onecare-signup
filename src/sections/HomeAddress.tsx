import { useEffect, useState } from 'react';
import { AddressSuggest, Button, Choice, Field, Note, ReviewList, SelectField } from '../components';
import { US_STATES } from '../data/demographics';
import { useI18n } from '../i18n';
import { useServices } from '../services';
import { isFilled, isZip, useSignup } from '../state';
import type { AddressSuggestion, EnteredAddress } from '../types';
import { ADDRESS_IDS as IDS } from './addressIds';
import { focusSoon } from './focusSoon';

const MIN_QUERY = 3;
const ADDRESS_CHANGE = 'address-change';

const EMPTY_ADDRESS: EnteredAddress = { kind: 'entered', street: '', unit: '', city: '', state: '', zip: '' };

function oneLine(address: EnteredAddress): string {
  const street = [address.street, address.unit].map((part) => part.trim()).filter(Boolean).join(' ');
  const region = [address.state, address.zip].map((part) => part.trim()).filter(Boolean).join(' ');
  return [street, address.city.trim(), region].filter(Boolean).join(', ');
}

/**
 * Home address (SPEC 5.6, Dec 2026 review): type-ahead for US addresses, or typed by hand.
 * Asked in Insurance when insurance is billed (then it is required), otherwise in Save time
 * at the clinic, where it is optional.
 */
interface HomeAddressProps {
  /** Show what is missing or wrong: Continue was pressed. */
  showErrors: boolean;
  required: boolean;
}

export function HomeAddress({ showErrors, required }: HomeAddressProps) {
  const { t } = useI18n();
  const { state, dispatch, config } = useSignup();
  const services = useServices();
  const { address } = state.draft.extras;
  const household = state.draft.household;
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<AddressSuggestion[]>([]);
  // The text the last finished search was for, to say so when it found nothing.
  const [searched, setSearched] = useState('');
  const [byHand, setByHand] = useState(false);
  const [replacing, setReplacing] = useState(false);

  const setAddress = (next: EnteredAddress | null) =>
    dispatch({ type: 'extras/update', patch: { address: next } });

  // Suggestions from three characters on, shortly after the person stops typing.
  const text = query.trim();
  useEffect(() => {
    if (text.length < MIN_QUERY) {
      setMatches([]);
      return;
    }
    let current = true;
    const timer = setTimeout(() => {
      void services.searchAddress(text).then((found) => {
        if (current) {
          setMatches(found);
          setSearched(text);
        }
      });
    }, config.lookupDelayMs);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text, services, config.lookupDelayMs]);

  const pharmacy = state.clinic?.pharmacy.name ?? '';
  const missingError = showErrors && required && !address ? t('error.address') : undefined;

  if (address && !replacing && !byHand) {
    return (
      <>
        {address.kind === 'onFile' ? (
          <Note>{t('extras.address.onFile', { pharmacy, address: address.masked })}</Note>
        ) : (
          <>
            <ReviewList rows={[{ id: 'address', label: t('extras.address.chosen'), value: oneLine(address) }]} />
            {/* A searched address gets its own apartment or unit field (Hailey review). */}
            <Field
              label={t('extras.address.unit')}
              optional
              autoComplete="address-line2"
              value={address.unit}
              onChange={(event) => setAddress({ ...address, unit: event.target.value })}
            />
          </>
        )}
        <Button
          variant="link"
          id={ADDRESS_CHANGE}
          onClick={() => {
            setQuery('');
            setReplacing(true);
            focusSoon(IDS.address);
          }}
        >
          {t('extras.address.change')}
        </Button>
      </>
    );
  }

  if (byHand) {
    const typed = address?.kind === 'entered' ? address : EMPTY_ADDRESS;
    const update = (patch: Partial<EnteredAddress>) => {
      const next = { ...typed, ...patch };
      const empty = !Object.entries(next).some(([key, value]) => key !== 'kind' && isFilled(value));
      setAddress(empty ? null : next);
    };
    // Once anything is typed, or when it is required, every part is checked.
    const check = showErrors && (required || address !== null);
    return (
      <>
        <Field
          id={IDS.street}
          label={t('extras.address.street')}
          autoComplete="address-line1"
          value={typed.street}
          error={check && !isFilled(typed.street) ? t('error.street') : undefined}
          onChange={(event) => update({ street: event.target.value })}
        />
        <Field
          label={t('extras.address.unit')}
          optional
          autoComplete="address-line2"
          value={typed.unit}
          onChange={(event) => update({ unit: event.target.value })}
        />
        <div className="oc-grid">
          <Field
            id={IDS.city}
            label={t('extras.address.city')}
            autoComplete="address-level2"
            value={typed.city}
            error={check && !isFilled(typed.city) ? t('error.city') : undefined}
            onChange={(event) => update({ city: event.target.value })}
          />
          <SelectField
            id={IDS.state}
            label={t('extras.address.state')}
            autoComplete="address-level1"
            value={typed.state}
            error={check && !isFilled(typed.state) ? t('error.state') : undefined}
            onChange={(event) => update({ state: event.target.value })}
          >
            <option value="">{t('extras.address.choose')}</option>
            {US_STATES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </SelectField>
          <Field
            id={IDS.zip}
            label={t('extras.address.zip')}
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={10}
            value={typed.zip}
            error={check && !isZip(typed.zip) ? t('error.zip') : undefined}
            onChange={(event) => update({ zip: event.target.value.replace(/[^\d-]/g, '') })}
          />
        </div>
        <Button
          variant="link"
          onClick={() => {
            setByHand(false);
            focusSoon(address ? ADDRESS_CHANGE : IDS.address);
          }}
        >
          {t('extras.address.useSearch')}
        </Button>
      </>
    );
  }

  return (
    <>
      {household?.address && !address ? (
        <Choice
          kind="checkbox"
          title={t('household.sameAddress', { name: household.name })}
          checked={false}
          onChange={() => {
            if (household.address) setAddress({ ...household.address });
            focusSoon(ADDRESS_CHANGE);
          }}
        />
      ) : null}
      <AddressSuggest
        id={IDS.address}
        label={t('extras.address.search')}
        value={query}
        onChange={setQuery}
        suggestions={matches.map((match) => ({
          id: match.id,
          main: match.street,
          sub: `${match.city}, ${match.state} ${match.zip}`,
        }))}
        onSelect={(option) => {
          const match = matches.find((item) => item.id === option.id);
          if (!match) return;
          setAddress({ kind: 'entered', street: match.street, unit: '', city: match.city, state: match.state, zip: match.zip });
          setReplacing(false);
          setQuery('');
          setMatches([]);
          focusSoon(ADDRESS_CHANGE);
        }}
      />
      {missingError ? <Note error>{missingError}</Note> : null}
      <div aria-live="polite">
        {text.length >= MIN_QUERY && searched === text && matches.length === 0 ? (
          <p className="oc-small">{t('extras.address.noMatch')}</p>
        ) : null}
      </div>
      <Button
        variant="link"
        onClick={() => {
          setByHand(true);
          setReplacing(false);
          focusSoon(IDS.street);
        }}
      >
        {t('extras.address.byHand')}
      </Button>
    </>
  );
}
