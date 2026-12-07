import type { CardSide } from '../types';

/**
 * MOCK: pictures of a made-up insurance card, front and back, for trying the photo path in
 * the demo (Dec 2026 review). The prototype has no card reader, so only these pictures are
 * "read"; any other photo is kept for the pharmacy but its details are not filled in.
 * The marker in each picture is what the mock reader looks for.
 */
export const SAMPLE_CARD_MARKER = 'onecare-sample-card';

const FRONT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 214" data-marker="${SAMPLE_CARD_MARKER}-front">
<rect x="1" y="1" width="338" height="212" rx="14" fill="#fff" stroke="#7C867F" stroke-width="2"/>
<rect x="1" y="1" width="338" height="44" rx="14" fill="#1E5B45"/><rect x="1" y="30" width="338" height="15" fill="#1E5B45"/>
<text x="16" y="30" fill="#fff" font-family="sans-serif" font-size="16" font-weight="700">Sample Health Plan</text>
<text x="16" y="76" fill="#17201B" font-family="sans-serif" font-size="12">Plan: Sample PPO</text>
<text x="16" y="104" fill="#17201B" font-family="sans-serif" font-size="12">Member ID: SMP000123456</text>
<text x="16" y="132" fill="#17201B" font-family="sans-serif" font-size="12">Group: 0001234</text>
<text x="16" y="196" fill="#B42318" font-family="sans-serif" font-size="13" font-weight="700">SAMPLE · NOT A REAL CARD</text>
</svg>`;

const BACK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 214" data-marker="${SAMPLE_CARD_MARKER}-back">
<rect x="1" y="1" width="338" height="212" rx="14" fill="#fff" stroke="#7C867F" stroke-width="2"/>
<text x="16" y="40" fill="#17201B" font-family="sans-serif" font-size="12">Pharmacy benefits</text>
<text x="16" y="70" fill="#17201B" font-family="sans-serif" font-size="12">RxBIN 000000</text>
<text x="16" y="96" fill="#17201B" font-family="sans-serif" font-size="12">RxPCN SAMPLE</text>
<text x="16" y="196" fill="#B42318" font-family="sans-serif" font-size="13" font-weight="700">SAMPLE · NOT A REAL CARD</text>
</svg>`;

/** The sample picture of one side, as a data URL like a photo the person added. */
export function sampleCardImage(side: CardSide): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(side === 'front' ? FRONT : BACK)}`;
}

/** True for one of the sample pictures above. */
export function isSampleCard(image: Blob | string): boolean {
  return typeof image === 'string' && decodeURIComponent(image).includes(SAMPLE_CARD_MARKER);
}
