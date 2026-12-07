import { described } from '../test/described';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SEED_NEW_PATIENT } from '../data/seed';
import { STORAGE_KEY } from '../state';
import {
  atPath,
  head,
  main,
  passHelper,
  passInsurance,
  passPatientFound,
  passPatientNotFound,
  passVaccines,
  path,
  press,
  start,
  typePatient,
} from '../test/app';

// Save time at the clinic (SPEC 5.6 and 10.1, item 16): optional, before signing.

/** Up to the optional section. Maria has an address on file; Daniel (found: false) does not. */
async function toExtras(option: '/a' | '/b' = '/a', found = false) {
  const view = await start(option, option === '/a' ? 'Someone else' : "Someone I'm helping");
  const at = (section: string) => (option === '/a' ? `/a/signup/${section}` : `/b/${section}`);
  if (found) await passPatientFound();
  else await passPatientNotFound();
  await atPath(at('helper'));
  await passHelper();
  await atPath(at('vaccines'));
  await passVaccines();
  await atPath(at('insurance'));
  await passInsurance();
  await atPath(at('extras'));
  return view;
}

/** The highlighted block that holds the health questions. */
const healthBlock = () => main().getByRole('heading', { name: 'Health questions' }).closest('.oc-card') as HTMLElement;
/** The address suggestions only: the Race select has options too. */
const suggestions = async () => within(await main().findByRole('listbox')).getAllByRole('option');
const tick = (name: string) => userEvent.click(main().getByRole('checkbox', { name }));
/** The Yes / No / Not sure group of a question, named by the question's own text. */
const answerTo = (number: number) => within(main().getByRole('group', { name: new RegExp(`^${number}\\. `) }));
const answerAll = async (answer: 'Yes' | 'No' | 'Not sure') => {
  for (const group of main().getAllByRole('group', { name: /^\d+\. / })) {
    await userEvent.click(within(group).getByRole('button', { name: answer }));
  }
};

describe('Save time at the clinic: everything on view', () => {
  it('shows every part at once, with nothing folded', async () => {
    await toExtras();
    expect(main().getByText('Optional. Anything you add now is one less form at the clinic.')).toBeInTheDocument();
    // Without insurance the address is optional, so it is asked here (with it, in Insurance).
    for (const title of ['Health questions', "Daniel's home address (optional)"]) {
      expect(main().getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(main().getByRole('combobox', { name: 'Start typing the address' })).toBeInTheDocument();
    expect(main().getByLabelText('Phone number (optional)')).toHaveAccessibleDescription(
      described('In case the pharmacy needs to reach Daniel. Text reminders go here.'),
    );
    expect(main().getByRole('group', { name: 'How should we remind you about the visit?' })).toBeInTheDocument();
    expect(main().getByRole('group', { name: 'Race (optional). Select all that apply.' })).toBeInTheDocument();
    expect(main().getByRole('group', { name: 'Is Daniel Hispanic or Latino? (optional)' })).toBeInTheDocument();
    // Sex is asked with the patient's details.
    expect(main().queryByLabelText(/^Sex/)).not.toBeInTheDocument();
    // Nothing here folds: the only disclosure is "Why we ask".
    expect(
      within(head('Save time at the clinic').closest('.oc-panel') as HTMLElement)
        .getAllByRole('button', { expanded: false })
        .map((button) => button.textContent),
    ).toEqual(['Why we ask']);
  });

  it('highlights the health questions, says only the pharmacy sees them, and "Not started" until saved', async () => {
    await toExtras();
    expect(healthBlock()).toHaveClass('oc-card--tint');
    expect(healthBlock()).toHaveTextContent('Only Cedar Lane Pharmacy sees these answers.');
    expect(healthBlock()).toHaveTextContent('Not started');
    expect(within(healthBlock()).getByRole('button', { name: 'Answer health questions' })).toBeInTheDocument();
  });

  it('"Why we ask" explains every part of the section, with no draft notice', async () => {
    await toExtras();
    await press('Why we ask');
    expect(main().queryByText('Draft wording, not yet approved.')).not.toBeInTheDocument();
    const reasons = within(main().getByText('Health questions', { selector: 'dt' }).closest('dl') as HTMLElement);
    expect(reasons.getAllByRole('term').map((term) => term.textContent)).toEqual([
      'Health questions',
      'Home address',
      'Phone number',
      'Reminders',
      'Race',
    ]);
    expect(reasons.getByText(/^Daniel's address is used to bill their insurance/)).toBeInTheDocument();
  });

  it('race allows several answers, "Prefer not to say" stands alone, and ethnicity is its own question', async () => {
    await toExtras();
    await tick('Asian');
    await tick('White');
    expect(main().getByRole('checkbox', { name: 'Asian' })).toBeChecked();
    expect(main().getByRole('checkbox', { name: 'White' })).toBeChecked();
    await tick('Prefer not to say');
    expect(main().getByRole('checkbox', { name: 'Asian' })).not.toBeChecked();
    await userEvent.click(main().getByRole('radio', { name: 'Not Hispanic or Latino' }));
    await press('Continue to sign');
    await atPath('/a/signup/sign');
    expect(head('Save time at the clinic')).toHaveTextContent('Race added');
  });
});

describe('Save time at the clinic: phone and reminders', () => {
  it('the phone number is optional, and checked only when filled in', async () => {
    await toExtras();
    const phone = main().getByLabelText('Phone number (optional)');
    expect(phone).toHaveAttribute('type', 'tel');
    await userEvent.type(phone, '313555');
    await press('Continue to sign');
    expect(phone).toHaveAccessibleDescription(/Please enter a 10-digit phone number, for example \(313\) 555-0142\./);
    expect(phone).toHaveFocus();
    expect(path()).toBe('/a/signup/extras');

    await userEvent.type(phone, '0199');
    await press('Continue to sign');
    await atPath('/a/signup/sign');
    expect(head('Save time at the clinic')).toHaveTextContent('Phone added');
  });

  it('one reminder question: email to begin with, never text unless chosen', async () => {
    await toExtras();
    const group = within(main().getByRole('group', { name: 'How should we remind you about the visit?' }));
    expect(group.getAllByRole('radio').map((radio) => radio.closest('label')?.textContent)).toEqual([
      'Email',
      'Text message',
      'Text and email',
      'No reminders',
    ]);
    expect(group.getByRole('radio', { name: 'Email' })).toBeChecked();
    expect(main().getByText('Email reminders go to test@example.com.')).toBeInTheDocument();
    expect(main().queryByText(/^By choosing text/)).not.toBeInTheDocument();
  });

  it('a text reminder goes to the phone given earlier, with the text-message consent line', async () => {
    await toExtras();
    // The helper gave a mobile number in "Your details".
    await userEvent.click(main().getByRole('radio', { name: 'Text and email' }));
    expect(
      main().getByText(
        'By choosing text, you agree to receive text messages from Cedar Lane Pharmacy about the vaccine visit at [facility name], sent to (313) 555-0142. Message and data rates may apply. Reply STOP to stop or HELP for help. Agreeing is not required to get vaccinated.',
      ),
    ).toBeInTheDocument();
    await press('Continue to sign');
    await atPath('/a/signup/sign');
  });

  it('a text reminder with no phone number anywhere asks for one', async () => {
    await start('/a', 'Myself');
    await passPatientNotFound();
    await atPath('/a/signup/vaccines');
    await passVaccines();
    await atPath('/a/signup/insurance');
    await passInsurance();
    await atPath('/a/signup/extras');
    await userEvent.click(main().getByRole('radio', { name: 'Text message' }));
    await press('Continue to sign');
    expect(main().getByText('Please enter a phone number above for text reminders.')).toBeInTheDocument();
    expect(path()).toBe('/a/signup/extras');
    await userEvent.type(main().getByLabelText('Phone number (optional)'), '3135550123');
    await press('Continue to sign');
    await atPath('/a/signup/sign');
  });
});

describe('Save time at the clinic: health questions', () => {
  it('A: its own view; every question blank; only those for the vaccines picked', async () => {
    await toExtras('/a');
    await press('Answer health questions');

    expect(main().getByRole('heading', { name: 'Health questions' })).toHaveFocus();
    expect(main().getByText('Please answer each question. If you are not sure, choose "Not sure."')).toBeInTheDocument();
    // "I'm not sure what Daniel needs": every question, worded about Daniel.
    expect(main().getAllByRole('group', { name: /^\d+\. / })).toHaveLength(14);
    expect(main().queryAllByRole('button', { pressed: true })).toHaveLength(0);
    expect(main().getByText('1. Is Daniel sick today?')).toBeInTheDocument();
    expect(main().queryByRole('button', { name: 'Skip for now' })).not.toBeInTheDocument();
    expect(head('Save time at the clinic')).toHaveAttribute('aria-expanded', 'true');
  });

  it('must answer each question; a "Yes" to an allergy opens a box for it', async () => {
    await toExtras('/a');
    await press('Answer health questions');
    await press('Save answers');
    expect(main().getAllByText(/^Please answer each question/).length).toBeGreaterThan(1);
    expect(main().getByRole('heading', { name: 'Health questions' })).toBeInTheDocument();

    await answerAll('No');
    await userEvent.click(answerTo(2).getByRole('button', { name: 'Yes' }));
    await userEvent.type(main().getByLabelText('What is the allergy to, and what happened?'), 'Penicillin, a rash');
    await userEvent.click(answerTo(3).getByRole('button', { name: 'Yes' }));
    expect(main().getByText('The pharmacist will talk with you about this before the vaccine.')).toBeInTheDocument();
    await press('Save answers');

    expect(healthBlock()).toHaveTextContent(
      'Saved. You answered Yes or Not sure to 2 questions. The pharmacist will go over them with you.',
    );
    await press('Change answers');
    expect(answerTo(2).getByRole('button', { name: 'Yes' })).toHaveAttribute('aria-pressed', 'true');
    expect(main().getByLabelText('What is the allergy to, and what happened?')).toHaveValue('Penicillin, a rash');
  });

  it('saving with every answer No says so', async () => {
    await toExtras('/a');
    await press('Answer health questions');
    await answerAll('No');
    await press('Save answers');
    expect(healthBlock()).toHaveTextContent('Saved. You answered No to every question.');
  });

  it('B: is its own step with its own heading, and Back discards the changes', async () => {
    await toExtras('/b');
    expect(screen.getByRole('heading', { level: 1, name: 'Want to skip the clipboard?' })).toBeInTheDocument();
    await press('Answer health questions');

    expect(screen.getByRole('heading', { level: 1, name: 'Health questions about Daniel' })).toHaveFocus();
    await userEvent.click(answerTo(1).getByRole('button', { name: 'Yes' }));
    await press('Back');
    expect(screen.getByRole('heading', { level: 1, name: 'Want to skip the clipboard?' })).toBeInTheDocument();
    expect(healthBlock()).toHaveTextContent('Not started');
    expect(path()).toBe('/b/extras');
  });
});

describe('Save time at the clinic: home address', () => {
  it('suggests addresses from three characters, works with the keyboard only, and asks for a unit', async () => {
    await toExtras();
    const input = main().getByRole('combobox', { name: 'Start typing the address' });

    await userEvent.type(input, '14');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.type(input, '20 Map');
    const options = await suggestions();
    expect(options).toHaveLength(5);
    expect(options[0]).toHaveTextContent('1420 Maple StAnn Arbor, MI 48104');
    expect(options[0]).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect((await suggestions())[1]).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', (await suggestions())[1]?.id);
    await userEvent.keyboard('{Enter}');

    expect(main().queryByRole('combobox', { name: 'Start typing the address' })).not.toBeInTheDocument();
    expect(main().getByText('1420 Maple Rd, Troy, MI 48084')).toBeInTheDocument();
    await userEvent.type(main().getByLabelText('Apartment or unit (optional)'), 'Apt 4');
    expect(main().getByText('1420 Maple Rd Apt 4, Troy, MI 48084')).toBeInTheDocument();
    await press('Continue to sign');
    await atPath('/a/signup/sign');
    expect(head('Save time at the clinic')).toHaveTextContent('Address added');
  });

  it('typed by hand: a state list, and a 5-digit ZIP code', async () => {
    await toExtras();
    await press('Type the address by hand');
    await userEvent.type(main().getByLabelText('Street address'), '57 Birch Rd');
    await userEvent.type(main().getByLabelText('City'), 'Dearborn');
    await userEvent.selectOptions(main().getByLabelText('State'), 'MI');
    await userEvent.type(main().getByLabelText('ZIP code'), '4812x');
    expect(main().getByLabelText('ZIP code')).toHaveValue('4812');
    await press('Continue to sign');
    expect(main().getByLabelText('ZIP code')).toHaveAccessibleDescription(described('Please enter a 5-digit ZIP code.'));
    expect(main().getByLabelText('ZIP code')).toHaveFocus();
    await userEvent.type(main().getByLabelText('ZIP code'), '4');
    await press('Continue to sign');
    await atPath('/a/signup/sign');
  });

  it('prefills from the record when there is one, still masked', async () => {
    await toExtras('/a', true);
    expect(main().getByRole('heading', { name: "Maria's home address (optional)" })).toBeInTheDocument();
    expect(
      main().getByText('On file at Cedar Lane Pharmacy: •••• Maple St, Ann Arbor, MI ••104'),
    ).toBeInTheDocument();
    await press('Use a different address');
    expect(main().getByRole('combobox', { name: 'Start typing the address' })).toHaveValue('');
  });
});

describe('Save time at the clinic: any street', () => {
  it('suggests an address for a street that is not in the sample list, and says so when it has none', async () => {
    await toExtras();
    const input = main().getByRole('combobox', { name: 'Start typing the address' });
    await userEvent.type(input, '77 sunset blvd');
    const options = await suggestions();
    expect(options[0]).toHaveTextContent('77 Sunset BlvdAnn Arbor, MI 48104');
    expect(options).toHaveLength(5);

    await userEvent.clear(input);
    await userEvent.type(input, 'somewhere');
    expect(
      await main().findByText('No matching address was found. Please select "Type the address by hand".'),
    ).toBeInTheDocument();
    expect(main().queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Save time at the clinic: continue or skip', () => {
  it.each(['/a', '/b'] as const)('%s: "Continue to sign" and "Skip for now" are the same kind of button', async (option) => {
    await toExtras(option);
    const next = main().getByRole('button', { name: 'Continue to sign' });
    const skip = main().getByRole('button', { name: 'Skip for now' });
    expect(next).toHaveClass('oc-btn');
    expect(skip).toHaveClass('oc-btn');
    expect(skip).not.toHaveClass('oc-btn--small', 'oc-btn--link');
  });

  it.each([
    { option: '/a' as const, sign: '/a/signup/sign' },
    { option: '/b' as const, sign: '/b/sign' },
  ])('$option: skipping everything still reaches Sign', async ({ option, sign }) => {
    await toExtras(option);
    await press('Skip for now');
    await atPath(sign);
    if (option === '/a') {
      expect(head('Save time at the clinic')).toHaveTextContent('Skipped for now');
      expect(head('Save time at the clinic').closest('.oc-panel')).toHaveClass('is-done');
    }
  });

  it('when insurance will be billed, the home address is required and asked in Insurance instead', async () => {
    await start('/a', 'Myself');
    await passPatientNotFound();
    await atPath('/a/signup/vaccines');
    await passVaccines();
    await atPath('/a/signup/insurance');
    await userEvent.click(main().getByRole('radio', { name: "I'm not sure" }));
    await press('Continue');
    await atPath('/a/signup/extras');
    expect(main().getByRole('heading', { name: 'Your home address (optional)' })).toBeInTheDocument();
    // Back to Insurance: with insurance, the address becomes required, and moves there.
    await userEvent.click(head('Insurance'));
    await userEvent.click(main().getByRole('radio', { name: 'Yes' }));
    expect(main().getByRole('heading', { name: 'Your home address' })).toBeInTheDocument();
    expect(main().getByText('Required, because insurance will be billed.')).toBeInTheDocument();
    await userEvent.click(head('Save time at the clinic'));
    expect(main().queryByRole('heading', { name: /home address/ })).not.toBeInTheDocument();
    // Section 4 now holds only optional answers.
    expect(main().queryByText('Required, because insurance will be billed.')).not.toBeInTheDocument();
  });

  it('keeps what was added, and never writes health answers, sex, race or ethnicity to the device', async () => {
    const view = await start('/a', 'Myself');
    await typePatient(SEED_NEW_PATIENT);
    await userEvent.selectOptions(main().getByLabelText(/^Sex/), 'Male');
    await userEvent.click(main().getByRole('radio', { name: 'Yes, save them on this device' }));
    await main().findByText(/on file yet/);
    await press('Continue');
    await atPath('/a/signup/vaccines');
    await passVaccines();
    await atPath('/a/signup/insurance');
    await passInsurance();
    await atPath('/a/signup/extras');

    await press('Answer health questions');
    await answerAll('No');
    await userEvent.click(answerTo(3).getByRole('button', { name: 'Yes' }));
    await press('Save answers');
    await tick('White');
    await userEvent.click(main().getByRole('radio', { name: 'Not Hispanic or Latino' }));
    await userEvent.type(main().getByLabelText('Phone number (optional)'), '(313) 555-0199');
    await userEvent.click(main().getByRole('radio', { name: 'Text message' }));
    await press('Continue to sign');
    await atPath('/a/signup/sign');

    expect(head('Save time at the clinic')).toHaveTextContent('Health questions answered · Phone added · Race added');
    const stored = view.storage.getItem(STORAGE_KEY) ?? '';
    // The phone number and the reminder choice may be kept; the rest may not.
    expect(stored).toContain('(313) 555-0199');
    expect(stored).toContain('"reminder":"text"');
    for (const secret of ['"sex"', '"race"', '"ethnicity"', 'male', 'white', 'hispanic', '"health"', '"answers"', '"yes"']) {
      expect(stored, `${secret} reached device memory`).not.toContain(secret);
    }
  });
});
