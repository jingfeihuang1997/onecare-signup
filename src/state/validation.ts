// Format checks shared by the selectors and, later, the field error messages.

export function isFilled(value: string): boolean {
  return value.trim().length > 0;
}

/** Names start with a capital letter. Only the first letter changes: "de la Cruz" keeps its small words after it. */
export function capitalizeFirst(value: string): string {
  const start = value.search(/\S/);
  if (start === -1) return value;
  return value.slice(0, start) + value.charAt(start).toLocaleUpperCase() + value.slice(start + 1);
}

/**
 * A name: letters in any language, with accents, spaces, hyphens and apostrophes
 * (Hailey review, Dec 2026). "Seán O'Brien-Núñez" passes; digits, emoji and tags do not.
 */
export function isName(value: string): boolean {
  return /^[\p{L}\p{M}]+(?:[\p{L}\p{M}'\u2019 -]*[\p{L}\p{M}])?$/u.test(value.trim());
}

function plainName(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

/** The typed signature matches the name on file: case, accents and extra spaces aside. */
export function sameName(typed: string, onFile: string): boolean {
  return plainName(typed) !== '' && plainName(typed) === plainName(onFile);
}

/**
 * "Mark Hil" for "Mark Hill" suggests the name on file. Only a near miss (a typo or a missing
 * part) is suggested; a different name is not, so it cannot be signed with one tap.
 */
export function nameSuggestion(typed: string, onFile: string): string | null {
  const a = plainName(typed);
  const b = plainName(onFile);
  if (a.length < 2 || b === '' || a === b) return null;
  const near = distance(a, b) <= Math.max(2, Math.floor(b.length / 4)) || (b.startsWith(a) && a.length >= 3);
  return near ? onFile.trim().replace(/\s+/g, ' ') : null;
}

/** A ZIP code: 5 digits, or ZIP+4. */
export function isZip(value: string): boolean {
  return /^\d{5}(?:-?\d{4})?$/.test(value.trim());
}

/** An RxBIN is always 6 digits (NCPDP, via CMS). */
export function isRxBin(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

const COMMON_DOMAINS = [
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'aol.com', 'icloud.com',
  'comcast.net', 'msn.com', 'live.com', 'att.net', 'sbcglobal.net', 'verizon.net',
];

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const kept = row[j] ?? 0;
      row[j] = Math.min(kept + 1, (row[j - 1] ?? 0) + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = kept;
    }
  }
  return row[b.length] ?? 0;
}

/** "parent@gmial.com" suggests "parent@gmail.com". Null when the domain looks right. */
export function emailSuggestion(value: string): string | null {
  const match = /^([^\s@]+)@([^\s@]+)$/.exec(value.trim());
  if (!match) return null;
  const [, local = '', domain = ''] = match;
  const lower = domain.toLowerCase();
  if (COMMON_DOMAINS.includes(lower)) return null;
  const close = COMMON_DOMAINS.find((known) => distance(lower, known) <= 2);
  return close ? `${local}@${close}` : null;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** A US phone number: ten digits, with or without a leading 1 and any punctuation. */
export function isUsPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
}

/**
 * A Medicare Beneficiary Identifier (CMS): 11 characters, dashes and spaces ignored. Position
 * 1 is a digit 1 to 9; 4, 7, 10 and 11 are digits; 2, 5, 8 and 9 are letters; 3 and 6 are
 * letters or digits. The letters S, L, O, I, B and Z are never used.
 */
export function isMedicareNumber(value: string): boolean {
  const letter = '[AC-HJKMNP-RT-Y]';
  const either = '[AC-HJKMNP-RT-Y0-9]';
  const pattern = new RegExp(
    `^[1-9]${letter}${either}[0-9]${letter}${either}[0-9]${letter}${letter}[0-9][0-9]$`,
  );
  return pattern.test(value.replace(/[\s-]/g, '').toUpperCase());
}

/** Shows a Medicare number as the card does: 1EG4-TE5-MK72. Keeps at most 11 characters. */
export function formatMedicareNumber(value: string): string {
  const plain = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 11);
  return [plain.slice(0, 4), plain.slice(4, 7), plain.slice(7)].filter(Boolean).join('-');
}

export function isSsnLast4(value: string): boolean {
  return /^\d{4}$/.test(value.trim());
}
