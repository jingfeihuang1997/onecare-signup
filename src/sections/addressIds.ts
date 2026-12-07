import { isFilled, isZip } from '../state';
import type { EnteredAddress } from '../types';

/** Ids of the home address fields, to move focus to the one that needs attention. */
export const ADDRESS_IDS = {
  address: 'address-search',
  street: 'address-street',
  city: 'address-city',
  state: 'address-state',
  zip: 'address-zip',
} as const;

/** The first part of a typed address that is missing or wrong, to move focus to. */
export function firstAddressGap(address: EnteredAddress): string | null {
  if (!isFilled(address.street)) return ADDRESS_IDS.street;
  if (!isFilled(address.city)) return ADDRESS_IDS.city;
  if (!isFilled(address.state)) return ADDRESS_IDS.state;
  if (!isZip(address.zip)) return ADDRESS_IDS.zip;
  return null;
}
