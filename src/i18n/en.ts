// English strings. Every user-facing string lives here (CLAUDE.md).
// Text in [square brackets] is a placeholder waiting for a real value: keep it visible.
// "reason.*" entries are the official-style wording of docs/Field_Reason.xlsx,
// column "Reason (To be checked)". None is verified yet: see docs/TO-BE-VERIFIED.md.
export const en = {
  'brand.name': 'The One Care',

  'common.continue': 'Continue',
  'common.back': 'Back',
  'common.optional': 'Optional',

  'header.poweredBy': 'Powered by',
  'header.smallerText': 'Smaller text',
  'header.largerText': 'Larger text',
  'header.smallerGlyph': 'A−',
  'header.largerGlyph': 'A+',
  'header.language': 'Language: {language}. Change language',
  'header.languageMenu': 'Language',

  'language.en': 'English',
  'language.es': 'Español',
  'language.zh-Hans': '中文',
  'language.short.en': 'EN',
  'language.short.es': 'ES',
  'language.short.zh-Hans': '中文',

  'progress.label': 'Progress',
  'progress.sectionNamed': 'Section {current} of {total} · {name}',
  'progress.sections': 'Sections',

  'stamps.progress': 'Pass progress. Step {current} of {total}',
  'stamps.allDone': 'Pass progress. All steps done',
  'stamps.done': 'done',
  'stamp.who': 'Who',
  'stamp.shots': 'Shots',
  'stamp.card': 'Card',
  'stamp.extras': 'Extras',
  'stamp.sign': 'Sign',

  'nav.sections': 'Sections',
  'nav.state.done': 'Done',
  'nav.state.current': 'You are here',
  'nav.state.todo': 'Not started',
  'nav.state.optional': 'Optional',

  'sheet.close': 'Close',
  'sheet.jumpTitle': 'Jump to a section',

  'field.optional': '(optional)',
  'dob.legend': 'Date of birth',
  'dob.month': 'Month',
  'dob.day': 'Day',
  'dob.year': 'Year',
  'dob.monthPlaceholder': 'Choose',

  'why.ask': 'Why we ask',
  'why.matters': 'Why it matters',

  'vax.status.due': 'Due now',
  'vax.status.had': 'Had it · {date}',
  'vax.status.none': 'No record',
  'vax.showDetails': 'Details for {name}',
  'vax.keep': 'Keep it',
  'vax.remove': 'Remove',
  'vax.about': 'About this vaccine',
  'vax.goodToKnow': 'Good to know before the shot',

  'answer.yes': 'Yes',
  'answer.no': 'No',
  'answer.notSure': 'Not sure',
  'question.numbered': '{number}. {text}',
  'question.answerLabel': 'Answer to question {number}',

  'address.suggestions': 'Address suggestions',

  'sign.typedPreview': 'Typed signature preview: {name}',
  'sign.empty': 'No signature yet',

  'pass.aria': 'Clinic pass',
  'pass.label': 'CLINIC PASS',

  // Why we ask: patient
  'reason.patient.name':
    'Your legal name, as shown on your insurance or Medicare card, is used to locate your records and to bill your plan.',
  'reason.patient.preferredName':
    'Optional. This name is used in emails and text messages. It is not used for billing.',
  'reason.patient.dob':
    'Your date of birth is used to locate your records, verify your insurance, and show the vaccines recommended for your age.',
  'reason.patient.sex':
    'Some vaccines have side effects related to sex. The pharmacist uses this information to provide the safest care. You may select "Prefer not to say."',
  'reason.patient.race':
    'Optional. Your answer is used without your name to confirm that our clinics serve all communities. It does not affect your care.',

  // Why we ask: insurance and Medicare
  'reason.insurance.medicareNumber':
    'Medicare Part B uses this number to pay for flu, COVID-19, pneumococcal and some hepatitis B vaccines. Shingles, RSV and Tdap vaccines are paid by a Medicare drug plan (Part D), so please add that card as well. The pharmacist will confirm any cost before the vaccine.',
  'reason.insurance.ssn4':
    "Required. Some insurance plans use the last 4 digits of the Social Security number to find the patient's record.",
  'reason.insurance.cardPhoto':
    'Optional. A photo allows the card details to be filled in automatically. The pharmacy keeps the photo with the record until it is deleted.',
  'reason.insurance.company':
    'The name of the insurance company is required to bill for the vaccine. It appears on the card.',
  'reason.insurance.memberId':
    'The member ID identifies the patient on the plan. It appears on the front of the card.',
  'reason.insurance.groupId': 'Optional. The employer or group number, if it appears on the card.',

  // Why we ask: helper ("Your details")
  'reason.helper.name': 'This records who completed the form and who is signing.',
  'reason.helper.relationship':
    'This records your authority to sign for {name}, for example as a parent or legal guardian.',
  'reason.helper.phone': 'The pharmacy will contact you, rather than {name}, about this visit.',

  // Why we ask: optional details
  'reason.extras.address':
    'Your address is used to bill your insurance and to record your vaccines in the state immunization registry. It is required when insurance is billed.',
  'reason.extras.phone':
    'Optional. The pharmacy uses this number only if it needs to reach you about this visit.',
  'reason.extras.health': 'The pharmacist needs these answers to give the vaccine safely.',

  // Why we ask: review and sign
  'reason.sign.signer': 'This records whether the patient or the person assisting them signed.',
  'reason.sign.signature': 'The signature records consent.',
  'reason.sign.pharmacyConsent':
    'This authorizes the pharmacy to give the vaccine and, when there is insurance, to bill the plan.',
  'reason.sign.onecareConsent':
    "This records agreement to The One Care's Terms of Use and Privacy Notice.",

  // Why it matters: one draft per vaccine
  'vaccine.flu.why':
    'Since 2010, flu has sent 140,000 to 710,000 people in the US to the hospital each year, and 12,000 to 56,000 have died. Older adults are at highest risk.',
  'vaccine.covid.why':
    'From July 2024 to June 2025, COVID-19 caused an estimated 290,000 to 450,000 hospital stays and 34,000 to 53,000 deaths in the US.',
  'vaccine.tdap.why':
    'Whooping cough is spreading again: the US reported about 28,000 cases in 2025, and at least 13 people died, most of them babies. Tetanus kills up to 3 in 10 people who get it.',
  'vaccine.shingles.why':
    'About 1 in 3 people in the US get shingles. Up to 4 in 100 need a hospital stay, mostly older adults and people with weak immune systems.',
  'vaccine.pneumococcal.why':
    'Pneumococcal pneumonia causes over 150,000 hospital stays and about 5,000 deaths in the US each year, mostly in older adults.',
  'vaccine.rsv.why':
    'Each year, RSV sends 60,000 to 160,000 adults 65 and older to the hospital, and 6,000 to 10,000 die.',
  'vaccine.hepb.why':
    'About 880,000 people in the US live with long-term hepatitis B, which can lead to liver cancer. In 2024, hepatitis B was listed as a cause on 1,656 death certificates.',
  'vaccine.mmr.why':
    'Measles has returned: 4,852 confirmed cases were reported in the US in 2026 as of October 29, more than double the 2,289 cases in all of 2025.',
  'vaccine.varicella.why':
    'Before the vaccine, chickenpox caused 10,500 to 13,500 hospital stays and 100 to 150 deaths in the US each year. Today it causes fewer than 1,400 hospital stays and 30 deaths.',
  'vaccine.hpv.why':
    'HPV causes over 27,000 cancers in women and men each year, and about 4,000 women die each year from cervical cancer.',
  'vaccine.menacwy.why':
    'Meningococcal disease is rare but fast: about 1 in 10 people who get it die.',
  'vaccine.dtap.why':
    'About half of babies under 1 who get whooping cough need hospital care. DTaP also protects against diphtheria and tetanus.',
  'vaccine.hib.why':
    'Before the vaccine, Hib caused serious illness in about 20,000 young children a year in the US. Cases have since fallen by more than 99%.',
  'vaccine.rotavirus.why':
    'Before the vaccine, rotavirus sent about 62,500 children under 3 to the hospital each year in the US.',
  'vaccine.polio.why':
    'Polio once paralyzed about 16,000 people a year in the US. Vaccination brought that to zero.',
  'vaccine.hepa.why':
    'From 2016 to 2023, large hepatitis A outbreaks spread across the US, mostly through close contact. In 2023, 1,648 cases were reported.',

  // Vaccine names: full name for the list, short name for one-line summaries
  'vaccine.flu.name': 'Influenza (flu)',
  'vaccine.flu.short': 'Flu',
  'vaccine.covid.name': 'COVID-19',
  'vaccine.covid.short': 'COVID-19',
  'vaccine.tdap.name': 'Tdap',
  'vaccine.tdap.short': 'Tdap',
  'vaccine.shingles.name': 'Shingles (Zoster)',
  'vaccine.shingles.short': 'Shingles',
  'vaccine.pneumococcal.name': 'Pneumococcal',
  'vaccine.pneumococcal.short': 'Pneumococcal',
  'vaccine.rsv.name': 'RSV for adults 50 and older',
  'vaccine.rsv.short': 'RSV',
  'vaccine.hepb.name': 'Hepatitis B',
  'vaccine.hepb.short': 'Hepatitis B',
  'vaccine.mmr.name': 'MMR (measles, mumps and rubella)',
  'vaccine.mmr.short': 'MMR',
  'vaccine.varicella.name': 'Varicella',
  'vaccine.varicella.short': 'Varicella',
  'vaccine.hpv.name': 'HPV',
  'vaccine.hpv.short': 'HPV',
  'vaccine.menacwy.name': 'Meningococcal ACWY',
  'vaccine.menacwy.short': 'Meningococcal ACWY',
  'vaccine.dtap.name': 'DTaP',
  'vaccine.dtap.short': 'DTaP',
  'vaccine.hib.name': 'Hib',
  'vaccine.hib.short': 'Hib',
  'vaccine.rotavirus.name': 'Rotavirus',
  'vaccine.rotavirus.short': 'Rotavirus',
  'vaccine.polio.name': 'Polio (IPV)',
  'vaccine.polio.short': 'Polio',
  'vaccine.hepa.name': 'Hepatitis A',
  'vaccine.hepa.short': 'Hepatitis A',

  // Health questions. Exact wording of docs/reference/A10-Health.html (SPEC 5.6): do not edit.

  // Helper relationship
  'relationship.child': 'Daughter or son',
  'relationship.spouse': 'Spouse or partner',
  'relationship.parent': 'Parent',
  'relationship.guardian': 'Legal guardian or representative',
  'relationship.other': 'Other',

  // Sections and their one-line summaries
  'common.separator': ' · ',
  'section.patient': 'Patient',
  'section.helper': 'Your details',
  'section.vaccines': 'Vaccines',
  'section.insurance': 'Insurance',
  'section.extras': 'Save time at the clinic',
  'section.sign': 'Consent and signature',
  'summary.patient.todo': 'Name and date of birth',
  'summary.helper.todo': 'Because you are signing up for {name}',
  'summary.helper.todoNoName': 'Because you are signing up for someone else',
  'summary.vaccines.todo': 'Pick the vaccines',
  'summary.vaccines.notSure': 'Not sure yet. The pharmacist will go through it.',
  'summary.vaccines.withProduct': '{vaccine} ({product})',
  'summary.insurance.todo': 'Photo of the card, or type it in',
  'summary.insurance.medicare': 'Medicare',
  'summary.insurance.other': 'Insurance',
  'summary.insurance.none': 'No insurance',
  'summary.insurance.photosBoth': 'front and back photos added',
  'summary.insurance.photoOne': 'one photo added',
  'summary.insurance.numberAdded': 'number added',
  'summary.insurance.typed': 'typed in',
  'summary.extras.todo': 'Health questions, address, reminders',
  'summary.extras.skipped': 'Skipped for now',
  'summary.extras.health': 'Health questions answered',
  'summary.extras.more': 'Race added',
  'summary.extras.address': 'Address added',
  'summary.extras.reminders': 'Reminder added',
  'summary.sign.todo': 'Check, then sign to finish',
  'summary.sign.done': 'Signed by {name}',

  // Record on file and clinic
  'record.medicareEnding': 'Medicare number ending {ending}',
  'clinic.dateAtTime': '{date} at {time}',
  'clinic.kicker': 'Vaccination clinic',
  'demo.notice': 'Demo only. Everything here is made up. Please do not enter real personal information.',
  'page.signup': 'Vaccine sign-up',
  'page.start': 'Start',
  'page.done': 'Signed up',
  'page.title': '{page} · {pharmacy} vaccine sign-up',
  'done.forgotten': 'Your details have been removed from this device.',
  'clinic.where': '{pharmacy} · {address}',
  'help.call': 'Need help? Call {pharmacy} at {phone}.',
  'aside.signingUp': 'Signing up {name}',

  // Start. "#pass" entries are the wording of option B (see translate.ts).
  'start.title': 'Who is this sign-up for?',
  'start.title#pass': 'First, who is the pass for?',
  'start.self': 'Myself',
  'start.self#pass': 'Me',
  'start.selfSub': 'I am the one getting the vaccine',
  'start.other': 'Someone else',
  'start.other#pass': "Someone I'm helping",
  'start.otherSub': 'A parent, a child, or someone I care for',
  'sign.submit': 'Sign up',
  'sign.submit#pass': 'Sign and get my pass',
  'sign.submitNamed': 'Sign up {name}',
  'sign.submitNamed#pass': "Sign and get {name}'s pass",

  // Review and sign. Consent wording is a draft [pending OneCare legal review].
  'sign.lead': 'Last step: review and sign. Select any section above to check or change it.',
  'sign.lead#pass': 'Last step: review and sign. Select any line below to change it.',
  'review.you': 'You',
  'sign.who': 'Who is signing?',
  'sign.signerName': 'Type your full name to sign',
  'sign.signerNameHint': 'Type it as shown: {name}',
  'sign.signature': 'Signature',
  'sign.drawArea': 'Draw your signature here',
  'sign.drawn': 'Your drawn signature',
  'sign.clear': 'Clear',
  'sign.pharmacyConsent': 'Consent to vaccination',
  'sign.onecareConsent': 'The One Care consent',
  'error.submit':
    'Your sign-up was not sent. Please try again. If the problem continues, call {pharmacy} at {phone}.',

  // Done
  'done.title': '{name} is signed up',
  'done.title#pass': "{name}'s pass is ready.",
  'done.title.self': 'You are signed up',
  'done.title.self#pass': 'Your pass is ready.',
  'done.vaccinesRequested': 'Vaccines requested',
  'done.vaccinesRequested#pass': 'Shots requested',
  'done.pharmacistConfirms': 'pharmacist will confirm',
  'done.vaccinesNotSure': 'The pharmacist will go through the vaccines at the clinic.',
  'done.confirmation': 'Confirmation number: {id}',
  'done.calendar': 'Add to calendar',
  'done.calendarTitle': 'Vaccination clinic at {pharmacy}',
  'done.another': 'Sign up another person',
  'done.another#pass': 'Get a pass for someone else',
  'done.stillOpen': 'Still open',
  'done.stillOpenText': 'Optional. You can add these now if you like.',
  'done.open.health': 'Answer the health questions',
  'done.saved':
    'Saved on this device, as you asked. Insurance numbers, health answers and signatures are never saved.',

  // Start: language and "Welcome back"
  'language.label': 'Language',
  'welcome.title': 'Welcome back',
  'welcome.continue': "Continue {name}'s sign-up",
  'welcome.continueSelf': 'Continue your sign-up',
  'welcome.stoppedAt': 'You stopped at {section}',
  'welcome.saved':
    'Saved on this device from last time. Insurance numbers, health answers and signatures are never saved.',
  'welcome.forget': 'Forget what is saved on this device',
  'start.titleAgain': 'Or start a new sign-up. Who is it for?',

  // Patient. ".self" entries are used when the person signs up for themselves.
  'patient.lead': 'Enter the details as they appear on the insurance or Medicare card.',
  'patient.firstName': 'First name',
  'patient.lastName': 'Last name',
  'patient.name': 'Name',
  'patient.preferredName': 'Preferred name',
  'patient.looking': 'Checking for an existing record…',
  'patient.notFound': "We don't have {name} on file yet. That's fine, we'll add them.",
  'patient.notFound.self': "We don't have you on file yet. That's fine, we'll add you.",
  'patient.foundLead': 'Check that it is still right. Tap a line with an arrow to change it.',
  'patient.foundNote': "We found {name}'s record at {pharmacy}. Parts are hidden for privacy.",
  'patient.foundNote.self': 'We found your record at {pharmacy}. Parts are hidden for privacy.',
  'patient.confirm': 'Yes, this is right',
  'patient.reject': 'This is not {name}',
  'patient.reject.self': 'This is not me',
  'patient.minorNote':
    '{name} is under 18, so a parent or legal guardian needs to complete this sign-up. The next step asks for their details.',
  'patient.minorNote.self':
    'You are under 18, so a parent or legal guardian needs to complete this sign-up. The next step asks for their details.',
  'patient.review.preferred': 'Preferred name (optional)',
  'patient.review.addName': 'Add a name',
  'patient.review.address': 'Home address',
  'patient.review.phone': 'Phone',
  'patient.review.insurance': 'Insurance',

  // Vaccines. ".self" entries are used when the person signs up for themselves.
  'vaccines.lead':
    'Tap a vaccine to add it. The pharmacist confirms what is right for {name} at the clinic.',
  'vaccines.lead.self':
    'Tap a vaccine to add it. The pharmacist confirms what is right for you at the clinic.',
  'vaccines.lastDose': 'Last dose on record: {date}',
  'vaccines.noDose': 'No dose on record.',
  'vaccines.whichProduct': 'Which {vaccine} vaccine?',
  'vaccines.sameAsLast': 'Same as last time',
  'vaccines.suggestedFromAge': 'Suggested for age {age}+',
  'vaccines.otherOptions': 'Other options ({count})',
  'vaccines.noPreference': 'No preference',
  'vaccines.askPharmacist': "I'd like to ask the pharmacist",
  'vaccines.pickSameAsLast': '{product} · same as last time',
  'vaccines.chosen': 'Chosen: {choice}',
  'vaccines.hadWarning':
    'Our records show {name} had this vaccine on {date}, so they may not need another one. You can keep it and the pharmacist will confirm.',
  'vaccines.hadWarning.self':
    'Our records show you had this vaccine on {date}, so you may not need another one. You can keep it and the pharmacist will confirm.',
  'vaccines.notSure': "I'm not sure what {name} needs",
  'vaccines.notSure.self': "I'm not sure what I need",
  'vaccines.notSureSub':
    'The pharmacist will go through it at the clinic. Anything picked above is cleared.',
  'vaccines.source': 'Source',
  'vaccines.aboutPlaceholder':
    'This vaccine is given as a shot at the clinic. Before giving it, the pharmacist checks the record and confirms the right product and timing.',
  'vaccines.goodToKnowPlaceholder':
    'Wear a top with sleeves that roll up easily. Tell the pharmacist if you feel unwell today or have ever had a reaction to a vaccine. You may be asked to wait about 15 minutes after the shot.',
  'error.vaccines': 'Please select at least one vaccine, or select "I\'m not sure what I need."',

  // Insurance and Medicare. ".self" entries are used when the person signs up for themselves.
  'insurance.kind.legend': 'Insurance type',
  'insurance.kind.medicare': 'Medicare',
  'insurance.kind.other': 'Other insurance',
  'insurance.noneNote':
    'You can still sign up without insurance. At the clinic, the pharmacist will tell you the cost before giving any vaccine, and can point you to programs that may help pay for it.',
  'insurance.onFile': 'On file at {pharmacy}: Medicare number ending {ending}.',
  'insurance.typeIn': 'Enter details manually',
  'insurance.retake': 'Retake',
  'insurance.photoAlt.front': 'Photo of the front of the card',
  'insurance.photoAlt.back': 'Photo of the back of the card',
  'insurance.reading': 'Reading your card…',
  'insurance.readFailed':
    'We could not read the card. Please retake the photo or enter the details manually.',
  'insurance.fieldCheck': 'Please check this number. It was hard to read in the photo.',
  'insurance.company': 'Insurance company',
  'insurance.memberId': 'Member ID',
  'insurance.groupId': 'RxGrp or group number',
  'insurance.medicareNumber': 'Medicare number (MBI)',
  'insurance.medicareHint':
    'For example 1EG4-TE5-MK72. It has 11 numbers and capital letters and is on the red, white and blue card. If you also have a Medicare Advantage or drug plan card, the pharmacy may ask for it too.',
  'insurance.ssn4': 'Last 4 digits of Social Security number',
  'insurance.secondCard': 'Add a second card',
  'insurance.secondCardNote':
    'If there is a second insurance card, bring it to the clinic and the pharmacy will add it there. Adding it here is not available yet.',
  'insurance.drop.front': 'Front of card',
  'insurance.drop.back': 'Back of card',
  'insurance.drop.added': 'Photo added',
  'camera.front': 'Front of the card',
  'camera.back': 'Back of the card',
  'camera.text': 'Hold the card inside the frame, then press the button.',
  'camera.view': 'Live camera view with a frame for the card',
  'camera.cancel': 'Cancel',
  'camera.take': 'Take the photo',
  'camera.uploadInstead': 'Upload instead',
  'camera.reviewText': 'Check that every line can be read.',
  'camera.photoAlt': 'The photo you just took',
  'camera.use': 'Use this photo',
  'camera.retake': 'Retake',
  'error.insuranceKind': 'Please select the type of insurance.',
  'error.medicareNumber':
    'Please enter the 11-character Medicare number from the red, white and blue card. It uses numbers and capital letters.',
  'error.ssn4': 'Please enter the last 4 digits of the Social Security number.',
  'error.insuranceCard':
    'Please add photos of the front and back of the card, or select "Enter details manually."',

  // Save time at the clinic (optional). ".self" entries are for someone signing up themselves.
  'extras.lead': 'Optional. Anything you add now is one less form at the clinic.',
  'extras.continue': 'Continue to sign',
  'extras.skip': 'Skip for now',
  'extras.health.title': 'Health questions',
  'extras.health.savedNone': 'Saved. You answered No to every question.',
  'extras.health.savedSome':
    'Saved. You answered Yes or Not sure to {count} questions. The pharmacist will go over them with you.',
  'extras.health.lead': 'Please answer each question. If you are not sure, choose "Not sure."',
  'extras.health.save': 'Save answers',
  'extras.more.choose': 'Choose one',
  'sex.female': 'Female',
  'sex.male': 'Male',
  'sex.another': 'Non-binary (X)',
  'sex.preferNot': 'Prefer not to say',
  'race.aian': 'American Indian or Alaska Native',
  'race.asian': 'Asian',
  'race.black': 'Black or African American',
  'race.nhpi': 'Native Hawaiian or Other Pacific Islander',
  'race.white': 'White',
  'race.other': 'Other race',
  'race.preferNot': 'Prefer not to say',
  'extras.address.title': "{name}'s home address",
  'extras.address.title.self': 'Your home address',
  'extras.address.todo': 'Add an address',
  'extras.address.search': 'Start typing the address',
  'extras.address.byHand': 'Type the address by hand',
  'extras.address.noMatch':
    'No matching address was found. Please select "Type the address by hand".',
  'extras.address.useSearch': 'Search for the address instead',
  'extras.address.street': 'Street address',
  'extras.address.unit': 'Apartment or unit',
  'extras.address.city': 'City',
  'extras.address.state': 'State',
  'extras.address.zip': 'ZIP code',
  'extras.address.onFile': 'On file at {pharmacy}: {address}',
  'extras.address.chosen': 'Address',
  'extras.address.change': 'Use a different address',
  'extras.reminders.title': 'Reminders',
  'b.heading.health': 'Health questions about {name}',
  'b.heading.health.self': 'Your health questions',

  // Your details (the helper)
  'helper.lead': 'Because you are signing up for {name}.',
  'helper.leadNoName': 'Because you are signing up for someone else.',
  'helper.firstName': 'Your first name',
  'helper.lastName': 'Your last name',
  'helper.name': 'Your name',
  'helper.relationship': 'Your relationship to {name}',
  'helper.relationshipNoName': 'Your relationship to the patient',
  'helper.relationshipChoose': 'Choose one',
  'helper.relationshipOther': 'Describe your relationship',
  'helper.phone': 'Your mobile number',

  // Field errors
  'error.firstName': 'Please enter the first name as shown on the insurance card.',
  'error.lastName': 'Please enter the last name as shown on the insurance card.',
  'error.dobMissing': 'Please enter the month, day and year of birth.',
  'error.dobInvalid': 'Please check the date. For example, February 14, 1954 is 02 14 1954.',
  'error.dobFuture': 'The date of birth cannot be in the future. Please check the year.',
  'error.lookupFailed':
    'We could not check for an existing record. You may continue; the pharmacist will check at the clinic.',
  'error.helperFirstName': 'Please enter your first name.',
  'error.helperLastName': 'Please enter your last name.',
  'error.relationship': 'Please select your relationship to {name}.',
  'error.relationshipOther': 'Please describe your relationship to {name}.',
  'error.phone': 'Please enter a 10-digit phone number, for example (313) 555-0142.',
  'error.email': 'Please enter a complete email address, for example name@example.com.',

  // Option B: the step headings and the pass
  'b.heading.patientFound': 'Is this {name}?',
  'b.heading.patientFound.self': 'Is this you?',
  'b.start.title': "Let's save a spot at the vaccination clinic.",
  'b.start.passNote': 'Four stamps and the pass is yours.',
  'b.heading.patient': 'Who is getting the vaccine?',
  'b.heading.helper': 'And who are you?',
  'b.heading.vaccines': "Which shots go on {name}'s pass?",
  'b.heading.vaccinesNoName': 'Which shots go on the pass?',
  'b.heading.insurance': "Snap the card. We'll do the typing.",
  'b.heading.extras': 'Want to skip the clipboard?',
  'b.heading.sign': 'Last stamp: check and sign.',
  'b.pass.shots': 'Shots on the pass',

  'summary.extras.phone': 'Phone added',
  'summary.insurance.notSure': 'Not sure. The pharmacist will check at the clinic.',
  'reason.extras.reminders':
    'Optional. A reminder is sent before the clinic by email, text message, or both.',
  'reason.patient.email':
    "Your sign-up confirmation is sent to this address. It may be your own email or a family member's.",
  'error.insuranceHas': "Please select Yes, No, or I'm not sure.",
  'error.memberId': 'Please enter the member ID as shown on the card.',
  'patient.sex': 'Sex (as shown on the insurance card or ID)',
  'patient.email': 'Email for the confirmation',
  'patient.emailHint': 'The sign-up confirmation is sent here.',
  'patient.emailOwner': 'Whose email is this?',
  'patient.emailOwner.mine': 'Mine',
  'patient.emailOwner.patient': "{name}'s",
  'patient.emailOwner.patientNoName': "The patient's",
  'insurance.has.legend': 'Does {name} have health insurance?',
  'insurance.has.legend.self': 'Do you have health insurance?',
  'insurance.has.hint': 'This includes Medicare and Medicaid.',
  'insurance.has.yes': 'Yes',
  'insurance.has.no': 'No',
  'insurance.has.notSure': "I'm not sure",
  'insurance.notSureNote':
    'That is fine. Bring any insurance or Medicare card to the clinic and the pharmacist will check it there.',
  'insurance.card.title': "Add {name}'s insurance card",
  'insurance.card.title.self': 'Add your insurance card',
  'insurance.card.hint': "Add photos of the front and back. We'll fill in the details.",
  'insurance.card.photos': 'Photos of the card',
  'insurance.uploadPhoto': 'Upload photo',
  'insurance.replacePhoto': 'Replace photo',
  'insurance.takePhoto': 'Take photo',
  'insurance.ofSide': ': {side}',
  'insurance.details.title': "Enter {name}'s insurance details",
  'insurance.details.title.self': 'Enter your insurance details',
  'insurance.uploadInstead': 'Upload a card instead',
  'insurance.companyHint': 'As shown on the card.',
  'insurance.groupHint': 'Enter it if it is shown on the card.',
  'extras.health.text': 'Answer these now to save time at the clinic.',
  'extras.health.notStarted': 'Not started',
  'extras.health.open': 'Answer health questions',
  'extras.health.change': 'Change answers',
  'extras.phone': 'Phone number',
  'extras.phoneHint': 'In case the pharmacy needs to reach {name}. Text reminders go here.',
  'extras.phoneHint.self': 'In case the pharmacy needs to reach you. Text reminders go here.',
  'extras.race': 'Race (optional). Select all that apply.',

  'vaccines.productDraft':
    'Product notes are checked against the product labels. The pharmacist confirms the right product at the clinic.',
  'insurance.planName': 'Plan name',
  'insurance.bin': 'RxBIN',
  'insurance.pcn': 'RxPCN (if shown on your card)',
  'reason.insurance.planName': 'The plan name appears on the card and is used for billing.',
  'reason.insurance.bin':
    'A 6-digit number labeled RxBIN on most cards. Select "My card does not show these" if the card does not show it.',
  'reason.insurance.pcn':
    'A billing code labeled RxPCN on most pharmacy cards. Leave this blank if the card does not show it.',
  'error.cardDetail': 'Please enter this as shown on the card.',
  'error.sex': 'Please select an option. You may select "Prefer not to say."',
  'stamps.goTo': 'Go to {name}',
  'product.fluzone-hd.details': 'Higher-dose flu shot for adults 65 and older.',
  'product.fluad.details':
    'Flu shot with an added ingredient that helps the body respond more strongly, for adults 65 and older.',
  'product.flublok.details': 'Egg-free flu shot for ages 9 and older.',
  'product.fluzone.details': 'Standard flu shot for ages 6 months and older.',
  'product.spikevax.details':
    'Moderna mRNA COVID-19 vaccine. For adults 65 and older, and ages 6 months to 64 with a high-risk condition.',
  'product.comirnaty.details':
    'Pfizer-BioNTech mRNA COVID-19 vaccine. For 65 and older, and 5 to 64 with a high-risk condition.',
  'product.nuvaxovid.details':
    'Protein-based COVID-19 vaccine, not mRNA. For 65 and older, and 12 to 64 with a high-risk condition.',
  'product.arexvy.details':
    'One dose. CDC recommends RSV vaccine for all adults 75 and older, and 50 to 74 at higher risk.',
  'product.abrysvo.details':
    'One dose. CDC recommends RSV vaccine for all adults 75 and older, and 50 to 74 at higher risk. Also given during pregnancy, weeks 32 to 36, to protect the newborn.',
  'product.mresvia.details':
    'One dose. CDC recommends RSV vaccine for all adults 75 and older, and 50 to 74 at higher risk.',
  'product.boostrix.details': 'Tdap booster from GSK, for ages 10 and older, also in pregnancy.',
  'product.adacel.details': 'Tdap booster from Sanofi, for ages 10 to 64.',
  'product.shingrix.details': 'Two doses, 2 to 6 months apart, for adults 50 and older.',
  'product.prevnar20.details':
    'Covers 20 types of pneumococcus. The pharmacist will pick the right one for you.',
  'product.capvaxive.details':
    'Covers 21 types. For adults, and some children at higher risk. The pharmacist will pick the right one for you.',
  'product.vaxneuvance.details':
    'Covers 15 types of pneumococcus. The pharmacist will pick the right one for you.',
  'product.pneumovax23.details':
    'Covers 23 types of pneumococcus. The pharmacist will pick the right one for you.',
  'product.heplisav-b.details': 'Two doses, one month apart. For adults 18 and over.',
  'product.engerix-b.details': 'Three doses over six months.',
  'product.recombivax-hb.details': 'Three doses over six months.',
  'product.havrix.details': 'Two doses, at least six months apart.',
  'product.vaqta.details': 'Two doses, at least six months apart.',
  'product.mmr-ii.details': 'Live vaccine from Merck against measles, mumps and rubella.',
  'product.priorix.details': 'Live vaccine from GSK against measles, mumps and rubella.',
  'product.varivax.details': 'Live chickenpox vaccine from Merck. Two doses.',
  'product.ipol.details': 'Inactivated polio vaccine from Sanofi, given as a shot.',
  'product.menquadfi.details': 'For ages 6 weeks and older.',
  'product.menveo.details': 'For ages 2 months to 55 years.',
  'product.daptacel.details': 'For children 6 weeks through 6 years old.',
  'product.infanrix.details': 'For children 6 weeks through 6 years old.',
  'product.acthib.details': 'Given as a series in infancy, with a booster.',
  'product.pedvaxhib.details': 'Given as a series in infancy, with a booster.',
  'product.hiberix.details': 'Given as a series in infancy, with a booster.',
  'product.rotateq.details': 'Drops by mouth. Three doses.',
  'product.rotarix.details': 'Drops by mouth. Two doses.',
  'product.gardasil9.details': 'Covers 9 types of HPV. Two or three doses, depending on age.',

  'common.newTab': '(opens in a new tab)',
  'error.prefix': 'Error:',
  'language.help': 'Need help in another language? Call {pharmacy} at {phone}.',
  'footer.label': 'Page footer',
  'start.time': 'This takes about 3 minutes. Please have your insurance or Medicare card ready.',
  'clinic.closed':
    'Sign-up for this clinic has closed. Please call {pharmacy} at {phone} for other dates.',
  'restored.notice':
    'For your privacy, some answers were not saved. Please answer the marked sections again.',
  'nav.state.again': 'Please answer again',
  'save.legend': 'Save these details on this device for next time?',
  'save.hint':
    'Choose No on a shared computer. Insurance numbers, health answers and signatures are never saved.',
  'save.no': 'No, do not save them',
  'save.yes': 'Yes, save them on this device',
  'patient.emailOwner.other': "Someone else's",
  'helper.reuse.title': 'Are you still {name}?',
  'helper.reuse.text':
    'These details are from an earlier sign-up on this device. Please confirm before they are used again.',
  'helper.reuse.yes': 'Yes, that is me',
  'helper.reuse.no': 'No, someone else is filling this in',
  'relationship.guardianMinor': 'Legal guardian',
  'error.name': 'Please use letters, spaces, hyphens and apostrophes only.',
  'error.relationshipMinor':
    'A parent or legal guardian must complete this sign-up for anyone under 18.',
  'error.helperReuse': 'Please confirm who is filling in this form.',
  'reason.patient.name.other':
    "{name}'s legal name, as shown on the insurance or Medicare card, is used to locate their records and to bill their plan.",
  'reason.patient.dob.other':
    "{name}'s date of birth is used to locate their records, verify their insurance, and show the vaccines recommended for their age.",
  'reason.patient.race.other':
    "Optional. The answer is used without {name}'s name to confirm that our clinics serve all communities. It does not affect their care.",
  'reason.extras.address.other':
    "{name}'s address is used to bill their insurance and to record their vaccines in the state immunization registry. It is required when insurance is billed.",
  'vaccine.rsvPregnancy.name': 'RSV during pregnancy (weeks 32 to 36)',
  'vaccine.rsvPregnancy.short': 'RSV (pregnancy)',
  'vaccine.rsvPregnancy.why':
    'Given at weeks 32 to 36 of pregnancy, in season, it protects the baby from RSV in the first months of life. Abrysvo is the only RSV vaccine given in pregnancy.',
  'vaccines.registry':
    "Based on the state immunization registry ({registry}) and {pharmacy}'s records. Records can be incomplete.",
  'vaccines.together':
    'You can get more than one vaccine at the same visit. This is safe and common. The pharmacist will confirm what is right for you.',
  'vaccines.together.other':
    'More than one vaccine can be given at the same visit. This is safe and common. The pharmacist will confirm what is right for {name}.',
  'vaccines.adultSheet': 'Why adults need vaccines (1-page sheet)',
  'vaccines.recommended': 'Recommended for you',
  'vaccines.recommended.other': 'Recommended for {name}',
  'vaccines.otherGroup': 'Other vaccines',
  'vaccines.multiple': 'These can usually be given at the same visit. The pharmacist will confirm.',
  'vaccines.line.due': 'Due now, based on the state registry.',
  'vaccines.line.flu': 'Recommended every flu season.',
  'vaccines.line.flu65':
    'Recommended every flu season. Higher-dose or adjuvanted flu shots are preferred at 65 and older.',
  'vaccines.line.covid': 'Updated vaccine available for adults 65 and older this season.',
  'vaccines.line.covidOther':
    'For people with certain health conditions. The pharmacist will confirm.',
  'vaccines.line.rsv': 'Recommended once at 75 and older.',
  'vaccines.line.rsvOther':
    'Recommended for some adults 50 to 74 with certain health conditions. The pharmacist will confirm.',
  'vaccines.line.rsvPregnancy':
    'Given at weeks 32 to 36 of pregnancy, in season, to protect the baby. Abrysvo only.',
  'vaccines.line.shingles': 'Recommended at 50 and older, 2 doses.',
  'vaccines.line.shinglesOther': 'For people with a weakened immune system.',
  'vaccines.line.pneumococcal': 'Recommended at 50 and older.',
  'vaccines.line.pneumococcalOther': 'For people with certain health conditions.',
  'vaccines.line.tdap': 'Recommended once as an adult, then a booster every 10 years.',
  'vaccines.line.hepb': 'Recommended for adults under 60.',
  'vaccines.line.hepbOther': 'For adults with risk factors, or anyone who wants protection.',
  'vaccines.line.hpv': 'Recommended through age 26.',
  'vaccines.line.hpvOther': 'Talk with the pharmacist.',
  'vaccines.line.pharmacistConfirms': 'The pharmacist will confirm if this is right for you.',
  'vaccines.line.child': 'The pharmacist will confirm what your child needs.',
  'vaccines.decide': 'If not today',
  'vaccines.notToday': 'Not today',
  'vaccines.askAtVisit': 'Ask the pharmacist at my visit',
  'vaccines.talk.legend': 'Anything you would like the pharmacist to talk through? (optional)',
  'vaccines.talk.sideEffects': 'Side effects',
  'vaccines.talk.cost': 'Cost',
  'vaccines.talk.notSureNeed': 'Not sure I need it',
  'vaccines.talk.other': 'Something else',
  'vaccines.checklist': 'Not sure if you need it? Read this short checklist.',
  'vaccines.pharmacistPicks': 'The pharmacist will pick one of these:',
  'summary.vaccines.ask': 'Ask at the visit: {vaccines}',
  'product.mflusiva.details': 'mRNA flu shot for adults 50 and older.',
  'product.mnexspike.details':
    'Lower-dose Moderna mRNA COVID-19 vaccine. For 65 and older, and 12 to 64 with a high-risk condition.',
  'product.abrysvo-pregnancy.details':
    'One dose during pregnancy, weeks 32 to 36, to protect the newborn. For ages 18 and older.',
  'insurance.coverage':
    '{pharmacy} will check the coverage and contact you about any cost before the visit.',
  'insurance.privacy': 'Only {pharmacy} sees these answers.',
  'insurance.binHint': 'Also called BIN. 6 digits.',
  'insurance.rxNotShown': 'My card does not show these',
  'insurance.whereFind': 'Where do I find these?',
  'insurance.sampleCard':
    'Sample pharmacy card. The member ID, RxBIN, RxPCN and RxGrp are circled.',
  'insurance.sampleMedicare': 'Sample Medicare card. The Medicare number is circled.',
  'insurance.sample.plan': 'SAMPLE HEALTH PLAN',
  'insurance.sample.name': 'ALEX SAMPLE',
  'insurance.sample.member': 'Member ID',
  'insurance.sample.medicare': 'MEDICARE HEALTH INSURANCE',
  'insurance.sample.medicareNumber': 'Medicare Number',
  'insurance.medicareWhere': 'Where is the Medicare number?',
  'insurance.ssnHint': 'Some insurance plans use these digits to find the record.',
  'insurance.photoUnusable':
    'This photo is hard to read. Please retake it in good light, with the whole card in the frame.',
  'partD.legend': 'Does the patient have a Medicare drug plan (Part D) or Medicare Advantage card?',
  'partD.hint':
    'Medicare pays for shingles, RSV and Tdap vaccines through a drug plan, not through the red, white and blue card.',
  'partD.planName': 'Drug plan name',
  'partD.noPlan':
    'If {pharmacy} is unable to bill your insurance for a vaccine, {pharmacy} will contact you before your visit.',
  'vfc.note':
    "Vaccines for children with Medicaid or without insurance are free through the Vaccines for Children program at doctors' offices and local health departments. This pharmacy does not take part in the program at this time.",
  'vfc.continue': 'I understand, and I would like to continue and pay at the clinic',
  'error.rxBin':
    'The RxBIN is 6 digits. Please check the number on the card, or select "My card does not show these."',
  'error.partD': "Please select Yes, No, or I'm not sure.",
  'error.vfc': 'Please choose this option to continue.',
  'extras.health.reassure':
    'Answering yes does not necessarily mean you cannot be vaccinated. If a question is unclear, the pharmacist will explain it.',
  'extras.health.reassure.child':
    'Answering yes does not necessarily mean {name} cannot be vaccinated. The pharmacist may ask a few more questions.',
  'extras.health.privacy': 'Only {pharmacy} sees these answers.',
  'extras.health.allergy': 'What is the allergy to, and what happened?',
  'extras.health.reaction': 'Please describe the reaction (optional).',
  'extras.health.reactionNote': 'The pharmacist will talk with you about this before the vaccine.',
  'extras.health.savedOne':
    'Saved. You answered Yes or Not sure to 1 question. The pharmacist will go over it with you.',
  'error.healthUnanswered': 'Please answer each question. If you are not sure, choose "Not sure."',
  'extras.ethnicity': 'Are you Hispanic or Latino? (optional)',
  'extras.ethnicity.other': 'Is {name} Hispanic or Latino? (optional)',
  'ethnicity.hispanic': 'Hispanic or Latino',
  'ethnicity.notHispanic': 'Not Hispanic or Latino',
  'ethnicity.preferNot': 'Prefer not to say',
  'extras.address.required': 'Required, because insurance will be billed.',
  'extras.address.choose': 'Choose a state',
  'error.zip': 'Please enter a 5-digit ZIP code.',
  'error.street': 'Please enter the street address.',
  'error.city': 'Please enter the city.',
  'error.state': 'Please choose the state.',
  'error.address': 'Please add the home address. It is required because insurance will be billed.',
  'extras.reminders.legend': 'How should we remind you about the visit?',
  'extras.reminder.email': 'Email',
  'extras.reminder.text': 'Text message',
  'extras.reminder.both': 'Text and email',
  'extras.reminder.none': 'No reminders',
  'extras.reminder.emailTo': 'Email reminders go to {email}.',
  'extras.reminder.textConsent':
    'By choosing text, you agree to receive text messages from {pharmacy} about the vaccine visit at {facility}, sent to {phone}. Message and data rates may apply. Reply STOP to stop or HELP for help. Agreeing is not required to get vaccinated.',
  'extras.reminder.noPhone': 'Please enter a phone number above for text reminders.',
  'household.sameAddress': 'Same address as {name}',
  'household.samePhone': 'Same phone number as {name}',
  'household.samePlan': 'Same plan as {name}',
  'household.samePlanHint':
    "Please check each detail against this person's own card and change anything that differs, such as the member ID.",
  'health.adult.q1': 'Are you sick today?',
  'health.adult.q2': 'Are you allergic to any medicine, food, latex, or part of a vaccine?',
  'health.adult.q3': 'Have you ever had a serious reaction after a vaccine?',
  'health.adult.q4':
    'Do you have a long-term heart, lung, kidney or metabolic disease (such as diabetes), asthma, a blood disorder, no spleen, a cochlear implant, or a spinal fluid leak? Do you take aspirin every day?',
  'health.adult.q5': 'Do you have cancer, leukemia, HIV/AIDS, or another immune system problem?',
  'health.adult.q6': 'Do you have a parent, brother or sister with an immune system problem?',
  'health.adult.q7':
    "In the past 6 months, have you taken medicine that weakens the immune system (such as steroids, cancer medicine, or some arthritis, Crohn's or psoriasis medicines), or had radiation treatment?",
  'health.adult.q8': 'Have you had a seizure, or a brain or other nervous system problem?',
  'health.adult.q9':
    'Have you ever had heart inflammation (myocarditis or pericarditis), or MIS-A or MIS-C after COVID-19?',
  'health.adult.q10':
    'In the past year, have you had immune globulin, blood or blood products, or an antiviral medicine?',
  'health.adult.q11': 'Are you pregnant?',
  'health.adult.q12': 'Have you had any vaccine in the past 4 weeks?',
  'health.adult.q13': 'Have you ever felt dizzy or faint before, during or after a shot?',
  'health.adult.q14': 'Are you nervous about getting a shot today?',
  'health.adult.q1.other': 'Is {name} sick today?',
  'health.adult.q2.other': 'Is {name} allergic to any medicine, food, latex, or part of a vaccine?',
  'health.adult.q3.other': 'Has {name} ever had a serious reaction after a vaccine?',
  'health.adult.q4.other':
    'Does {name} have a long-term heart, lung, kidney or metabolic disease (such as diabetes), asthma, a blood disorder, no spleen, a cochlear implant, or a spinal fluid leak? Does {name} take aspirin every day?',
  'health.adult.q5.other':
    'Does {name} have cancer, leukemia, HIV/AIDS, or another immune system problem?',
  'health.adult.q6.other': "Does {name}'s parent, brother or sister have an immune system problem?",
  'health.adult.q7.other':
    "In the past 6 months, has {name} taken medicine that weakens the immune system (such as steroids, cancer medicine, or some arthritis, Crohn's or psoriasis medicines), or had radiation treatment?",
  'health.adult.q8.other': 'Has {name} had a seizure, or a brain or other nervous system problem?',
  'health.adult.q9.other':
    'Has {name} ever had heart inflammation (myocarditis or pericarditis), or MIS-A or MIS-C after COVID-19?',
  'health.adult.q10.other':
    'In the past year, has {name} had immune globulin, blood or blood products, or an antiviral medicine?',
  'health.adult.q11.other': 'Is {name} pregnant?',
  'health.adult.q12.other': 'Has {name} had any vaccine in the past 4 weeks?',
  'health.adult.q13.other': 'Has {name} ever felt dizzy or faint before, during or after a shot?',
  'health.adult.q14.other': 'Is {name} nervous about getting a shot today?',
  'health.child.q1': 'Is {name} sick today?',
  'health.child.q2': 'Is {name} allergic to any medicine, food, latex, or part of a vaccine?',
  'health.child.q3': 'Has {name} ever had a serious reaction after a vaccine?',
  'health.child.q4':
    'Does {name} have a long-term heart, lung (including asthma), kidney, liver, nervous system, metabolic or blood condition, no spleen, a cochlear implant, or a spinal fluid leak? Does {name} take aspirin or a salicylate regularly?',
  'health.child.q5':
    'In the past 12 months, has a doctor or nurse said {name} had wheezing or asthma?',
  'health.child.q6':
    'Has {name} ever been told they had intussusception (a type of bowel blockage)?',
  'health.child.q7':
    'Has {name}, a brother or sister, or a parent ever had a seizure? Has {name} had a brain or other nervous system problem?',
  'health.child.q8':
    'Has {name} ever had heart inflammation (myocarditis or pericarditis), or MIS-C after COVID-19?',
  'health.child.q9':
    'Does {name} have an immune system problem, such as cancer, leukemia or HIV/AIDS?',
  'health.child.q10':
    "In the past 6 months, has {name} taken medicine that weakens the immune system (such as steroids, cancer medicine, or some arthritis, Crohn's or psoriasis medicines), or had radiation treatment?",
  'health.child.q11': "Does {name}'s parent, brother or sister have an immune system problem?",
  'health.child.q12':
    'In the past year, has {name} had immune globulin, blood or blood products, or an antiviral medicine?',
  'health.child.q13': 'Is {name} pregnant?',
  'health.child.q14': 'Has {name} had any vaccine in the past 4 weeks?',
  'health.child.q15': 'Has {name} ever felt dizzy or faint before, during or after a shot?',
  'health.child.q16': 'Is {name} nervous about getting a shot today?',
  'sign.vis.title': 'Vaccine Information Statements',
  'sign.vis.lead':
    'Each vaccine comes with a one-page sheet from the CDC. It explains what the vaccine protects against, who should get it, and possible side effects. Read the sheets now, or ask for a printed copy at the clinic.',
  'sign.vis.edition': 'Edition of {date}',
  'sign.vis.pcv': 'Pneumococcal conjugate',
  'sign.vis.ppsv': 'Pneumococcal polysaccharide',
  'sign.vis.english': 'English',
  'sign.box1.self':
    'I agree to get the vaccines that the pharmacist and I choose, given by {pharmacy} at {facility}.',
  'sign.box1.other':
    'I agree to {patient} getting the vaccines that the pharmacist and I choose, given by {pharmacy} at {facility}.',
  'sign.billing.self':
    'I allow {pharmacy} to bill my insurance or Medicare, and the pharmacist will tell me about any cost first.',
  'sign.billing.other':
    "I allow {pharmacy} to bill {patient}'s insurance or Medicare, and the pharmacist will tell me about any cost first.",
  'sign.changeMind': 'I can change my mind at any time.',
  'sign.role.parent': 'parent',
  'sign.role.guardian': 'legal guardian',
  'sign.role.representative': 'legal representative',
  'sign.box2': "I have read and agree to The One Care's Terms of Use and Privacy Notice.",
  'sign.terms': 'Terms of Use',
  'sign.privacy': 'Privacy Notice (Trust Center)',
  'sign.esign': 'I agree that ticking these boxes and typing my name counts as my signature.',
  'sign.expect':
    'What to expect after your shot: a sore arm, tiredness or a mild fever for a day or two is common. Call 911 for trouble breathing or swelling of the face or throat.',
  'error.signerMismatch':
    'This is not the name on file for the person signing ({name}). If someone else is signing, choose them under "Who is signing?"',
  'done.bring.title': 'What to bring',
  'done.bring.id': 'Photo ID',
  'done.bring.cards': 'Insurance and Medicare cards',
  'done.bring.top': 'A short-sleeved or loose top',
  'done.change':
    'Need to cancel or change? Call {pharmacy} at {phone} and give the confirmation number {id}.',
  'done.afterShots': 'After the shots: what to expect and when to get help (1-page sheet)',
  'done.decided': 'You can add these any time, or ask us at your visit: {vaccines}.',
  'done.family': 'Add another family member',
  'done.calendar.for': 'For: {name}',
  'done.calendar.vaccines': 'Vaccines: {vaccines}',
  'done.calendar.confirmation': 'Confirmation number: {id}',
  'done.calendar.phone': 'Pharmacy phone: {phone}',
  'done.calendar.bring':
    'What to bring: photo ID, insurance and Medicare cards, a short-sleeved or loose top.',
  'done.calendar.alarm': 'Vaccination clinic tomorrow',

  'race.label': 'Race',
  'ethnicity.label': 'Ethnicity',

  'suggest.didYouMean': 'Did you mean {value}?',
  'suggest.replace': 'Replace',
  'suggest.replaceWith': 'Replace with {value}',
  'vaccines.notSureNote':
    "The pharmacist will check {name}'s record and go over which vaccines {name} needs at the visit. To pick vaccines yourself, untick this.",
  'vaccines.notSureNote.self':
    'The pharmacist will check your record and go over which vaccines you need at the visit. To pick vaccines yourself, untick this.',
  'extras.health.newOne': '1 new question needs an answer, because the vaccines changed.',
  'extras.health.newSome': '{count} new questions need an answer, because the vaccines changed.',
  'extras.health.answerNew': 'Answer the new questions',
  'insurance.readTitle': 'Details from the card',
  'insurance.readCheck':
    'We filled these in from the photos. Check each one against the card and change anything that is wrong.',
  'insurance.notRead':
    "We could not read card details in this photo. That's fine: the pharmacy will read them from the photos. You can also type them in.",
  'insurance.sampleTry': 'Demo: try a sample card',
  'sign.whoHint': 'Only {name}, or their legal guardian or representative, can sign for an adult.',
  'sign.who.me': 'I',
  'sign.who.patient.self': 'I am {patient}',
  'sign.who.patientSub.self': 'I am signing for myself',
  'sign.who.patient': '{patient} will sign',
  'sign.who.patientSub': '{name} reads and signs this themselves',
  'sign.who.guardian.self': "I am {name}'s legal guardian or representative",
  'sign.who.guardian': "{helper}, as {name}'s legal guardian or representative",
  'sign.who.guardianSub': 'Signing for {name}',
  'sign.handOver': 'Please hand the device to {name}. Only {name} can sign for themselves.',
  'sign.notGuardian':
    'Only a legal guardian or representative can sign for {name}. In Your details you are {name}’s {relationship}.',
  'sign.changeRelationship': 'Change your relationship',
  'sign.yourDetailsLead': 'Because you are signing for {name}, please add your details.',
  'sign.minorSigner': "{helper} signs as {name}'s {role}.",
  'sign.minorSignerNoName': "{name}'s parent or legal guardian signs.",
  'sign.minorWho':
    'For a patient under 18, only a parent or legal guardian can sign. This comes from Your details.',
  'sign.changeDetails': 'Change your details',
  'sign.signerName.patient': '{name}: type your full name to sign',
  'sign.method': 'How to sign',
  'sign.method.typed': 'Type',
  'sign.method.drawn': 'Draw',
  'sign.need.title': 'To sign up, please:',
  'sign.need.sections': 'Finish these sections: {sections}.',
  'sign.need.who': 'Choose who is signing.',
  'sign.need.guardian':
    'Have {name} sign, or change your relationship to legal guardian or representative.',
  'sign.need.yourDetails': 'Fill in your details above.',
  'sign.need.name': 'Type the name exactly as {name}.',
  'sign.need.drawing': 'Draw your signature in the box.',
  'sign.need.boxes': 'Tick both boxes.',
  'sign.esign.drawn':
    'I agree that ticking these boxes, typing my name and drawing my signature counts as my signature.',
  'sign.identity.self':
    'I confirm that I am {patient}, the person named in this form, and that the information I have given is true and complete to the best of my knowledge.',
  'sign.identity.other':
    "I confirm that I am {helper}, that I am {patient}'s {role}, and that I have the legal authority to consent for {patient}. The information I have given is true and complete to the best of my knowledge.",

  'sign.yourNameBlank': '(your name)',

  'sign.visShown':
    'I have received the information sheet for each vaccine listed above, with its edition date, and can ask questions first.',
  'sign.visLater':
    'I will get the information sheet for each vaccine at the clinic and can ask questions first.',

  'patient.preferredHint': 'What should we call them? For example, "Bill" for William.',
  'patient.preferredHint.self': 'What should we call you? For example, "Bill" for William.',
  'dob.hint': 'For example: March, 5, 1950',

  'summary.extras.healthNewOne': 'Health questions: 1 new question to answer',
  'summary.extras.healthNewSome': 'Health questions: {count} new questions to answer',

  'done.calendar.bringNoCards': 'What to bring: photo ID, a short-sleeved or loose top.',
} as const;

export type StringKey = keyof typeof en;
