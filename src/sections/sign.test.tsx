import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SEED_CLINIC } from '../data/seed';
import type { SignupServices } from '../services';
import { STORAGE_KEY, buildCalendarFile } from '../state';
import {
  atPath,
  head,
  main,
  passHelper,
  passInsurance,
  passPatientFound,
  passPatientNotFound,
  passSign,
  passVaccines,
  path,
  press,
  start,
  typePatient,
} from '../test/app';
import type { SignupDraft } from '../types';

// Consent and signature, and Done (SPEC 5.7, 5.8, Hailey review Dec 2026).

interface Route {
  option: '/a' | '/b';
  /** Maria has a record and is signed up by Ana; Daniel has none and signs up himself. */
  patient: 'maria' | 'daniel';
  overrides?: Partial<SignupServices>;
  /** Tick these vaccines instead of "I'm not sure". */
  vaccines?: string[];
  /** Answer to "Does ... have health insurance?" instead of "No". */
  insurance?: string;
}

async function toSign({ option, patient, overrides, vaccines, insurance }: Route) {
  const helperPath = patient === 'maria';
  const choice = option === '/a' ? (helperPath ? 'Someone else' : 'Myself') : helperPath ? "Someone I'm helping" : 'Me';
  const at = (section: string) => (option === '/a' ? `/a/signup/${section}` : `/b/${section}`);
  const view = await start(option, choice, undefined, overrides);
  if (helperPath) {
    await passPatientFound();
    await atPath(at('helper'));
    await passHelper();
  } else {
    await passPatientNotFound();
  }
  await atPath(at('vaccines'));
  if (vaccines) {
    for (const name of vaccines) {
      await userEvent.click(within(main().getByText(name).closest('.oc-vax') as HTMLElement).getByRole('checkbox'));
    }
    await press('Continue');
  } else {
    await passVaccines();
  }
  await atPath(at('insurance'));
  if (insurance) {
    await userEvent.click(main().getByRole('radio', { name: insurance }));
    await press('Continue');
  } else {
    await passInsurance();
  }
  await atPath(at('extras'));
  await press('Skip for now');
  await atPath(at('sign'));
  return view;
}

const tick = (name: RegExp) => userEvent.click(main().getByRole('checkbox', { name }));
const PHARMACY = /^Consent to vaccination/;
const ONECARE = /^The One Care consent/;
const typeName = async (name: string) => {
  await userEvent.clear(main().getByLabelText('Type your full name to sign'));
  await userEvent.type(main().getByLabelText('Type your full name to sign'), name);
};

function spySubmit() {
  const sent: SignupDraft[] = [];
  const submitSignup = vi.fn((draft: SignupDraft) => {
    sent.push(structuredClone(draft));
    return Promise.resolve({ confirmationId: 'OC-TEST-0001' });
  });
  return { sent, overrides: { submitSignup } };
}

describe('Consent and signature: the review', () => {
  it('A: the folded panels above are the review, and the lead says this is the last step', async () => {
    await toSign({ option: '/a', patient: 'maria' });
    expect(main().getByText('Last step: review and sign. Select any section above to check or change it.')).toBeInTheDocument();
    expect(main().queryByText('Shots')).not.toBeInTheDocument();
    expect(head('Patient')).toHaveTextContent('Maria Lopez · Apr 12, 1954');
    expect(head('Your details')).toHaveTextContent('Ana Lopez · Daughter or son · (313) 555-0142');
    expect(head('Insurance')).toHaveTextContent('No insurance');
  });

  it('B: a review list; a row opens that step and Continue comes back to Sign', async () => {
    await toSign({ option: '/b', patient: 'maria' });
    expect(main().getByText('Last step: review and sign. Select any line below to change it.')).toBeInTheDocument();
    const rows = main().getByText('Shots').closest('.oc-review') as HTMLElement;
    expect(within(rows).getAllByRole('button').map((row) => row.textContent)).toEqual([
      'WhoMaria Lopez · Apr 12, 1954',
      'YouAna Lopez · Daughter or son · (313) 555-0142',
      'ShotsNot sure yet. The pharmacist will go through it.',
      'CardNo insurance',
      // Nothing was added, but the record already holds an address.
      'ExtrasAddress added',
    ]);

    await userEvent.click(within(rows).getByRole('button', { name: /^Card/ }));
    await atPath('/b/insurance');
    await press('Continue');
    await atPath('/b/sign');
  });
});

describe('Consent and signature: who signs', () => {
  it('helping an adult: asked before signing; Ana is Maria\'s daughter, not her legal representative', async () => {
    await toSign({ option: '/a', patient: 'maria' });
    const who = within(main().getByRole('group', { name: 'Who is signing?' }));
    expect(who.getAllByRole('radio')).toHaveLength(2);
    for (const radio of who.getAllByRole('radio')) expect(radio).not.toBeChecked();
    expect(who.getByText('Only Maria, or their legal guardian or representative, can sign for an adult.')).toBeInTheDocument();
    expect(main().getByText('Choose who is signing.')).toBeInTheDocument();
    expect(main().queryByLabelText(/type your full name to sign$/i)).not.toBeInTheDocument();

    // Ana is a daughter: said at once, with the way to change it, and Sign up stays off.
    await userEvent.click(who.getByRole('radio', { name: /^Ana Lopez, as Maria's legal guardian/ }));
    expect(
      main().getByText(/^Only a legal guardian or representative can sign for Maria\. In Your details you are Maria’s daughter or son\./),
    ).toBeInTheDocument();
    expect(main().getByText('Have Maria sign, or change your relationship to legal guardian or representative.')).toBeInTheDocument();
    expect(main().getByRole('button', { name: 'Sign up Maria' })).toBeDisabled();

    // Maria signs herself: the device goes to her.
    await userEvent.click(who.getByRole('radio', { name: /^Maria Lopez will sign/ }));
    expect(main().getByText('Please hand the device to Maria. Only Maria can sign for themselves.')).toBeInTheDocument();
    const field = main().getByLabelText('Maria: type your full name to sign');
    expect(field).toHaveValue('');
    expect(field).toHaveAccessibleDescription('Type it as shown: Maria Lopez');

    // Back to Ana: "Change your relationship" opens Your details.
    await userEvent.click(who.getByRole('radio', { name: /^Ana Lopez, as Maria's legal guardian/ }));
    await press('Change your relationship');
    await atPath('/a/signup/helper');
  });

  it('signing up yourself, then signing as the legal guardian: your details are added right here', async () => {
    await toSign({ option: '/a', patient: 'daniel' });
    const who = () => within(main().getByRole('group', { name: 'Who is signing?' }));
    await userEvent.click(who().getByRole('radio', { name: /^I am Daniel's legal guardian or representative/ }));
    const details = within(main().getByRole('region', { name: 'Your details' }));
    expect(details.getByLabelText(/^Your relationship/)).toHaveValue('guardian');
    // Not a section of its own: it is filled in here.
    expect(screen.queryByRole('button', { name: /^Your details/ })).not.toBeInTheDocument();
    expect(main().getByText('Fill in your details above.')).toBeInTheDocument();
    expect(main().getByText(/^I confirm that I am \(your name\), that I am Daniel Brooks's legal representative/)).toBeInTheDocument();

    await userEvent.type(details.getByLabelText('Your first name'), 'Ana');
    await userEvent.type(details.getByLabelText('Your last name'), 'Brooks');
    await userEvent.type(details.getByLabelText('Your mobile number'), '3135550142');
    expect(main().queryByText('Fill in your details above.')).not.toBeInTheDocument();
    expect(main().getByLabelText('Type your full name to sign')).toHaveAccessibleDescription('Type it as shown: Ana Brooks');

    // Daniel signs after all: back to signing up himself.
    await userEvent.click(who().getByRole('radio', { name: /^Daniel Brooks will sign/ }));
    expect(who().getByRole('radio', { name: /^I am Daniel Brooks/ })).toBeChecked();
    expect(main().queryByRole('region', { name: 'Your details' })).not.toBeInTheDocument();
    expect(main().getByText(/^I confirm that I am Daniel Brooks, the person named in this form/)).toBeInTheDocument();
  });

  it('a legal representative may sign for an adult, or the adult signs', async () => {
    await start('/a', 'Someone else');
    await passPatientFound();
    await atPath('/a/signup/helper');
    await passHelper('Legal guardian or representative');
    await atPath('/a/signup/vaccines');
    await passVaccines();
    await atPath('/a/signup/insurance');
    await passInsurance();
    await atPath('/a/signup/extras');
    await press('Skip for now');
    await atPath('/a/signup/sign');
    const who = within(main().getByRole('group', { name: 'Who is signing?' }));
    await userEvent.click(who.getByRole('radio', { name: /^Ana Lopez/ }));
    expect(main().queryByText(/^Only a legal guardian or representative can sign/)).not.toBeInTheDocument();
    expect(main().getByText(/^I confirm that I am Ana Lopez, that I am Maria Lopez's legal representative/)).toBeInTheDocument();
    await userEvent.click(who.getByRole('radio', { name: /^Maria Lopez/ }));
    expect(main().getByText(/^I confirm that I am Maria Lopez, the person named in this form/)).toBeInTheDocument();
  });

  it('a parent signs for a child: said plainly, with where it comes from', async () => {
    await start('/a', 'Someone else');
    await typePatient({ firstName: 'Leo', lastName: 'Brooks', dob: { month: '06', day: '01', year: '2015' } });
    await main().findByText(/on file yet/);
    await press('Continue');
    await atPath('/a/signup/helper');
    await passHelper('Parent');
    await atPath('/a/signup/vaccines');
    await passVaccines();
    await atPath('/a/signup/insurance');
    await userEvent.click(main().getByRole('radio', { name: 'No' }));
    // No Vaccines for Children here: the parent continues only by choosing to pay.
    expect(main().getByText(/^Vaccines for children with Medicaid or without insurance are free/)).toBeInTheDocument();
    await userEvent.click(main().getByRole('checkbox', { name: /^I understand, and I would like to continue and pay/ }));
    await press('Continue');
    await atPath('/a/signup/extras');
    await press('Skip for now');
    await atPath('/a/signup/sign');

    // No choice to make: only the parent or legal guardian can sign.
    expect(main().queryAllByRole('radio', { name: /sign/ })).toHaveLength(0);
    expect(main().getByText('Who is signing?')).toBeInTheDocument();
    expect(main().getByText("Ana Lopez signs as Leo's parent.")).toHaveClass('oc-q__text');
    expect(
      main().getByText('For a patient under 18, only a parent or legal guardian can sign. This comes from Your details.'),
    ).toBeInTheDocument();
    expect(main().getByText(/^I confirm that I am Ana Lopez, that I am Leo Brooks's parent/)).toBeInTheDocument();
    expect(main().getByLabelText('Type your full name to sign')).toHaveAccessibleDescription('Type it as shown: Ana Lopez');
    await press('Change your details');
    await atPath('/a/signup/helper');

    // "Not sure" still ends in shots, so Done gives the "After the Shots" sheet for a child.
    await userEvent.click(head('Consent and signature'));
    await atPath('/a/signup/sign');
    await passSign('Sign up Leo');
    await atPath('/a/done');
    expect(main().getByRole('link', { name: /^After the shots/ })).toBeInTheDocument();
    // No insurance, so no cards to bring.
    const bring = within(main().getByRole('heading', { name: 'What to bring' }).parentElement as HTMLElement);
    expect(bring.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Photo ID',
      'A short-sleeved or loose top',
    ]);
  });

  it('signing up yourself: you sign, unless you say otherwise, and box 1 is in the first person', async () => {
    await toSign({ option: '/a', patient: 'daniel' });
    const who = within(main().getByRole('group', { name: 'Who is signing?' }));
    expect(who.getByRole('radio', { name: /^I am Daniel Brooks/ })).toBeChecked();
    expect(who.getByRole('radio', { name: /^I am Daniel's legal guardian/ })).not.toBeChecked();
    // The identity statement is in bold.
    expect(main().getByText(/^I confirm that I am Daniel Brooks, the person named in this form/).tagName).toBe('STRONG');
    expect(main().getByRole('button', { name: 'Sign up' })).toBeInTheDocument();
  });
});

describe('Consent and signature: what is signed', () => {
  it('two boxes, both unticked; billing is mentioned only when there is insurance', async () => {
    await toSign({ option: '/a', patient: 'maria' });
    expect(main().getAllByRole('checkbox')).toHaveLength(2);
    for (const box of main().getAllByRole('checkbox')) expect(box).not.toBeChecked();
    expect(main().queryByText(/to bill/)).not.toBeInTheDocument();
    expect(main().getByText("I have read and agree to The One Care's Terms of Use and Privacy Notice.")).toBeInTheDocument();
    expect(main().getByRole('link', { name: /^Terms of Use/ })).toHaveAttribute('href', 'https://theonecare.ai/termsofuse');
    expect(main().getByRole('link', { name: /^Privacy Notice/ })).toHaveAttribute('target', '_blank');
    expect(main().getByText('I agree that ticking these boxes and typing my name counts as my signature.')).toBeInTheDocument();
  });

  it('links the Vaccine Information Statement of each vaccine picked, in three languages, with its edition', async () => {
    await toSign({ option: '/a', patient: 'daniel', vaccines: ['Influenza (flu)', 'Pneumococcal'] });
    const vis = within(main().getByRole('heading', { name: 'Vaccine Information Statements' }).parentElement as HTMLElement);
    const items = vis.getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toHaveLength(3);
    expect(items[0]).toMatch(/^Flu · English.* · Español.* · 中文.* · Edition of Jan 31, 2025$/);
    expect(vis.getAllByRole('link', { name: /^English/ })[0]).toHaveAttribute(
      'href',
      'https://www.cdc.gov/vaccines/hcp/current-vis/influenza-inactivated.html',
    );
    expect(items[1]).toMatch(/^Pneumococcal conjugate/);
    expect(items[2]).toMatch(/^Pneumococcal polysaccharide/);
  });
});

describe('Consent and signature: submitting', () => {
  it('Sign up stays disabled, saying what is still needed, until the name matches and both boxes are ticked', async () => {
    const { sent, overrides } = spySubmit();
    await toSign({ option: '/a', patient: 'daniel', overrides });
    const button = main().getByRole('button', { name: 'Sign up' });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription(/To sign up, please:.*Type the name exactly as Daniel Brooks\..*Tick both boxes\./);
    await tick(PHARMACY);
    await tick(ONECARE);
    expect(button).toBeDisabled();
    await typeName('daniel brooks');
    expect(button).toBeEnabled();
    expect(main().queryByText('To sign up, please:')).not.toBeInTheDocument();
    expect(sent).toHaveLength(0);
  });

  it('the typed name must match the signer on file: a near miss gets "Did you mean", anything else an error', async () => {
    const { sent, overrides } = spySubmit();
    await toSign({ option: '/a', patient: 'daniel', overrides });
    await tick(PHARMACY);
    await tick(ONECARE);
    const field = () => main().getByLabelText('Type your full name to sign');

    await typeName('Daniel Brook');
    expect(main().getByText('Daniel Brooks', { selector: 'strong' })).toBeInTheDocument();
    await press('Replace with Daniel Brooks');
    expect(field()).toHaveValue('Daniel Brooks');
    expect(field()).toHaveFocus();
    expect(main().getByRole('button', { name: 'Sign up' })).toBeEnabled();

    await typeName('Totally Different Person');
    await userEvent.tab();
    expect(field()).toHaveAccessibleDescription(/This is not the name on file for the person signing \(Daniel Brooks\)\./);
    expect(main().getByRole('button', { name: 'Sign up' })).toBeDisabled();
    expect(sent).toHaveLength(0);

    await typeName('daniel brooks');
    await press('Sign up');
    await atPath('/a/done');
    expect(sent).toHaveLength(1);
  });

  it('can sign by drawing too, and then a drawing is needed', async () => {
    const { sent, overrides } = spySubmit();
    await toSign({ option: '/a', patient: 'daniel', overrides });
    await tick(PHARMACY);
    await tick(ONECARE);
    await typeName('Daniel Brooks');
    await press('Draw');
    expect(main().getByText('Draw your signature in the box.')).toBeInTheDocument();
    expect(main().getByRole('button', { name: 'Sign up' })).toBeDisabled();
    expect(sent).toHaveLength(0);
  });

  it('sends the signature record: who, the consent text, the terms version and each VIS edition', async () => {
    const { sent, overrides } = spySubmit();
    await toSign({ option: '/a', patient: 'maria', vaccines: ['Influenza (flu)'], overrides });
    await passSign('Sign up Maria');
    await atPath('/a/done');
    const signature = sent[0]?.signature;
    expect(signature).toMatchObject({
      signerName: 'Maria Lopez',
      signerRole: 'patient',
      consentVersion: 'draft-2026-12',
      termsVersion: 'terms-2026-08-08',
      vis: [{ vaccineId: 'flu', edition: '2025-01-31' }],
    });
    expect(signature?.consentText).toMatch(/^I confirm that I am Maria Lopez, the person named in this form/);
    expect(signature?.consentText).toMatch(/I can change my mind at any time\.$/);
  });

  it('names the sections that still need finishing, each a link to it', async () => {
    const { sent, overrides } = spySubmit();
    await start('/a', 'Someone else', undefined, overrides);
    await passPatientNotFound();
    await atPath('/a/signup/helper');
    await userEvent.click(head('Consent and signature'));
    await atPath('/a/signup/sign');
    await tick(PHARMACY);
    await tick(ONECARE);
    expect(main().getByText(/^Finish these sections:/)).toHaveTextContent(
      'Finish these sections: Your details · Vaccines · Insurance.',
    );
    expect(main().getByRole('button', { name: /^Sign up/ })).toBeDisabled();
    expect(sent).toHaveLength(0);
    await press('Vaccines');
    await atPath('/a/signup/vaccines');
  });

  it('says so when the sign-up could not be sent, with the pharmacy phone, and lets the person try again', async () => {
    const submitSignup = vi
      .fn<SignupServices['submitSignup']>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ confirmationId: 'OC-TEST-0002' });
    await toSign({ option: '/a', patient: 'maria', overrides: { submitSignup } });
    await passSign('Sign up Maria');
    expect(
      await main().findByText(
        'Your sign-up was not sent. Please try again. If the problem continues, call Cedar Lane Pharmacy at [pharmacy phone].',
      ),
    ).toBeInTheDocument();
    expect(path()).toBe('/a/signup/sign');
    await press('Sign up Maria');
    await atPath('/a/done');
  });
});

describe('Done', () => {
  it.each([
    { option: '/a' as const, patient: 'maria' as const, button: 'Sign up Maria', title: 'Maria is signed up' },
    { option: '/a' as const, patient: 'daniel' as const, button: 'Sign up', title: 'You are signed up' },
    { option: '/b' as const, patient: 'maria' as const, button: "Sign and get Maria's pass", title: "Maria's pass is ready." },
    { option: '/b' as const, patient: 'daniel' as const, button: 'Sign and get my pass', title: 'Your pass is ready.' },
  ])('$option, $patient: a full sign-up ends on Done', async ({ option, patient, button, title }) => {
    await toSign({ option, patient });
    await passSign(button);
    await atPath(`${option}/done`);
    expect(screen.getByRole('heading', { level: 1, name: title })).toHaveFocus();
    expect(main().getByText('Tue, Dec 1, 2026 at 10:00 AM')).toBeInTheDocument();
    expect(main().getByText('Cedar Lane Pharmacy · [Clinic address]')).toBeInTheDocument();
    expect(main().getByText(/^Confirmation number: OC-MOCK-\d{4}$/)).toBeInTheDocument();
  });

  it('A: what to bring, how to cancel, the VIS links, and what is still open', async () => {
    // "Not sure" about insurance: the cards are still worth bringing.
    await toSign({
      option: '/a',
      patient: 'maria',
      vaccines: ['Influenza (flu)', 'RSV for adults 50 and older'],
      insurance: "I'm not sure",
    });
    await passSign('Sign up Maria');
    await atPath('/a/done');

    expect(main().getByText('Vaccines requested')).toBeInTheDocument();
    const requested = within(main().getByText('Vaccines requested').closest('.oc-card') as HTMLElement);
    expect(requested.getByText('Flu').closest('span')).toHaveTextContent('Flu · Fluzone High-Dose');
    const bring = within(main().getByRole('heading', { name: 'What to bring' }).parentElement as HTMLElement);
    expect(bring.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Photo ID',
      'Insurance and Medicare cards',
      'A short-sleeved or loose top',
    ]);
    expect(bring.getByText(/^Need to cancel or change\? Call Cedar Lane Pharmacy at \[pharmacy phone\]/)).toBeInTheDocument();
    expect(main().getByRole('heading', { name: 'Vaccine Information Statements' })).toBeInTheDocument();
    // "After the Shots" is for children only.
    expect(main().queryByRole('link', { name: /^After the shots/ })).not.toBeInTheDocument();

    // Maria's address is on file; only the health questions are open. Race is never listed.
    const open = within(main().getByRole('heading', { name: 'Still open' }).closest('.oc-card') as HTMLElement);
    expect(open.getAllByRole('button').map((row) => row.textContent)).toEqual(['Health questionsAnswer the health questions']);
  });

  it('a "Still open" row leads to the optional details and back to Done', async () => {
    await toSign({ option: '/a', patient: 'daniel' });
    await passSign('Sign up');
    await atPath('/a/done');
    await press(/^Home address/);
    await atPath('/a/signup/extras');
    await press('Type the address by hand');
    await userEvent.type(main().getByLabelText('Street address'), '57 Birch Rd');
    await userEvent.type(main().getByLabelText('City'), 'Dearborn');
    await userEvent.selectOptions(main().getByLabelText('State'), 'MI');
    await userEvent.type(main().getByLabelText('ZIP code'), '48124');
    await press('Continue to sign');
    await atPath('/a/done');
    expect(main().queryByRole('button', { name: /^Home address/ })).not.toBeInTheDocument();
  });

  it('B: the finished pass has every stamp and its own wording', async () => {
    await toSign({ option: '/b', patient: 'maria', vaccines: ['COVID-19'] });
    await passSign("Sign and get Maria's pass");
    await atPath('/b/done');

    const pass = within(screen.getByRole('region', { name: 'Clinic pass' }));
    expect(pass.getByText('Maria Lopez')).toHaveClass('oc-pass__title');
    expect(pass.getByRole('navigation', { name: 'Pass progress. All steps done' })).toBeInTheDocument();
    expect(pass.getByText('Shots requested')).toBeInTheDocument();
    expect(pass.getByText('COVID-19').closest('span')).toHaveTextContent('COVID-19 · Spikevax (Moderna)');
    expect(main().getByRole('button', { name: 'Get a pass for someone else' })).toBeInTheDocument();
  });

  it('"Add to calendar" downloads an .ics file with the details and an alert', async () => {
    const blobs: Blob[] = [];
    const createObjectURL = vi.fn((blob: Blob) => {
      blobs.push(blob);
      return 'blob:calendar';
    });
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    let filename = '';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      filename = this.download;
    });
    try {
      await toSign({ option: '/a', patient: 'maria', vaccines: ['Influenza (flu)'] });
      await passSign('Sign up Maria');
      await atPath('/a/done');
      await press('Add to calendar');

      expect(click).toHaveBeenCalledOnce();
      expect(filename).toBe('vaccination-clinic.ics');
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:calendar');
      const blob = blobs[0];
      if (!blob) throw new Error('a file was offered');
      const text = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsText(blob);
      });
      expect(text).toContain('BEGIN:VTIMEZONE');
      expect(text).toContain('DTSTART;TZID=America/Detroit:20261201T100000');
      expect(text).toContain('SUMMARY:Vaccination clinic at Cedar Lane Pharmacy');
      expect(text).toContain('DESCRIPTION:For: Maria Lopez\\nVaccines: Flu\\nConfirmation number: OC-MOCK-');
      expect(text).toContain('TRIGGER:-P1D');
    } finally {
      click.mockRestore();
    }
  });

  it('"Add another family member" asks the helper to confirm, and offers to copy the address', async () => {
    await toSign({ option: '/a', patient: 'daniel' });
    await passSign('Sign up');
    await atPath('/a/done');
    await press('Add another family member');
    await atPath('/a');
    expect(screen.queryByText('Welcome back')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /^Someone else/ }));
    await atPath('/a/signup/patient');
    expect(main().getByLabelText('First name')).toHaveValue('');
    // The email is kept: the same person is filling in the form.
    expect(main().getByLabelText('Email for the confirmation')).toHaveValue('test@example.com');
    await typePatient({ firstName: 'Ana', lastName: 'Brooks', dob: { month: '01', day: '02', year: '1990' } });
    await main().findByText(/on file yet/);
    await press('Continue');
    await atPath('/a/signup/helper');
    // Daniel signed up himself, so he is now the helper, to confirm first.
    expect(main().getByRole('heading', { name: 'Are you still Daniel Brooks?' })).toBeInTheDocument();
    await press('Yes, that is me');
    expect(main().getByLabelText('Your first name')).toHaveValue('Daniel');
  });

  it('saves nothing unless the person chose to, and "Forget" is in the footer of every page', async () => {
    const view = await toSign({ option: '/a', patient: 'maria' });
    await passSign('Sign up Maria');
    await atPath('/a/done');
    expect(main().queryByText(/^Saved on this device/)).not.toBeInTheDocument();
    expect(view.storage.getItem(STORAGE_KEY) ?? '').not.toContain('"patients":[{');
    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: /^Powered by/ })).toHaveAttribute('href', 'https://theonecare.ai/trust-center');
    await userEvent.click(footer.getByRole('button', { name: 'Forget what is saved on this device' }));
    expect(footer.getByText('Your details have been removed from this device.')).toHaveFocus();
  });

  it('cannot be opened before the sign-up was sent', async () => {
    const first = await toSign({ option: '/a', patient: 'maria' });
    first.unmount();
    const { renderAt } = await import('../test/app');
    renderAt('/a/done', first.storage);
    // Nothing was saved on the device, so there is no sign-up to show: back to Start.
    await atPath('/a');
  });
});

describe('buildCalendarFile', () => {
  it('writes one event at the clinic time, in the clinic time zone', () => {
    const text = buildCalendarFile({
      clinic: SEED_CLINIC,
      title: 'Vaccination clinic at Cedar Lane Pharmacy',
      description: 'For: Maria Lopez\nVaccines: Flu, COVID-19',
      alarm: 'Vaccination clinic tomorrow',
      uid: 'OC-MOCK-0001',
      now: new Date('2026-11-14T15:30:00.000Z'),
    });
    expect(text.split('\r\n')).toEqual([
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The One Care//Vaccine sign-up//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE',
      'TZID:America/Detroit',
      'BEGIN:DAYLIGHT',
      'TZOFFSETFROM:-0500',
      'TZOFFSETTO:-0400',
      'TZNAME:EDT',
      'DTSTART:19700308T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
      'END:DAYLIGHT',
      'BEGIN:STANDARD',
      'TZOFFSETFROM:-0400',
      'TZOFFSETTO:-0500',
      'TZNAME:EST',
      'DTSTART:19701101T020000',
      'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
      'END:STANDARD',
      'END:VTIMEZONE',
      'BEGIN:VEVENT',
      'UID:OC-MOCK-0001@theonecare',
      'DTSTAMP:20261114T153000Z',
      'DTSTART;TZID=America/Detroit:20261201T100000',
      'DTEND;TZID=America/Detroit:20261201T110000',
      'SUMMARY:Vaccination clinic at Cedar Lane Pharmacy',
      'LOCATION:Cedar Lane Pharmacy\\, [Clinic address]',
      'DESCRIPTION:For: Maria Lopez\\nVaccines: Flu\\, COVID-19',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Vaccination clinic tomorrow',
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ]);
  });
});
