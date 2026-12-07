import { review, type Dictionary } from './entry';

// Spanish (United States), formal "usted". Translated by Claude; every string should be
// read by a native speaker before launch. Entries wrapped in review() are the health
// questions and the consents, which need a professional translator (SPEC section 9).
// They are listed in docs/TRANSLATION-REVIEW.md.
// Text in [square brackets] is a placeholder waiting for a real value: keep it visible.
export const es: Dictionary = {
  'brand.name': 'The One Care',

  'common.continue': 'Continuar',
  'common.back': 'Atrás',
  'common.optional': 'Opcional',
  'common.separator': ' · ',

  'header.poweredBy': 'Con tecnología de',
  'header.smallerText': 'Texto más pequeño',
  'header.largerText': 'Texto más grande',
  'header.smallerGlyph': 'A−',
  'header.largerGlyph': 'A+',
  'header.language': 'Idioma: {language}. Cambiar idioma',
  'header.languageMenu': 'Idioma',

  'language.label': 'Idioma',
  'language.en': 'English',
  'language.es': 'Español',
  'language.zh-Hans': '中文',
  'language.short.en': 'EN',
  'language.short.es': 'ES',
  'language.short.zh-Hans': '中文',

  'progress.label': 'Progreso',
  'progress.sectionNamed': 'Sección {current} de {total} · {name}',
  'progress.sections': 'Secciones',

  'stamps.progress': 'Progreso del pase. Paso {current} de {total}',
  'stamps.allDone': 'Progreso del pase. Todos los pasos completos',
  'stamps.done': 'completo',
  'stamp.who': 'Quién',
  'stamp.shots': 'Vacunas',
  'stamp.card': 'Tarjeta',
  'stamp.extras': 'Extras',
  'stamp.sign': 'Firma',

  'nav.sections': 'Secciones',
  'nav.state.done': 'Completa',
  'nav.state.current': 'Usted está aquí',
  'nav.state.todo': 'Sin empezar',
  'nav.state.optional': 'Opcional',

  'sheet.close': 'Cerrar',
  'sheet.jumpTitle': 'Ir a una sección',

  'field.optional': '(opcional)',
  'dob.legend': 'Fecha de nacimiento',
  'dob.month': 'Mes',
  'dob.day': 'Día',
  'dob.year': 'Año',
  'dob.monthPlaceholder': 'Elija',

  'why.ask': 'Por qué lo preguntamos',
  'why.matters': 'Por qué es importante',

  'vax.status.due': 'Le toca ahora',
  'vax.status.had': 'Ya puesta · {date}',
  'vax.status.none': 'Sin registro',
  'vax.showDetails': 'Detalles de {name}',
  'vax.keep': 'Mantenerla',
  'vax.remove': 'Quitar',
  'vax.about': 'Sobre esta vacuna',
  'vax.goodToKnow': 'Conviene saberlo antes de la vacuna',

  'answer.yes': 'Sí',
  'answer.no': 'No',
  'answer.notSure': 'No estoy seguro',
  'question.numbered': '{number}. {text}',
  'question.answerLabel': 'Respuesta a la pregunta {number}',

  'address.suggestions': 'Sugerencias de dirección',

  'sign.typedPreview': 'Vista previa de la firma escrita: {name}',
  'sign.empty': 'Aún no hay firma',

  'pass.aria': 'Pase de la clínica',
  'pass.label': 'PASE DE LA CLÍNICA',

  // Por qué lo preguntamos
  'reason.patient.name':
    'Su nombre legal, como aparece en su tarjeta del seguro o de Medicare, se usa para encontrar sus registros y facturar a su plan.',
  'reason.patient.preferredName':
    'Opcional. Este nombre se usa en correos electrónicos y mensajes de texto. No se usa para la facturación.',
  'reason.patient.dob':
    'Su fecha de nacimiento se usa para encontrar sus registros, verificar su seguro y mostrar las vacunas recomendadas para su edad.',
  'reason.patient.sex':
    'Algunas vacunas tienen efectos secundarios relacionados con el sexo. El farmacéutico usa esta información para dar la atención más segura. Puede elegir "Prefiero no decirlo".',
  'reason.patient.race':
    'Opcional. Su respuesta se usa sin su nombre para confirmar que nuestras clínicas atienden a todas las comunidades. No afecta su atención.',
  'reason.insurance.medicareNumber':
    'Medicare Parte B usa este número para pagar las vacunas contra la gripe, el COVID-19, el neumococo y algunas de hepatitis B. Las vacunas contra la culebrilla, el VRS y Tdap las paga un plan de medicamentos de Medicare (Parte D), así que añada también esa tarjeta. El farmacéutico confirmará cualquier costo antes de la vacuna.',
  'reason.insurance.ssn4':
    'Obligatorio. Algunos planes de seguro usan los últimos 4 dígitos del número de Seguro Social para encontrar el registro del paciente.',
  'reason.insurance.cardPhoto':
    'Opcional. Una foto permite completar los datos de la tarjeta automáticamente. La farmacia guarda la foto con el registro hasta que se borre.',
  'reason.insurance.company':
    'El nombre de la aseguradora es necesario para facturar la vacuna. Aparece en la tarjeta.',
  'reason.insurance.memberId':
    'El número de miembro identifica al paciente en el plan. Aparece en el frente de la tarjeta.',
  'reason.insurance.groupId':
    'Opcional. El número de empleador o de grupo, si aparece en la tarjeta.',
  'reason.helper.name': 'Esto registra quién llenó el formulario y quién firma.',
  'reason.helper.relationship':
    'Esto registra su autoridad para firmar por {name}, por ejemplo como padre, madre o tutor legal.',
  'reason.helper.phone':
    'La farmacia se comunicará con usted, en lugar de con {name}, sobre esta visita.',
  'reason.extras.address':
    'Su dirección se usa para facturar a su seguro y para registrar sus vacunas en el registro estatal de vacunación. Es obligatoria cuando se factura al seguro.',
  'reason.extras.phone':
    'Opcional. La farmacia usa este número solo si necesita comunicarse con usted sobre esta visita.',
  'reason.extras.health':
    'El farmacéutico necesita estas respuestas para aplicar la vacuna de forma segura.',
  'reason.sign.signer': 'Esto registra si firmó el paciente o la persona que le ayuda.',
  'reason.sign.signature': 'La firma registra el consentimiento.',
  'reason.sign.pharmacyConsent':
    'Esto autoriza a la farmacia a aplicar la vacuna y, si hay seguro, a facturar al plan.',
  'reason.sign.onecareConsent':
    'Esto registra la aceptación de los Términos de uso y el Aviso de privacidad de The One Care.',

  // Por qué es importante
  'vaccine.flu.why':
    'Desde 2010, la gripe ha enviado al hospital a entre 140,000 y 710,000 personas en EE. UU. cada año, y entre 12,000 y 56,000 han muerto. Los adultos mayores corren el mayor riesgo.',
  'vaccine.covid.why':
    'De julio de 2024 a junio de 2025, el COVID-19 causó en EE. UU. unas 290,000 a 450,000 hospitalizaciones y 34,000 a 53,000 muertes.',
  'vaccine.tdap.why':
    'La tos ferina se está propagando de nuevo: EE. UU. reportó unos 28,000 casos en 2025 y al menos 13 personas murieron, la mayoría bebés. El tétanos mata hasta a 3 de cada 10 personas que lo contraen.',
  'vaccine.shingles.why':
    'Alrededor de 1 de cada 3 personas en EE. UU. tiene culebrilla. Hasta 4 de cada 100 necesitan hospitalización, sobre todo adultos mayores y personas con el sistema inmunitario débil.',
  'vaccine.pneumococcal.why':
    'La neumonía neumocócica causa más de 150,000 hospitalizaciones y unas 5,000 muertes en EE. UU. cada año, sobre todo en adultos mayores.',
  'vaccine.rsv.why':
    'Cada año, el VRS envía al hospital a entre 60,000 y 160,000 adultos de 65 años o más, y entre 6,000 y 10,000 mueren.',
  'vaccine.hepb.why':
    'Unas 880,000 personas en EE. UU. viven con hepatitis B crónica, que puede causar cáncer de hígado. En 2024, la hepatitis B figuró como causa en 1,656 certificados de defunción.',
  'vaccine.mmr.why':
    'El sarampión ha vuelto: hasta el 29 de octubre se reportaron en EE. UU. 4,852 casos confirmados en 2026, más del doble de los 2,289 casos de todo 2025.',
  'vaccine.varicella.why':
    'Antes de la vacuna, la varicela causaba en EE. UU. entre 10,500 y 13,500 hospitalizaciones y entre 100 y 150 muertes cada año. Hoy causa menos de 1,400 hospitalizaciones y 30 muertes.',
  'vaccine.hpv.why':
    'El VPH causa más de 27,000 cánceres en mujeres y hombres cada año, y unas 4,000 mujeres mueren cada año de cáncer de cuello uterino.',
  'vaccine.menacwy.why':
    'La enfermedad meningocócica es poco común pero rápida: alrededor de 1 de cada 10 personas que la contraen muere.',
  'vaccine.dtap.why':
    'Alrededor de la mitad de los bebés menores de 1 año que contraen tos ferina necesitan atención en el hospital. La DTaP también protege contra la difteria y el tétanos.',
  'vaccine.hib.why':
    'Antes de la vacuna, el Hib causaba enfermedad grave en unos 20,000 niños pequeños al año en EE. UU. Desde entonces los casos bajaron más del 99%.',
  'vaccine.rotavirus.why':
    'Antes de la vacuna, el rotavirus enviaba al hospital a unos 62,500 niños menores de 3 años cada año en EE. UU.',
  'vaccine.polio.why':
    'La polio llegó a paralizar a unas 16,000 personas al año en EE. UU. La vacunación lo redujo a cero.',
  'vaccine.hepa.why':
    'De 2016 a 2023, grandes brotes de hepatitis A se extendieron por EE. UU., sobre todo por contacto cercano. En 2023 se reportaron 1,648 casos.',

  'vaccine.flu.name': 'Influenza (gripe)',
  'vaccine.flu.short': 'Gripe',
  'vaccine.covid.name': 'COVID-19',
  'vaccine.covid.short': 'COVID-19',
  'vaccine.tdap.name': 'Tdap',
  'vaccine.tdap.short': 'Tdap',
  'vaccine.shingles.name': 'Culebrilla (herpes zóster)',
  'vaccine.shingles.short': 'Culebrilla',
  'vaccine.pneumococcal.name': 'Neumococo',
  'vaccine.pneumococcal.short': 'Neumococo',
  'vaccine.rsv.name': 'VRS para adultos de 50 años o más',
  'vaccine.rsv.short': 'VRS',
  'vaccine.hepb.name': 'Hepatitis B',
  'vaccine.hepb.short': 'Hepatitis B',
  'vaccine.mmr.name': 'MMR (sarampión, paperas y rubéola)',
  'vaccine.mmr.short': 'MMR',
  'vaccine.varicella.name': 'Varicela',
  'vaccine.varicella.short': 'Varicela',
  'vaccine.hpv.name': 'VPH',
  'vaccine.hpv.short': 'VPH',
  'vaccine.menacwy.name': 'Meningococo ACWY',
  'vaccine.menacwy.short': 'Meningococo ACWY',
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

  // Preguntas de salud: traducción pendiente de revisión profesional.

  'relationship.child': 'Hija o hijo',
  'relationship.spouse': 'Cónyuge o pareja',
  'relationship.parent': 'Madre o padre',
  'relationship.guardian': 'Tutor o representante legal',
  'relationship.other': 'Otra',

  'section.patient': 'Paciente',
  'section.helper': 'Sus datos',
  'section.vaccines': 'Vacunas',
  'section.insurance': 'Seguro',
  'section.extras': 'Ahorre tiempo en la clínica',
  'section.sign': 'Consentimiento y firma',
  'summary.patient.todo': 'Nombre y fecha de nacimiento',
  'summary.helper.todo': 'Porque usted inscribe a {name}',
  'summary.helper.todoNoName': 'Porque usted inscribe a otra persona',
  'summary.vaccines.todo': 'Elija las vacunas',
  'summary.vaccines.notSure': 'Aún sin decidir. El farmacéutico lo revisará.',
  'summary.vaccines.withProduct': '{vaccine} ({product})',
  'summary.insurance.todo': 'Foto de la tarjeta, o escríbalo',
  'summary.insurance.medicare': 'Medicare',
  'summary.insurance.other': 'Seguro',
  'summary.insurance.none': 'Sin seguro',
  'summary.insurance.photosBoth': 'fotos del frente y del reverso añadidas',
  'summary.insurance.photoOne': 'una foto añadida',
  'summary.insurance.numberAdded': 'número añadido',
  'summary.insurance.typed': 'escrito a mano',
  'summary.extras.todo': 'Preguntas de salud, dirección, recordatorios',
  'summary.extras.skipped': 'Omitido por ahora',
  'summary.extras.health': 'Preguntas de salud respondidas',
  'summary.extras.more': 'Raza añadida',
  'summary.extras.address': 'Dirección añadida',
  'summary.extras.reminders': 'Recordatorio añadido',
  'summary.sign.todo': 'Revise y firme para terminar',
  'summary.sign.done': 'Firmado por {name}',

  'record.medicareEnding': 'Número de Medicare terminado en {ending}',
  'clinic.dateAtTime': '{date}, {time}',
  'clinic.kicker': 'Clínica de vacunación',
  'demo.notice': 'Solo es una demostración. Todo lo que aparece aquí es inventado. Por favor, no escriba datos personales reales.',
  'page.signup': 'Inscripción para vacunas',
  'page.start': 'Inicio',
  'page.done': 'Inscripción completa',
  'page.title': '{page} · Inscripción para vacunas en {pharmacy}',
  'done.forgotten': 'Sus datos se borraron de este dispositivo.',
  'clinic.where': '{pharmacy} · {address}',
  'help.call': '¿Necesita ayuda? Llame a {pharmacy} al {phone}.',
  'aside.signingUp': 'Inscribiendo a {name}',

  'start.title': '¿Para quién es esta inscripción?',
  'start.title#pass': 'Primero, ¿para quién es el pase?',
  'start.titleAgain': 'O empiece una inscripción nueva. ¿Para quién es?',
  'start.self': 'Para mí',
  'start.self#pass': 'Para mí',
  'start.selfSub': 'Soy quien va a recibir la vacuna',
  'start.other': 'Para otra persona',
  'start.other#pass': 'Para alguien a quien ayudo',
  'start.otherSub': 'Mi madre o padre, un hijo o alguien a quien cuido',

  'welcome.title': 'Bienvenido de nuevo',
  'welcome.continue': 'Continuar la inscripción de {name}',
  'welcome.continueSelf': 'Continuar su inscripción',
  'welcome.stoppedAt': 'Se quedó en {section}',
  'welcome.saved':
    'Guardado en este dispositivo desde la última vez. Los números de seguro, las respuestas de salud y las firmas nunca se guardan.',
  'welcome.forget': 'Borrar lo guardado en este dispositivo',

  'patient.lead': 'Escriba los datos tal como aparecen en la tarjeta del seguro o de Medicare.',
  'patient.firstName': 'Nombre',
  'patient.lastName': 'Apellido',
  'patient.name': 'Nombre completo',
  'patient.preferredName': 'Nombre preferido',
  'patient.looking': 'Buscando un registro existente…',
  'patient.notFound':
    'Aún no tenemos a {name} en nuestros registros. No hay problema: crearemos su registro.',
  'patient.notFound.self':
    'Aún no le tenemos en nuestros registros. No hay problema: crearemos su registro.',
  'patient.foundLead': 'Compruebe que sigue siendo correcto. Toque una línea con flecha para cambiarla.',
  'patient.foundNote':
    'Encontramos el registro de {name} en {pharmacy}. Algunas partes están ocultas por privacidad.',
  'patient.foundNote.self':
    'Encontramos su registro en {pharmacy}. Algunas partes están ocultas por privacidad.',
  'patient.confirm': 'Sí, es correcto',
  'patient.reject': 'No es {name}',
  'patient.reject.self': 'No soy yo',
  'patient.minorNote':
    '{name} es menor de 18 años, así que su padre, madre o tutor legal debe completar esta inscripción. El siguiente paso pide sus datos.',
  'patient.minorNote.self':
    'Usted es menor de 18 años, así que su padre, madre o tutor legal debe completar esta inscripción. El siguiente paso pide sus datos.',
  'patient.review.preferred': 'Nombre preferido (opcional)',
  'patient.review.addName': 'Añadir un nombre',
  'patient.review.address': 'Dirección',
  'patient.review.phone': 'Teléfono',
  'patient.review.insurance': 'Seguro',

  'helper.lead': 'Porque usted inscribe a {name}.',
  'helper.leadNoName': 'Porque usted inscribe a otra persona.',
  'helper.firstName': 'Su nombre',
  'helper.lastName': 'Su apellido',
  'helper.name': 'Su nombre completo',
  'helper.relationship': 'Su relación con {name}',
  'helper.relationshipNoName': 'Su relación con el paciente',
  'helper.relationshipChoose': 'Elija una opción',
  'helper.relationshipOther': 'Describa su relación',
  'helper.phone': 'Su número de celular',

  'vaccines.lead':
    'Toque una vacuna para añadirla. El farmacéutico confirmará en la clínica qué le conviene a {name}.',
  'vaccines.lead.self':
    'Toque una vacuna para añadirla. El farmacéutico confirmará en la clínica qué le conviene a usted.',
  'vaccines.lastDose': 'Última dosis registrada: {date}',
  'vaccines.noDose': 'No hay dosis registradas.',
  'vaccines.whichProduct': '¿Qué vacuna de {vaccine}?',
  'vaccines.sameAsLast': 'La misma que la última vez',
  'vaccines.suggestedFromAge': 'Sugerida a partir de los {age} años',
  'vaccines.otherOptions': 'Otras opciones ({count})',
  'vaccines.noPreference': 'Sin preferencia',
  'vaccines.askPharmacist': 'Prefiero preguntar al farmacéutico',
  'vaccines.pickSameAsLast': '{product} · la misma que la última vez',
  'vaccines.chosen': 'Elegido: {choice}',
  'vaccines.hadWarning':
    'Según nuestros registros, {name} recibió esta vacuna el {date}, así que quizá no necesite otra. Puede mantenerla y el farmacéutico lo confirmará.',
  'vaccines.hadWarning.self':
    'Según nuestros registros, usted recibió esta vacuna el {date}, así que quizá no necesite otra. Puede mantenerla y el farmacéutico lo confirmará.',
  'vaccines.notSure': 'No sé qué necesita {name}',
  'vaccines.notSure.self': 'No sé qué necesito',
  'vaccines.notSureSub':
    'El farmacéutico lo revisará en la clínica. Se quita lo que haya elegido arriba.',
  'vaccines.source': 'Fuente',
  'vaccines.aboutPlaceholder':
    'Esta vacuna se aplica con una inyección en la clínica. Antes de aplicarla, el farmacéutico revisa el registro y confirma el producto y el momento adecuados.',
  'vaccines.goodToKnowPlaceholder':
    'Lleve una prenda con mangas fáciles de subir. Avise al farmacéutico si hoy no se siente bien o si alguna vez tuvo una reacción a una vacuna. Puede que le pidan esperar unos 15 minutos después de la inyección.',

  'insurance.kind.legend': 'Tipo de seguro',
  'insurance.kind.medicare': 'Medicare',
  'insurance.kind.other': 'Otro seguro',
  'insurance.noneNote':
    'Puede inscribirse aunque no tenga seguro. En la clínica, el farmacéutico le dirá el costo antes de aplicar cualquier vacuna y puede orientarle sobre programas que ayudan a pagarla.',
  'insurance.onFile': 'Registrado en {pharmacy}: número de Medicare terminado en {ending}.',
  'insurance.typeIn': 'Escribir los datos a mano',
  'insurance.retake': 'Repetir',
  'insurance.photoAlt.front': 'Foto del frente de la tarjeta',
  'insurance.photoAlt.back': 'Foto del reverso de la tarjeta',
  'insurance.reading': 'Leyendo su tarjeta…',
  'insurance.readFailed':
    'No pudimos leer la tarjeta. Tome la foto de nuevo o escriba los datos a mano.',
  'insurance.fieldCheck': 'Revise este número. Era difícil de leer en la foto.',
  'insurance.company': 'Aseguradora',
  'insurance.memberId': 'Número de miembro',
  'insurance.groupId': 'RxGrp o número de grupo',
  'insurance.medicareNumber': 'Número de Medicare (MBI)',
  'insurance.medicareHint':
    'Por ejemplo 1EG4-TE5-MK72. Tiene 11 números y letras mayúsculas y está en la tarjeta roja, blanca y azul. Si también tiene una tarjeta de Medicare Advantage o de un plan de medicamentos, la farmacia puede pedirla.',
  'insurance.ssn4': 'Últimos 4 dígitos del número de Seguro Social',
  'insurance.secondCard': 'Añadir una segunda tarjeta',
  'insurance.secondCardNote':
    'Si hay una segunda tarjeta de seguro, llévela a la clínica y la farmacia la añadirá allí. Añadirla aquí todavía no está disponible.',
  'insurance.drop.front': 'Frente de la tarjeta',
  'insurance.drop.back': 'Reverso de la tarjeta',
  'insurance.drop.added': 'Foto añadida',

  'camera.front': 'Frente de la tarjeta',
  'camera.back': 'Reverso de la tarjeta',
  'camera.text': 'Mantenga la tarjeta dentro del marco y luego pulse el botón.',
  'camera.view': 'Vista de la cámara en vivo con un marco para la tarjeta',
  'camera.cancel': 'Cancelar',
  'camera.take': 'Tomar la foto',
  'camera.uploadInstead': 'Subir un archivo',
  'camera.reviewText': 'Compruebe que se puede leer cada línea.',
  'camera.photoAlt': 'La foto que acaba de tomar',
  'camera.use': 'Usar esta foto',
  'camera.retake': 'Repetir',

  'extras.lead': 'Opcional. Todo lo que añada ahora es un formulario menos en la clínica.',
  'extras.continue': 'Continuar a la firma',
  'extras.skip': 'Omitir por ahora',
  'extras.health.title': 'Preguntas de salud',
  'extras.health.savedNone': 'Guardado. Respondió No a todas las preguntas.',
  'extras.health.savedSome':
    'Guardado. Respondió Sí o No estoy seguro a {count} preguntas. El farmacéutico las revisará con usted.',
  'extras.health.lead': 'Responda cada pregunta. Si no está seguro, elija "No estoy seguro".',
  'extras.health.save': 'Guardar respuestas',
  'extras.more.choose': 'Elija una opción',
  'sex.female': 'Femenino',
  'sex.male': 'Masculino',
  'sex.another': 'No binario (X)',
  'sex.preferNot': 'Prefiero no decirlo',
  'race.aian': 'Indígena americano o nativo de Alaska',
  'race.asian': 'Asiático',
  'race.black': 'Negro o afroamericano',
  'race.nhpi': 'Nativo de Hawái u otra isla del Pacífico',
  'race.white': 'Blanco',
  'race.other': 'Otra raza',
  'race.preferNot': 'Prefiero no decirlo',
  'extras.address.title': 'Dirección de {name}',
  'extras.address.title.self': 'Su dirección',
  'extras.address.todo': 'Añadir una dirección',
  'extras.address.search': 'Empiece a escribir la dirección',
  'extras.address.byHand': 'Escribir la dirección a mano',
  'extras.address.noMatch': 'No se encontró una dirección. Elija "Escribir la dirección a mano".',
  'extras.address.useSearch': 'Buscar la dirección',
  'extras.address.street': 'Calle y número',
  'extras.address.unit': 'Apartamento o unidad',
  'extras.address.city': 'Ciudad',
  'extras.address.state': 'Estado',
  'extras.address.zip': 'Código postal',
  'extras.address.onFile': 'Registrada en {pharmacy}: {address}',
  'extras.address.chosen': 'Dirección',
  'extras.address.change': 'Usar otra dirección',
  'extras.reminders.title': 'Recordatorios',

  'sign.submit': 'Inscribirme',
  'sign.submit#pass': 'Firmar y obtener mi pase',
  'sign.submitNamed': 'Inscribir a {name}',
  'sign.submitNamed#pass': 'Firmar y obtener el pase de {name}',
  'sign.lead':
    'Último paso: revise y firme. Elija cualquier sección de arriba para revisarla o cambiarla.',
  'sign.lead#pass': 'Último paso: revise y firme. Elija cualquier línea de abajo para cambiarla.',
  'review.you': 'Usted',
  'sign.who': '¿Quién firma?',
  'sign.signerName': 'Escriba su nombre completo para firmar',
  'sign.signerNameHint': 'Escríbalo como aparece: {name}',
  'sign.signature': 'Firma',
  'sign.drawArea': 'Dibuje su firma aquí',
  'sign.drawn': 'Su firma dibujada',
  'sign.clear': 'Borrar',
  'sign.pharmacyConsent': 'Consentimiento para la vacunación',
  'sign.onecareConsent': 'Consentimiento de The One Care',

  'done.title': '{name} ya tiene su inscripción',
  'done.title#pass': 'El pase de {name} está listo.',
  'done.title.self': 'Ya tiene su inscripción',
  'done.title.self#pass': 'Su pase está listo.',
  'done.vaccinesRequested': 'Vacunas solicitadas',
  'done.vaccinesRequested#pass': 'Vacunas solicitadas',
  'done.pharmacistConfirms': 'el farmacéutico lo confirmará',
  'done.vaccinesNotSure': 'El farmacéutico revisará las vacunas en la clínica.',
  'done.confirmation': 'Número de confirmación: {id}',
  'done.calendar': 'Añadir al calendario',
  'done.calendarTitle': 'Clínica de vacunación en {pharmacy}',
  'done.another': 'Inscribir a otra persona',
  'done.another#pass': 'Obtener un pase para otra persona',
  'done.stillOpen': 'Aún pendiente',
  'done.stillOpenText': 'Opcional. Puede añadirlos ahora si lo desea.',
  'done.open.health': 'Responder las preguntas de salud',
  'done.saved':
    'Guardado en este dispositivo, como usted pidió. Los números de seguro, las respuestas de salud y las firmas nunca se guardan.',

  'error.firstName': 'Escriba el nombre como aparece en la tarjeta del seguro.',
  'error.lastName': 'Escriba el apellido como aparece en la tarjeta del seguro.',
  'error.dobMissing': 'Escriba el mes, el día y el año de nacimiento.',
  'error.dobInvalid': 'Revise la fecha. Por ejemplo, el 14 de febrero de 1954 es 02 14 1954.',
  'error.dobFuture': 'La fecha de nacimiento no puede ser futura. Revise el año.',
  'error.lookupFailed':
    'No pudimos buscar un registro existente. Puede continuar; el farmacéutico lo revisará en la clínica.',
  'error.helperFirstName': 'Escriba su nombre.',
  'error.helperLastName': 'Escriba su apellido.',
  'error.relationship': 'Elija su relación con {name}.',
  'error.relationshipOther': 'Describa su relación con {name}.',
  'error.phone': 'Escriba un número de teléfono de 10 dígitos, por ejemplo (313) 555-0142.',
  'error.email': 'Escriba un correo electrónico completo, por ejemplo nombre@ejemplo.com.',
  'error.vaccines': 'Elija al menos una vacuna, o elija "No sé qué necesito".',
  'error.insuranceKind': 'Elija el tipo de seguro.',
  'error.medicareNumber':
    'Escriba el número de Medicare de 11 caracteres de la tarjeta roja, blanca y azul. Usa números y letras mayúsculas.',
  'error.ssn4': 'Escriba los últimos 4 dígitos del número de Seguro Social.',
  'error.insuranceCard':
    'Añada fotos del frente y del reverso de la tarjeta, o elija "Escribir los datos a mano".',
  'error.submit':
    'Su inscripción no se envió. Inténtelo de nuevo. Si el problema continúa, llame a {pharmacy} al {phone}.',

  'b.start.title': 'Reservemos un lugar en la clínica de vacunación.',
  'b.start.passNote': 'Cuatro sellos y el pase es suyo.',
  'b.heading.patient': '¿Quién va a recibir la vacuna?',
  'b.heading.patientFound': '¿Es {name}?',
  'b.heading.patientFound.self': '¿Es usted?',
  'b.heading.helper': '¿Y usted quién es?',
  'b.heading.vaccines': '¿Qué vacunas van en el pase de {name}?',
  'b.heading.vaccinesNoName': '¿Qué vacunas van en el pase?',
  'b.heading.insurance': 'Tome una foto de la tarjeta. Nosotros escribimos.',
  'b.heading.extras': '¿Quiere ahorrarse el papeleo?',
  'b.heading.health': 'Preguntas de salud sobre {name}',
  'b.heading.health.self': 'Sus preguntas de salud',
  'b.heading.sign': 'Último sello: revise y firme.',
  'b.pass.shots': 'Vacunas en el pase',

  'summary.extras.phone': 'Teléfono añadido',
  'summary.insurance.notSure': 'No está seguro. El farmacéutico lo revisará en la clínica.',
  'reason.extras.reminders':
    'Opcional. Se envía un recordatorio antes de la clínica por correo electrónico, mensaje de texto o ambos.',
  'reason.patient.email':
    'La confirmación de su inscripción se envía a esta dirección. Puede ser su propio correo o el de un familiar.',
  'error.insuranceHas': 'Elija Sí, No o No estoy seguro.',
  'error.memberId': 'Escriba el número de miembro como aparece en la tarjeta.',
  'patient.sex': 'Sexo (como aparece en la tarjeta del seguro o la identificación)',
  'patient.email': 'Correo electrónico para la confirmación',
  'patient.emailHint': 'Aquí se envía la confirmación de la inscripción.',
  'patient.emailOwner': '¿De quién es este correo?',
  'patient.emailOwner.mine': 'Mío',
  'patient.emailOwner.patient': 'De {name}',
  'patient.emailOwner.patientNoName': 'Del paciente',
  'insurance.has.legend': '¿{name} tiene seguro médico?',
  'insurance.has.legend.self': '¿Tiene seguro médico?',
  'insurance.has.hint': 'Esto incluye Medicare y Medicaid.',
  'insurance.has.yes': 'Sí',
  'insurance.has.no': 'No',
  'insurance.has.notSure': 'No estoy seguro',
  'insurance.notSureNote':
    'No hay problema. Lleve a la clínica cualquier tarjeta de seguro o de Medicare y el farmacéutico la revisará allí.',
  'insurance.card.title': 'Añada la tarjeta de seguro de {name}',
  'insurance.card.title.self': 'Añada su tarjeta de seguro',
  'insurance.card.hint': 'Añada fotos del frente y del reverso. Nosotros completamos los datos.',
  'insurance.card.photos': 'Fotos de la tarjeta',
  'insurance.uploadPhoto': 'Subir foto',
  'insurance.replacePhoto': 'Cambiar foto',
  'insurance.takePhoto': 'Tomar foto',
  'insurance.ofSide': ': {side}',
  'insurance.details.title': 'Escriba los datos del seguro de {name}',
  'insurance.details.title.self': 'Escriba los datos de su seguro',
  'insurance.uploadInstead': 'Subir una tarjeta en su lugar',
  'insurance.companyHint': 'Como aparece en la tarjeta.',
  'insurance.groupHint': 'Escríbalo si aparece en la tarjeta.',
  'extras.health.text': 'Respóndalas ahora para ahorrar tiempo en la clínica.',
  'extras.health.notStarted': 'Sin empezar',
  'extras.health.open': 'Responder las preguntas de salud',
  'extras.health.change': 'Cambiar las respuestas',
  'extras.phone': 'Número de teléfono',
  'extras.phoneHint':
    'Por si la farmacia necesita comunicarse con {name}. Los recordatorios por texto se envían aquí.',
  'extras.phoneHint.self':
    'Por si la farmacia necesita comunicarse con usted. Los recordatorios por texto se envían aquí.',
  'extras.race': 'Raza (opcional). Elija todas las que correspondan.',

  'vaccines.productDraft':
    'Las notas de los productos se revisaron con sus etiquetas. El farmacéutico confirma el producto adecuado en la clínica.',
  'insurance.planName': 'Nombre del plan',
  'insurance.bin': 'RxBIN',
  'insurance.pcn': 'RxPCN (si aparece en su tarjeta)',
  'reason.insurance.planName':
    'El nombre del plan aparece en la tarjeta y se usa para la facturación.',
  'reason.insurance.bin':
    'Un número de 6 dígitos marcado como RxBIN en la mayoría de las tarjetas. Elija "Mi tarjeta no los muestra" si la tarjeta no lo tiene.',
  'reason.insurance.pcn':
    'Un código de facturación marcado como RxPCN en la mayoría de las tarjetas de farmacia. Déjelo en blanco si la tarjeta no lo muestra.',
  'error.cardDetail': 'Escríbalo como aparece en la tarjeta.',
  'error.sex': 'Elija una opción. Puede elegir "Prefiero no decirlo".',
  'stamps.goTo': 'Ir a {name}',
  'product.fluzone-hd.details':
    'Vacuna contra la gripe de dosis más alta para adultos de 65 años o más.',
  'product.fluad.details':
    'Vacuna contra la gripe con un ingrediente añadido que ayuda al cuerpo a responder con más fuerza, para adultos de 65 años o más.',
  'product.flublok.details': 'Vacuna contra la gripe sin huevo, a partir de los 9 años.',
  'product.fluzone.details': 'Vacuna estándar contra la gripe, a partir de los 6 meses.',
  'product.spikevax.details':
    'Vacuna de ARNm contra el COVID-19 de Moderna. Para adultos de 65 años o más, y de 6 meses a 64 años con una condición de alto riesgo.',
  'product.comirnaty.details':
    'Vacuna de ARNm contra el COVID-19 de Pfizer-BioNTech. Para mayores de 65 años, y de 5 a 64 con una condición de alto riesgo.',
  'product.nuvaxovid.details':
    'Vacuna contra el COVID-19 a base de proteínas, no de ARNm. Para mayores de 65 años, y de 12 a 64 con una condición de alto riesgo.',
  'product.arexvy.details':
    'Una dosis. Los CDC recomiendan la vacuna contra el VRS para todos los adultos de 75 años o más, y de 50 a 74 con mayor riesgo.',
  'product.abrysvo.details':
    'Una dosis. Los CDC recomiendan la vacuna contra el VRS para todos los adultos de 75 años o más, y de 50 a 74 con mayor riesgo. También se aplica en el embarazo, semanas 32 a 36, para proteger al recién nacido.',
  'product.mresvia.details':
    'Una dosis. Los CDC recomiendan la vacuna contra el VRS para todos los adultos de 75 años o más, y de 50 a 74 con mayor riesgo.',
  'product.boostrix.details':
    'Refuerzo de Tdap de GSK, a partir de los 10 años, también en el embarazo.',
  'product.adacel.details': 'Refuerzo de Tdap de Sanofi, de los 10 a los 64 años.',
  'product.shingrix.details':
    'Dos dosis, con 2 a 6 meses de separación, para adultos de 50 años o más.',
  'product.prevnar20.details':
    'Cubre 20 tipos de neumococo. El farmacéutico elegirá la adecuada para usted.',
  'product.capvaxive.details':
    'Cubre 21 tipos. Para adultos y algunos niños con mayor riesgo. El farmacéutico elegirá la adecuada para usted.',
  'product.vaxneuvance.details':
    'Cubre 15 tipos de neumococo. El farmacéutico elegirá la adecuada para usted.',
  'product.pneumovax23.details':
    'Cubre 23 tipos de neumococo. El farmacéutico elegirá la adecuada para usted.',
  'product.heplisav-b.details':
    'Dos dosis, con un mes de separación. Para adultos de 18 años o más.',
  'product.engerix-b.details': 'Tres dosis a lo largo de seis meses.',
  'product.recombivax-hb.details': 'Tres dosis a lo largo de seis meses.',
  'product.havrix.details': 'Dos dosis, con al menos seis meses de separación.',
  'product.vaqta.details': 'Dos dosis, con al menos seis meses de separación.',
  'product.mmr-ii.details': 'Vacuna viva de Merck contra el sarampión, las paperas y la rubéola.',
  'product.priorix.details': 'Vacuna viva de GSK contra el sarampión, las paperas y la rubéola.',
  'product.varivax.details': 'Vacuna viva contra la varicela, de Merck. Dos dosis.',
  'product.ipol.details': 'Vacuna inactivada contra la polio, de Sanofi; se aplica como inyección.',
  'product.menquadfi.details': 'A partir de las 6 semanas de edad.',
  'product.menveo.details': 'De los 2 meses a los 55 años.',
  'product.daptacel.details': 'Para niños de 6 semanas a 6 años.',
  'product.infanrix.details': 'Para niños de 6 semanas a 6 años.',
  'product.acthib.details': 'Se aplica en una serie durante la infancia, con un refuerzo.',
  'product.pedvaxhib.details': 'Se aplica en una serie durante la infancia, con un refuerzo.',
  'product.hiberix.details': 'Se aplica en una serie durante la infancia, con un refuerzo.',
  'product.rotateq.details': 'Gotas por la boca. Tres dosis.',
  'product.rotarix.details': 'Gotas por la boca. Dos dosis.',
  'product.gardasil9.details': 'Cubre 9 tipos de VPH. Dos o tres dosis, según la edad.',

  'common.newTab': '(se abre en una pestaña nueva)',
  'error.prefix': 'Error:',
  'language.help': '¿Necesita ayuda en otro idioma? Llame a {pharmacy} al {phone}.',
  'footer.label': 'Pie de página',
  'start.time': 'Esto toma unos 3 minutos. Tenga a mano su tarjeta del seguro o de Medicare.',
  'clinic.closed':
    'La inscripción para esta clínica ya cerró. Llame a {pharmacy} al {phone} para conocer otras fechas.',
  'restored.notice':
    'Por su privacidad, algunas respuestas no se guardaron. Responda de nuevo las secciones marcadas.',
  'nav.state.again': 'Responda de nuevo',
  'save.legend': '¿Guardar estos datos en este dispositivo para la próxima vez?',
  'save.hint':
    'Elija No en una computadora compartida. Los números de seguro, las respuestas de salud y las firmas nunca se guardan.',
  'save.no': 'No, no guardarlos',
  'save.yes': 'Sí, guardarlos en este dispositivo',
  'patient.emailOwner.other': 'De otra persona',
  'helper.reuse.title': '¿Sigue siendo {name}?',
  'helper.reuse.text':
    'Estos datos son de una inscripción anterior en este dispositivo. Confírmelos antes de volver a usarlos.',
  'helper.reuse.yes': 'Sí, soy yo',
  'helper.reuse.no': 'No, otra persona está llenando esto',
  'relationship.guardianMinor': 'Tutor legal',
  'error.name': 'Use solo letras, espacios, guiones y apóstrofos.',
  'error.relationshipMinor':
    'Para menores de 18 años, la inscripción debe completarla su padre, madre o tutor legal.',
  'error.helperReuse': 'Confirme quién está llenando este formulario.',
  'reason.patient.name.other':
    'El nombre legal de {name}, como aparece en su tarjeta del seguro o de Medicare, se usa para encontrar sus registros y facturar a su plan.',
  'reason.patient.dob.other':
    'La fecha de nacimiento de {name} se usa para encontrar sus registros, verificar su seguro y mostrar las vacunas recomendadas para su edad.',
  'reason.patient.race.other':
    'Opcional. La respuesta se usa sin el nombre de {name} para confirmar que nuestras clínicas atienden a todas las comunidades. No afecta su atención.',
  'reason.extras.address.other':
    'La dirección de {name} se usa para facturar a su seguro y para registrar sus vacunas en el registro estatal de vacunación. Es obligatoria cuando se factura al seguro.',
  'vaccine.rsvPregnancy.name': 'VRS durante el embarazo (semanas 32 a 36)',
  'vaccine.rsvPregnancy.short': 'VRS (embarazo)',
  'vaccine.rsvPregnancy.why':
    'Se aplica en las semanas 32 a 36 del embarazo, en temporada, y protege al bebé del VRS en sus primeros meses. Abrysvo es la única vacuna contra el VRS que se aplica en el embarazo.',
  'vaccines.registry':
    'Según el registro estatal de vacunación ({registry}) y los registros de {pharmacy}. Los registros pueden estar incompletos.',
  'vaccines.together':
    'Puede recibir más de una vacuna en la misma visita. Es seguro y común. El farmacéutico confirmará lo que le conviene.',
  'vaccines.together.other':
    'Se puede aplicar más de una vacuna en la misma visita. Es seguro y común. El farmacéutico confirmará lo que le conviene a {name}.',
  'vaccines.adultSheet': 'Por qué los adultos necesitan vacunas (hoja de 1 página, en inglés)',
  'vaccines.recommended': 'Recomendadas para usted',
  'vaccines.recommended.other': 'Recomendadas para {name}',
  'vaccines.otherGroup': 'Otras vacunas',
  'vaccines.multiple':
    'Normalmente se pueden aplicar en la misma visita. El farmacéutico lo confirmará.',
  'vaccines.line.due': 'Le corresponde ahora, según el registro estatal.',
  'vaccines.line.flu': 'Recomendada cada temporada de gripe.',
  'vaccines.line.flu65':
    'Recomendada cada temporada de gripe. A partir de los 65 años se prefieren las vacunas de dosis alta o con adyuvante.',
  'vaccines.line.covid':
    'Vacuna actualizada disponible esta temporada para adultos de 65 años o más.',
  'vaccines.line.covidOther':
    'Para personas con ciertas condiciones de salud. El farmacéutico lo confirmará.',
  'vaccines.line.rsv': 'Recomendada una vez a partir de los 75 años.',
  'vaccines.line.rsvOther':
    'Recomendada para algunos adultos de 50 a 74 años con ciertas condiciones de salud. El farmacéutico lo confirmará.',
  'vaccines.line.rsvPregnancy':
    'Se aplica en las semanas 32 a 36 del embarazo, en temporada, para proteger al bebé. Solo Abrysvo.',
  'vaccines.line.shingles': 'Recomendada a partir de los 50 años, 2 dosis.',
  'vaccines.line.shinglesOther': 'Para personas con el sistema inmunitario debilitado.',
  'vaccines.line.pneumococcal': 'Recomendada a partir de los 50 años.',
  'vaccines.line.pneumococcalOther': 'Para personas con ciertas condiciones de salud.',
  'vaccines.line.tdap': 'Recomendada una vez en la edad adulta y luego un refuerzo cada 10 años.',
  'vaccines.line.hepb': 'Recomendada para adultos menores de 60 años.',
  'vaccines.line.hepbOther':
    'Para adultos con factores de riesgo, o para cualquiera que quiera protegerse.',
  'vaccines.line.hpv': 'Recomendada hasta los 26 años.',
  'vaccines.line.hpvOther': 'Hable con el farmacéutico.',
  'vaccines.line.pharmacistConfirms': 'El farmacéutico confirmará si es adecuada para usted.',
  'vaccines.line.child': 'El farmacéutico confirmará lo que su hijo o hija necesita.',
  'vaccines.decide': 'Si no es hoy',
  'vaccines.notToday': 'Hoy no',
  'vaccines.askAtVisit': 'Preguntar al farmacéutico en mi visita',
  'vaccines.talk.legend': '¿Hay algo que quiera hablar con el farmacéutico? (opcional)',
  'vaccines.talk.sideEffects': 'Efectos secundarios',
  'vaccines.talk.cost': 'Costo',
  'vaccines.talk.notSureNeed': 'No estoy seguro de necesitarla',
  'vaccines.talk.other': 'Otra cosa',
  'vaccines.checklist': '¿No sabe si la necesita? Lea esta breve lista (en inglés).',
  'vaccines.pharmacistPicks': 'El farmacéutico elegirá una de estas:',
  'summary.vaccines.ask': 'Preguntar en la visita: {vaccines}',
  'product.mflusiva.details': 'Vacuna de ARNm contra la gripe para adultos de 50 años o más.',
  'product.mnexspike.details':
    'Vacuna de ARNm contra el COVID-19 de Moderna, de dosis más baja. Para mayores de 65 años, y de 12 a 64 con una condición de alto riesgo.',
  'product.abrysvo-pregnancy.details':
    'Una dosis durante el embarazo, semanas 32 a 36, para proteger al recién nacido. A partir de los 18 años.',
  'insurance.coverage':
    '{pharmacy} revisará la cobertura y se comunicará con usted sobre cualquier costo antes de la visita.',
  'insurance.privacy': 'Solo {pharmacy} ve estas respuestas.',
  'insurance.binHint': 'También llamado BIN. 6 dígitos.',
  'insurance.rxNotShown': 'Mi tarjeta no los muestra',
  'insurance.whereFind': '¿Dónde los encuentro?',
  'insurance.sampleCard':
    'Tarjeta de farmacia de ejemplo. Están marcados con un círculo el número de miembro, RxBIN, RxPCN y RxGrp.',
  'insurance.sampleMedicare':
    'Tarjeta de Medicare de ejemplo. El número de Medicare está marcado con un círculo.',
  'insurance.sample.plan': 'PLAN DE SALUD DE EJEMPLO',
  'insurance.sample.name': 'ALEX EJEMPLO',
  'insurance.sample.member': 'N.º de miembro',
  'insurance.sample.medicare': 'SEGURO DE SALUD MEDICARE',
  'insurance.sample.medicareNumber': 'Número de Medicare',
  'insurance.medicareWhere': '¿Dónde está el número de Medicare?',
  'insurance.ssnHint': 'Algunos planes de seguro usan estos dígitos para encontrar el registro.',
  'insurance.photoUnusable':
    'Esta foto es difícil de leer. Tómela de nuevo con buena luz y con toda la tarjeta dentro del marco.',
  'partD.legend':
    '¿El paciente tiene una tarjeta de plan de medicamentos de Medicare (Parte D) o de Medicare Advantage?',
  'partD.hint':
    'Medicare paga las vacunas contra la culebrilla, el VRS y Tdap a través de un plan de medicamentos, no con la tarjeta roja, blanca y azul.',
  'partD.planName': 'Nombre del plan de medicamentos',
  'partD.noPlan':
    'Si {pharmacy} no puede facturar una vacuna a su seguro, {pharmacy} se comunicará con usted antes de su visita.',
  'vfc.note':
    'Las vacunas para niños con Medicaid o sin seguro son gratuitas a través del programa Vacunas para Niños, en consultorios médicos y departamentos de salud locales. Esta farmacia no participa en el programa por ahora.',
  'vfc.continue': 'Entiendo, y deseo continuar y pagar en la clínica',
  'error.rxBin':
    'El RxBIN tiene 6 dígitos. Revise el número en la tarjeta, o elija "Mi tarjeta no los muestra".',
  'error.partD': 'Elija Sí, No o No estoy seguro.',
  'error.vfc': 'Elija esta opción para continuar.',
  'extras.health.reassure':
    'Responder que sí no significa necesariamente que no pueda vacunarse. Si una pregunta no está clara, el farmacéutico se la explicará.',
  'extras.health.reassure.child':
    'Responder que sí no significa necesariamente que {name} no pueda vacunarse. El farmacéutico puede hacer algunas preguntas más.',
  'extras.health.privacy': 'Solo {pharmacy} ve estas respuestas.',
  'extras.health.allergy': '¿A qué es la alergia y qué pasó?',
  'extras.health.reaction': 'Describa la reacción (opcional).',
  'extras.health.reactionNote': 'El farmacéutico hablará con usted sobre esto antes de la vacuna.',
  'extras.health.savedOne':
    'Guardado. Respondió Sí o No estoy seguro a 1 pregunta. El farmacéutico la revisará con usted.',
  'error.healthUnanswered': 'Responda cada pregunta. Si no está seguro, elija "No estoy seguro".',
  'extras.ethnicity': '¿Es usted hispano o latino? (opcional)',
  'extras.ethnicity.other': '¿{name} es hispano o latino? (opcional)',
  'ethnicity.hispanic': 'Hispano o latino',
  'ethnicity.notHispanic': 'No hispano ni latino',
  'ethnicity.preferNot': 'Prefiero no decirlo',
  'extras.address.required': 'Obligatoria, porque se facturará al seguro.',
  'extras.address.choose': 'Elija un estado',
  'error.zip': 'Escriba un código postal de 5 dígitos.',
  'error.street': 'Escriba la dirección.',
  'error.city': 'Escriba la ciudad.',
  'error.state': 'Elija el estado.',
  'error.address': 'Añada la dirección. Es obligatoria porque se facturará al seguro.',
  'extras.reminders.legend': '¿Cómo le recordamos la visita?',
  'extras.reminder.email': 'Correo electrónico',
  'extras.reminder.text': 'Mensaje de texto',
  'extras.reminder.both': 'Texto y correo electrónico',
  'extras.reminder.none': 'Sin recordatorios',
  'extras.reminder.emailTo': 'Los recordatorios por correo se envían a {email}.',
  'extras.reminder.textConsent':
    review('Al elegir texto, acepta recibir mensajes de texto de {pharmacy} sobre la visita de vacunación en {facility}, enviados al {phone}. Pueden aplicarse tarifas de mensajes y datos. Responda STOP para dejar de recibirlos o HELP para obtener ayuda. Aceptar no es necesario para vacunarse.'),
  'extras.reminder.noPhone':
    'Escriba arriba un número de teléfono para los recordatorios por texto.',
  'household.sameAddress': 'La misma dirección que {name}',
  'household.samePhone': 'El mismo teléfono que {name}',
  'household.samePlan': 'El mismo plan que {name}',
  'household.samePlanHint':
    'Revise cada dato con la tarjeta de esta persona y cambie lo que sea distinto, como el número de miembro.',
  'health.adult.q1': review('¿Se siente mal hoy?'),
  'health.adult.q2':
    review('¿Es alérgico a algún medicamento, alimento, látex o componente de una vacuna?'),
  'health.adult.q3': review('¿Alguna vez tuvo una reacción grave después de una vacuna?'),
  'health.adult.q4':
    review('¿Tiene una enfermedad crónica del corazón, los pulmones, los riñones o del metabolismo (como diabetes), asma, un trastorno de la sangre, no tiene bazo, tiene un implante coclear o una fuga de líquido cefalorraquídeo? ¿Toma aspirina todos los días?'),
  'health.adult.q5':
    review('¿Tiene cáncer, leucemia, VIH/sida u otro problema del sistema inmunitario?'),
  'health.adult.q6':
    review('¿Alguno de sus padres o hermanos tiene un problema del sistema inmunitario?'),
  'health.adult.q7':
    review('En los últimos 6 meses, ¿ha tomado medicamentos que debilitan el sistema inmunitario (como esteroides, medicamentos contra el cáncer o algunos para la artritis, la enfermedad de Crohn o la psoriasis), o recibió radioterapia?'),
  'health.adult.q8':
    review('¿Ha tenido una convulsión, o un problema del cerebro o de otra parte del sistema nervioso?'),
  'health.adult.q9':
    review('¿Alguna vez tuvo inflamación del corazón (miocarditis o pericarditis), o MIS-A o MIS-C después del COVID-19?'),
  'health.adult.q10':
    review('En el último año, ¿recibió inmunoglobulina, sangre o productos de la sangre, o un medicamento antiviral?'),
  'health.adult.q11': review('¿Está embarazada?'),
  'health.adult.q12': review('¿Recibió alguna vacuna en las últimas 4 semanas?'),
  'health.adult.q13':
    review('¿Alguna vez se sintió mareado o se desmayó antes, durante o después de una inyección?'),
  'health.adult.q14': review('¿Siente nervios por recibir una inyección hoy?'),
  'health.adult.q1.other': review('¿{name} se siente mal hoy?'),
  'health.adult.q2.other':
    review('¿{name} es alérgico a algún medicamento, alimento, látex o componente de una vacuna?'),
  'health.adult.q3.other':
    review('¿{name} alguna vez tuvo una reacción grave después de una vacuna?'),
  'health.adult.q4.other':
    review('¿{name} tiene una enfermedad crónica del corazón, los pulmones, los riñones o del metabolismo (como diabetes), asma, un trastorno de la sangre, no tiene bazo, tiene un implante coclear o una fuga de líquido cefalorraquídeo? ¿{name} toma aspirina todos los días?'),
  'health.adult.q5.other':
    review('¿{name} tiene cáncer, leucemia, VIH/sida u otro problema del sistema inmunitario?'),
  'health.adult.q6.other':
    review('¿Alguno de los padres o hermanos de {name} tiene un problema del sistema inmunitario?'),
  'health.adult.q7.other':
    review('En los últimos 6 meses, ¿{name} tomó medicamentos que debilitan el sistema inmunitario (como esteroides, medicamentos contra el cáncer o algunos para la artritis, la enfermedad de Crohn o la psoriasis), o recibió radioterapia?'),
  'health.adult.q8.other':
    review('¿{name} ha tenido una convulsión, o un problema del cerebro o de otra parte del sistema nervioso?'),
  'health.adult.q9.other':
    review('¿{name} alguna vez tuvo inflamación del corazón (miocarditis o pericarditis), o MIS-A o MIS-C después del COVID-19?'),
  'health.adult.q10.other':
    review('En el último año, ¿{name} recibió inmunoglobulina, sangre o productos de la sangre, o un medicamento antiviral?'),
  'health.adult.q11.other': review('¿{name} está embarazada?'),
  'health.adult.q12.other': review('¿{name} recibió alguna vacuna en las últimas 4 semanas?'),
  'health.adult.q13.other':
    review('¿{name} alguna vez se sintió mareado o se desmayó antes, durante o después de una inyección?'),
  'health.adult.q14.other': review('¿{name} siente nervios por recibir una inyección hoy?'),
  'health.child.q1': review('¿{name} se siente mal hoy?'),
  'health.child.q2':
    review('¿{name} es alérgico a algún medicamento, alimento, látex o componente de una vacuna?'),
  'health.child.q3': review('¿{name} alguna vez tuvo una reacción grave después de una vacuna?'),
  'health.child.q4':
    review('¿{name} tiene una condición crónica del corazón, los pulmones (incluida el asma), los riñones, el hígado, el sistema nervioso, del metabolismo o de la sangre, no tiene bazo, tiene un implante coclear o una fuga de líquido cefalorraquídeo? ¿{name} toma aspirina o un salicilato con regularidad?'),
  'health.child.q5':
    review('En los últimos 12 meses, ¿un médico o enfermero dijo que {name} tenía sibilancias o asma?'),
  'health.child.q6':
    review('¿Alguna vez le dijeron a {name} que tuvo invaginación intestinal (un tipo de obstrucción del intestino)?'),
  'health.child.q7':
    review('¿{name}, un hermano o hermana, o uno de sus padres ha tenido alguna vez una convulsión? ¿{name} ha tenido un problema del cerebro o de otra parte del sistema nervioso?'),
  'health.child.q8':
    review('¿{name} alguna vez tuvo inflamación del corazón (miocarditis o pericarditis), o MIS-C después del COVID-19?'),
  'health.child.q9':
    review('¿{name} tiene un problema del sistema inmunitario, como cáncer, leucemia o VIH/sida?'),
  'health.child.q10':
    review('En los últimos 6 meses, ¿{name} tomó medicamentos que debilitan el sistema inmunitario (como esteroides, medicamentos contra el cáncer o algunos para la artritis, la enfermedad de Crohn o la psoriasis), o recibió radioterapia?'),
  'health.child.q11':
    review('¿Alguno de los padres o hermanos de {name} tiene un problema del sistema inmunitario?'),
  'health.child.q12':
    review('En el último año, ¿{name} recibió inmunoglobulina, sangre o productos de la sangre, o un medicamento antiviral?'),
  'health.child.q13': review('¿{name} está embarazada?'),
  'health.child.q14': review('¿{name} recibió alguna vacuna en las últimas 4 semanas?'),
  'health.child.q15':
    review('¿{name} alguna vez se sintió mareado o se desmayó antes, durante o después de una inyección?'),
  'health.child.q16': review('¿{name} siente nervios por recibir una inyección hoy?'),
  'sign.vis.title': 'Hojas de información sobre vacunas',
  'sign.vis.lead':
    'Cada vacuna viene con una hoja de una página de los CDC. Explica contra qué protege la vacuna, quién debe recibirla y los posibles efectos secundarios. Lea las hojas ahora o pida una copia impresa en la clínica.',
  'sign.vis.edition': 'Edición del {date}',
  'sign.vis.pcv': 'Neumocócica conjugada',
  'sign.vis.ppsv': 'Neumocócica de polisacáridos',
  'sign.vis.english': 'Inglés',
  'sign.box1.self':
    review('Acepto recibir las vacunas que el farmacéutico y yo elijamos, aplicadas por {pharmacy} en {facility}.'),
  'sign.box1.other':
    review('Acepto que {patient} reciba las vacunas que el farmacéutico y yo elijamos, aplicadas por {pharmacy} en {facility}.'),
  'sign.billing.self':
    review('Autorizo a {pharmacy} a facturar a mi seguro o a Medicare, y el farmacéutico me informará antes de cualquier costo.'),
  'sign.billing.other':
    review('Autorizo a {pharmacy} a facturar al seguro o a Medicare de {patient}, y el farmacéutico me informará antes de cualquier costo.'),
  'sign.changeMind': review('Puedo cambiar de opinión en cualquier momento.'),
  'sign.role.parent': 'padre o madre',
  'sign.role.guardian': 'tutor legal',
  'sign.role.representative': 'representante legal',
  'sign.box2': review('Leí y acepto los Términos de uso y el Aviso de privacidad de The One Care.'),
  'sign.terms': 'Términos de uso',
  'sign.privacy': 'Aviso de privacidad (Trust Center)',
  'sign.esign':
    review('Acepto que marcar estas casillas y escribir mi nombre cuenta como mi firma.'),
  'sign.expect':
    'Qué esperar después de la vacuna: es común tener el brazo adolorido, cansancio o un poco de fiebre por uno o dos días. Llame al 911 si tiene dificultad para respirar o hinchazón en la cara o la garganta.',
  'error.signerMismatch':
    'Este no es el nombre registrado de quien firma ({name}). Si firma otra persona, elíjala en "¿Quién firma?".',
  'done.bring.title': 'Qué traer',
  'done.bring.id': 'Identificación con foto',
  'done.bring.cards': 'Tarjetas del seguro y de Medicare',
  'done.bring.top': 'Una blusa o camisa de manga corta o holgada',
  'done.change':
    '¿Necesita cancelar o cambiar? Llame a {pharmacy} al {phone} e indique el número de confirmación {id}.',
  'done.afterShots':
    'Después de las vacunas: qué esperar y cuándo pedir ayuda (hoja de 1 página, en inglés)',
  'done.decided': 'Puede añadirlas en cualquier momento, o preguntarnos en su visita: {vaccines}.',
  'done.family': 'Añadir a otro familiar',
  'done.calendar.for': 'Para: {name}',
  'done.calendar.vaccines': 'Vacunas: {vaccines}',
  'done.calendar.confirmation': 'Número de confirmación: {id}',
  'done.calendar.phone': 'Teléfono de la farmacia: {phone}',
  'done.calendar.bring':
    'Qué traer: identificación con foto, tarjetas del seguro y de Medicare, una prenda de manga corta o holgada.',
  'done.calendar.alarm': 'Clínica de vacunación mañana',

  'race.label': 'Raza',
  'ethnicity.label': 'Etnia',

  'suggest.didYouMean': '¿Quiso decir {value}?',
  'suggest.replace': 'Reemplazar',
  'suggest.replaceWith': 'Reemplazar por {value}',
  'vaccines.notSureNote':
    'El farmacéutico revisará el historial de {name} y verá en la visita qué vacunas necesita {name}. Para elegir vacunas usted, desmarque esta opción.',
  'vaccines.notSureNote.self':
    'El farmacéutico revisará su historial y verá con usted en la visita qué vacunas necesita. Para elegir vacunas usted, desmarque esta opción.',
  'extras.health.newOne': 'Hay 1 pregunta nueva sin responder, porque cambiaron las vacunas.',
  'extras.health.newSome':
    'Hay {count} preguntas nuevas sin responder, porque cambiaron las vacunas.',
  'extras.health.answerNew': 'Responder las preguntas nuevas',
  'insurance.readTitle': 'Datos de la tarjeta',
  'insurance.readCheck':
    'Los completamos con las fotos. Compare cada dato con la tarjeta y corrija lo que no esté bien.',
  'insurance.notRead':
    'No pudimos leer los datos de la tarjeta en esta foto. No pasa nada: la farmacia los leerá en las fotos. También puede escribirlos.',
  'insurance.sampleTry': 'Demostración: probar con una tarjeta de muestra',
  'sign.whoHint': 'Solo {name}, o su tutor legal o representante, puede firmar por un adulto.',
  'sign.who.me': 'Yo',
  'sign.who.patient.self': 'Soy {patient}',
  'sign.who.patientSub.self': 'Firmo por mí',
  'sign.who.patient': '{patient} va a firmar',
  'sign.who.patientSub': '{name} lo lee y lo firma',
  'sign.who.guardian.self': 'Soy el tutor legal o representante de {name}',
  'sign.who.guardian': '{helper}, como tutor legal o representante de {name}',
  'sign.who.guardianSub': 'Firma por {name}',
  'sign.handOver': 'Entregue el dispositivo a {name}. Solo {name} puede firmar por sí mismo.',
  'sign.notGuardian':
    'Solo un tutor legal o representante puede firmar por {name}. En Sus datos usted es {relationship} de {name}.',
  'sign.changeRelationship': 'Cambiar su relación',
  'sign.yourDetailsLead': 'Como firma por {name}, agregue sus datos.',
  'sign.minorSigner': '{helper} firma como {role} de {name}.',
  'sign.minorSignerNoName': 'Firma el padre, la madre o el tutor legal de {name}.',
  'sign.minorWho':
    'Para un paciente menor de 18 años, solo puede firmar el padre, la madre o el tutor legal. Esto viene de Sus datos.',
  'sign.changeDetails': 'Cambiar sus datos',
  'sign.signerName.patient': '{name}: escriba su nombre completo para firmar',
  'sign.method': 'Cómo firmar',
  'sign.method.typed': 'Escribir',
  'sign.method.drawn': 'Dibujar',
  'sign.need.title': 'Para inscribirse, por favor:',
  'sign.need.sections': 'Termine estas secciones: {sections}.',
  'sign.need.who': 'Elija quién firma.',
  'sign.need.guardian':
    'Pida a {name} que firme, o cambie su relación a tutor legal o representante.',
  'sign.need.yourDetails': 'Complete sus datos arriba.',
  'sign.need.name': 'Escriba el nombre exactamente como {name}.',
  'sign.need.drawing': 'Dibuje su firma en el recuadro.',
  'sign.need.boxes': 'Marque las dos casillas.',
  'sign.esign.drawn':
    review('Acepto que marcar estas casillas, escribir mi nombre y dibujar mi firma cuenta como mi firma.'),
  'sign.identity.self':
    review('Confirmo que soy {patient}, la persona nombrada en este formulario, y que la información que di es verdadera y completa según mi leal saber.'),
  'sign.identity.other':
    review('Confirmo que soy {helper}, que soy {role} de {patient} y que tengo la autoridad legal para dar el consentimiento por {patient}. La información que di es verdadera y completa según mi leal saber.'),

  'sign.yourNameBlank': '(su nombre)',

  'sign.visShown':
    review('Recibí la hoja informativa de cada vacuna indicada arriba, con su fecha de edición, y puedo hacer preguntas antes.'),
  'sign.visLater':
    review('Recibiré la hoja informativa de cada vacuna en la clínica y puedo hacer preguntas antes.'),

  'patient.preferredHint': '¿Cómo debemos llamarle? Por ejemplo, "Pepe" para José.',
  'patient.preferredHint.self': '¿Cómo debemos llamarle? Por ejemplo, "Pepe" para José.',
  'dob.hint': 'Por ejemplo: marzo, 5, 1950',

  'summary.extras.healthNewOne': 'Preguntas de salud: 1 pregunta nueva por responder',
  'summary.extras.healthNewSome': 'Preguntas de salud: {count} preguntas nuevas por responder',

  'done.calendar.bringNoCards':
    'Qué traer: identificación con foto, una prenda de manga corta o holgada.',
};
