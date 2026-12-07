import { VIS } from '../data/vaccineInfo';
import type { Signature, SignupDraft } from '../types';

interface SigningContext {
  now: Date;
  userAgent: string;
  consentVersion: string;
  /** Box 1 exactly as the signer read it, with the names filled in. */
  consentText: string;
  /** Version of The One Care's Terms of Use and Privacy Notice agreed to. */
  termsVersion: string;
}

/**
 * Builds the record stored with a submitted sign-up (SPEC 5.7, Hailey review Dec 2026): who
 * signed and in what role, the typed name, the time, the consent text and its version, the
 * terms version, the edition of each Vaccine Information Statement shown, and the user agent.
 * Returns null until a signer is chosen. Whether the draft may be submitted at all is decided
 * by the canSubmit selector.
 */
export function buildSignature(draft: SignupDraft, context: SigningContext): Signature | null {
  const { sign } = draft;
  if (sign.signerRole === null || sign.signerName.trim() === '') return null;
  if (sign.method === 'drawn' && sign.drawing === null) return null;
  return {
    signerName: sign.signerName.trim().replace(/\s+/g, ' '),
    signerRole: sign.signerRole,
    method: sign.method,
    drawing: sign.method === 'drawn' ? sign.drawing : null,
    signedAt: context.now.toISOString(),
    consentVersion: context.consentVersion,
    consentText: context.consentText,
    termsVersion: context.termsVersion,
    vis: draft.vaccines.selections.flatMap((selection) =>
      VIS[selection.vaccineId].map((link) => ({ vaccineId: selection.vaccineId, edition: link.edition })),
    ),
    userAgent: context.userAgent,
  };
}
