import type { StringKey } from '../i18n';
import type { Vaccine, VaccineId, VaccineProduct } from '../types';

// The vaccines of SPEC 5.3, plus RSV during pregnancy as a choice of its own (Hailey review,
// Dec 2026). Names and "Why it matters" copy are in the dictionaries
// (vaccine.<id>.name, vaccine.<id>.short, vaccine.<id>.why).
//
// displayOrder is the tie-break inside each group of the list.
//
// Product lists and the note under each product (product.<id>.details) follow the corrected
// notes and confirmed ages of the Hailey review of Dec 4, 2026. Ages come from the product
// labels quoted there. Which products a clinic stocks comes from its VaxMax setup later.
// See docs/TO-BE-VERIFIED.md.

interface Ages {
  suggestedFromAge?: number;
  minAge?: number;
  maxAge?: number;
}

function product(id: string, name: string, shortName: string, ages: Ages = {}): VaccineProduct {
  // data.test.ts checks that every one of these keys exists in the dictionaries.
  return { id, name, shortName, details: `product.${id}.details` as StringKey, ...ages };
}

export const VACCINES: readonly Vaccine[] = [
  {
    id: 'flu',
    displayOrder: 1,
    products: [
      product('fluzone-hd', 'Fluzone High-Dose', 'Fluzone High-Dose', { suggestedFromAge: 65, minAge: 65 }),
      product('fluad', 'Fluad', 'Fluad', { suggestedFromAge: 65, minAge: 65 }),
      product('flublok', 'Flublok', 'Flublok', { minAge: 9 }),
      product('fluzone', 'Fluzone', 'Fluzone'),
      product('mflusiva', 'mFLUSIVA (Moderna)', 'mFLUSIVA', { minAge: 50 }),
    ],
  },
  {
    id: 'covid',
    displayOrder: 2,
    products: [
      product('spikevax', 'Spikevax (Moderna)', 'Spikevax'),
      product('mnexspike', 'mNEXSPIKE (Moderna)', 'mNEXSPIKE', { minAge: 12 }),
      product('comirnaty', 'Comirnaty (Pfizer)', 'Comirnaty', { minAge: 5 }),
      product('nuvaxovid', 'Nuvaxovid (Sanofi)', 'Nuvaxovid', { minAge: 12 }),
    ],
  },
  {
    id: 'rsv',
    displayOrder: 3,
    // "RSV for adults 50 and older": the pharmacist picks the product.
    pharmacistPicks: true,
    products: [
      product('arexvy', 'Arexvy (GSK)', 'Arexvy'),
      product('abrysvo', 'Abrysvo (Pfizer)', 'Abrysvo'),
      product('mresvia', 'mResvia (Moderna)', 'mResvia'),
    ],
  },
  {
    id: 'rsvPregnancy',
    displayOrder: 4,
    products: [product('abrysvo-pregnancy', 'Abrysvo (Pfizer)', 'Abrysvo', { minAge: 18 })],
  },
  {
    id: 'tdap',
    displayOrder: 5,
    products: [
      product('boostrix', 'Boostrix (GSK)', 'Boostrix', { minAge: 10 }),
      product('adacel', 'Adacel (Sanofi)', 'Adacel', { minAge: 10, maxAge: 64 }),
    ],
  },
  {
    id: 'shingles',
    displayOrder: 6,
    products: [product('shingrix', 'Shingrix (GSK)', 'Shingrix')],
  },
  {
    id: 'pneumococcal',
    displayOrder: 7,
    products: [
      product('prevnar20', 'Prevnar 20 (Pfizer)', 'Prevnar 20'),
      product('capvaxive', 'Capvaxive (Merck)', 'Capvaxive'),
      product('vaxneuvance', 'Vaxneuvance (Merck)', 'Vaxneuvance'),
      product('pneumovax23', 'Pneumovax 23 (Merck)', 'Pneumovax 23'),
    ],
  },
  {
    id: 'hepb',
    displayOrder: 8,
    products: [
      product('heplisav-b', 'Heplisav-B (Dynavax)', 'Heplisav-B', { minAge: 18 }),
      product('engerix-b', 'Engerix-B (GSK)', 'Engerix-B'),
      product('recombivax-hb', 'Recombivax HB (Merck)', 'Recombivax HB'),
    ],
  },
  {
    id: 'hepa',
    displayOrder: 9,
    products: [
      product('havrix', 'Havrix (GSK)', 'Havrix'),
      product('vaqta', 'Vaqta (Merck)', 'Vaqta'),
    ],
  },
  {
    id: 'mmr',
    displayOrder: 10,
    products: [
      product('mmr-ii', 'M-M-R II (Merck)', 'M-M-R II'),
      product('priorix', 'Priorix (GSK)', 'Priorix'),
    ],
  },
  {
    id: 'varicella',
    displayOrder: 11,
    products: [product('varivax', 'Varivax (Merck)', 'Varivax')],
  },
  {
    id: 'polio',
    displayOrder: 12,
    products: [product('ipol', 'IPOL (Sanofi)', 'IPOL')],
  },
  {
    id: 'menacwy',
    displayOrder: 13,
    products: [
      product('menquadfi', 'MenQuadfi (Sanofi)', 'MenQuadfi'),
      product('menveo', 'Menveo (GSK)', 'Menveo', { maxAge: 55 }),
    ],
  },
  {
    id: 'dtap',
    displayOrder: 14,
    products: [
      product('daptacel', 'Daptacel (Sanofi)', 'Daptacel', { maxAge: 6 }),
      product('infanrix', 'Infanrix (GSK)', 'Infanrix', { maxAge: 6 }),
    ],
  },
  {
    id: 'hib',
    displayOrder: 15,
    products: [
      product('acthib', 'ActHIB (Sanofi)', 'ActHIB'),
      product('pedvaxhib', 'PedvaxHIB (Merck)', 'PedvaxHIB'),
      product('hiberix', 'Hiberix (GSK)', 'Hiberix'),
    ],
  },
  {
    id: 'rotavirus',
    displayOrder: 16,
    products: [
      product('rotateq', 'RotaTeq (Merck)', 'RotaTeq'),
      product('rotarix', 'Rotarix (GSK)', 'Rotarix'),
    ],
  },
  {
    id: 'hpv',
    displayOrder: 17,
    products: [product('gardasil9', 'Gardasil 9 (Merck)', 'Gardasil 9')],
  },
];

export const VACCINE_IDS: readonly VaccineId[] = VACCINES.map((vaccine) => vaccine.id);

const BY_ID = new Map(VACCINES.map((vaccine) => [vaccine.id, vaccine]));

export function getVaccine(id: VaccineId): Vaccine {
  const vaccine = BY_ID.get(id);
  if (!vaccine) throw new Error(`Unknown vaccine: ${id}`);
  return vaccine;
}

/** Products the label allows at this age. Until the age is known, all of them. */
export function productsForAge(vaccine: Vaccine, age: number | null): VaccineProduct[] {
  if (age === null) return vaccine.products;
  return vaccine.products.filter(
    (item) => (item.minAge === undefined || age >= item.minAge) && (item.maxAge === undefined || age <= item.maxAge),
  );
}
