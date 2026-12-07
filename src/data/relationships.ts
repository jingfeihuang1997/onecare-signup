import type { StringKey } from '../i18n';
import type { RelationshipId } from '../types';

/** Options of "Your relationship to [name]". "other" opens a free-text field (SPEC 10.1, item 8). */
export const RELATIONSHIPS: readonly { id: RelationshipId; label: StringKey }[] = [
  { id: 'child', label: 'relationship.child' },
  { id: 'spouse', label: 'relationship.spouse' },
  { id: 'parent', label: 'relationship.parent' },
  { id: 'guardian', label: 'relationship.guardian' },
  { id: 'other', label: 'relationship.other' },
];

/** Only a parent or a legal guardian may sign up, and consent for, a patient under 18. */
const FOR_MINORS: readonly { id: RelationshipId; label: StringKey }[] = [
  { id: 'parent', label: 'relationship.parent' },
  { id: 'guardian', label: 'relationship.guardianMinor' },
];

/** The choices for a patient of this age (Hailey review, Dec 2026: filtered by age). */
export function relationshipsFor(minor: boolean): readonly { id: RelationshipId; label: StringKey }[] {
  return minor ? FOR_MINORS : RELATIONSHIPS;
}

/** Relationships that give legal authority to consent for the patient. */
export function canConsentFor(relationship: RelationshipId | null, minor: boolean): boolean {
  return minor ? relationship === 'parent' || relationship === 'guardian' : relationship === 'guardian';
}
