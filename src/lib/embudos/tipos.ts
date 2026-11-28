// Embudos de empresa: preguntas cortas, un resultado orientativo y el paso siguiente.
// Sin dependencias: este módulo va al navegador. Las respuestas solo viajan en la consulta que la persona decide enviar;
// a la analítica únicamente llega el id del embudo y el id del resultado (nunca respuestas ni datos de contacto).

export type Idioma = 'es' | 'en' | 'fr';

export type Opcion = { id: string; label: string };
export type Pregunta = { id: string; texto: string; ayuda?: string; opciones: Opcion[] };
export type Resultado = { titulo: string; texto: string; siguiente: string };

export type Regla = { cuando: Record<string, string[]>; resultado: string };

export type Embudo = {
  /** Id corto y seguro para la analítica: [a-z0-9-] */
  id: string;
  lang: Idioma;
  /** Área de la consulta en /api/consulta (decide la bandeja que la recibe) */
  area: 'mercantil' | 'laboral' | 'transporte' | 'hacienda';
  /** Campos fijos que exige el área (p. ej. representa: 'empresa' en laboral, organismo en hacienda) */
  fijos?: Record<string, string>;
  titulo: string;
  intro: string;
  preguntas: Pregunta[];
  /** Reglas en orden: gana la primera cuyas condiciones se cumplen todas. Declarativas para poder pasarlas del servidor al navegador. */
  reglas: Regla[];
  /** Con tantas respuestas vacías o «no-se» (o más), el resultado es revisión manual */
  abiertasManual: number;
  resultados: Record<string, Resultado>;
  /** Texto que se precarga en WhatsApp (sin datos personales: la persona lo completa) */
  whatsapp: string;
};

export type TextosUi = {
  paso: string;
  noSe: string;
  ver: string;
  orientativo: string;
  revisar: string;
  presupuesto: string;
  whatsapp: string;
  cambiar: string;
  contactoTitulo: string;
  nombre: string;
  telefono: string;
  email: string;
  opcional: string;
  necesario: string;
  preferencia: string;
  preferencias: Record<'llamada' | 'correo' | 'whatsapp', string>;
  comentario: string;
  privacidad: [string, string, string];
  aviso: string;
  enviar: string;
  enviando: string;
  reintentar: string;
  errNombre: string;
  errContacto: string;
  errEmail: string;
  errTelefono: string;
  errPrivacidad: string;
  errEnvio: string;
  okTitulo: string;
  okTexto: string;
  okPlazo: string;
  faltan: string;
};

export const UI: Record<Idioma, TextosUi> = {
  es: {
    paso: 'Pregunta',
    noSe: 'No lo sé',
    ver: 'Ver el resultado',
    orientativo: 'Resultado orientativo, sujeto a estudio del caso. No es una conclusión jurídica ni un presupuesto.',
    revisar: 'Revisar mi caso',
    presupuesto: 'Pedir presupuesto',
    whatsapp: 'Escribir por WhatsApp',
    cambiar: 'Cambiar respuestas',
    contactoTitulo: 'Tus datos de contacto',
    nombre: 'Nombre y empresa',
    telefono: 'Teléfono',
    email: 'Correo electrónico',
    opcional: '(opcional)',
    necesario: '(necesario)',
    preferencia: '¿Cómo prefieres que te contactemos?',
    preferencias: { llamada: 'Llamada', correo: 'Correo', whatsapp: 'WhatsApp' },
    comentario: '¿Algo más que debamos saber? (opcional)',
    privacidad: ['He leído y acepto la ', 'política de privacidad', '.'],
    aviso: 'No adjuntes contratos, nóminas ni datos de trabajadores. Si el encargo sigue adelante, te pediremos la documentación por un canal seguro.',
    enviar: 'Enviar',
    enviando: 'Enviando…',
    reintentar: 'Reintentar el envío',
    errNombre: 'Escribe tu nombre.',
    errContacto: 'Indica cómo contactarte.',
    errEmail: 'Para responderte por correo necesitamos una dirección válida.',
    errTelefono: 'Para llamarte o escribirte necesitamos un teléfono válido (9 a 15 cifras).',
    errPrivacidad: 'Acepta la política de privacidad para que podamos responderte.',
    errEnvio: 'No hemos podido recibir tu consulta. Comprueba la conexión y vuelve a intentarlo; tus respuestas siguen aquí.',
    okTitulo: 'Hemos recibido tu consulta',
    okTexto: 'El despacho revisará tus respuestas y te contestará por el medio que has elegido. Si hace falta algún documento, te diremos cuál y por dónde enviarlo.',
    okPlazo: 'Si tienes un plazo que vence en los próximos días, llama al',
    faltan: 'Responde al menos a la mitad de las preguntas (vale «No lo sé»).',
  },
  en: {
    paso: 'Question',
    noSe: "I don't know",
    ver: 'See the result',
    orientativo: 'Indicative result, subject to review of your case. It is neither a legal opinion nor a quote.',
    revisar: 'Review my case',
    presupuesto: 'Request a quote',
    whatsapp: 'Message us on WhatsApp',
    cambiar: 'Change answers',
    contactoTitulo: 'Your contact details',
    nombre: 'Name and company',
    telefono: 'Phone',
    email: 'Email',
    opcional: '(optional)',
    necesario: '(required)',
    preferencia: 'How would you like us to contact you?',
    preferencias: { llamada: 'Phone call', correo: 'Email', whatsapp: 'WhatsApp' },
    comentario: 'Anything else we should know? (optional)',
    privacidad: ['I have read and accept the ', 'privacy policy', ' (in Spanish).'],
    aviso: 'Please do not attach contracts or personal data. If the engagement goes ahead, we will ask for documents through a secure channel.',
    enviar: 'Send',
    enviando: 'Sending…',
    reintentar: 'Try again',
    errNombre: 'Please enter your name.',
    errContacto: 'Tell us how to contact you.',
    errEmail: 'We need a valid email address to reply by email.',
    errTelefono: 'We need a valid phone number (9 to 15 digits) to call or message you.',
    errPrivacidad: 'Please accept the privacy policy so we can reply.',
    errEnvio: 'We could not receive your enquiry. Check your connection and try again; your answers are still here.',
    okTitulo: 'We have received your enquiry',
    okTexto: 'The firm will review your answers and reply through the channel you chose. If any document is needed, we will tell you which one and how to send it.',
    okPlazo: 'If you have a deadline in the next few days, call',
    faltan: 'Please answer at least half of the questions ("I don\'t know" counts).',
  },
  fr: {
    paso: 'Question',
    noSe: 'Je ne sais pas',
    ver: 'Voir le résultat',
    orientativo: "Résultat indicatif, sous réserve de l'étude du dossier. Ce n'est ni un avis juridique ni un devis.",
    revisar: 'Faire examiner mon cas',
    presupuesto: 'Demander un devis',
    whatsapp: 'Écrire sur WhatsApp',
    cambiar: 'Modifier mes réponses',
    contactoTitulo: 'Vos coordonnées',
    nombre: 'Nom et entreprise',
    telefono: 'Téléphone',
    email: 'E-mail',
    opcional: '(facultatif)',
    necesario: '(obligatoire)',
    preferencia: 'Comment préférez-vous être contacté ?',
    preferencias: { llamada: 'Appel', correo: 'E-mail', whatsapp: 'WhatsApp' },
    comentario: 'Autre chose à nous signaler ? (facultatif)',
    privacidad: ["J'ai lu et j'accepte la ", 'politique de confidentialité', ' (en espagnol).'],
    aviso: "Ne joignez ni contrats ni données personnelles. Si la mission se confirme, nous vous demanderons les documents par un canal sécurisé.",
    enviar: 'Envoyer',
    enviando: 'Envoi…',
    reintentar: 'Réessayer',
    errNombre: 'Indiquez votre nom.',
    errContacto: 'Indiquez comment vous contacter.',
    errEmail: 'Une adresse e-mail valide est nécessaire pour vous répondre par e-mail.',
    errTelefono: 'Un numéro valide (9 à 15 chiffres) est nécessaire pour vous appeler ou vous écrire.',
    errPrivacidad: 'Acceptez la politique de confidentialité pour que nous puissions vous répondre.',
    errEnvio: "Nous n'avons pas pu recevoir votre demande. Vérifiez votre connexion et réessayez ; vos réponses sont conservées.",
    okTitulo: 'Nous avons bien reçu votre demande',
    okTexto: "Le cabinet examinera vos réponses et vous répondra par le canal choisi. Si un document est nécessaire, nous vous dirons lequel et comment l'envoyer.",
    okPlazo: 'Si vous avez un délai dans les prochains jours, appelez le',
    faltan: 'Répondez au moins à la moitié des questions (« Je ne sais pas » compte).',
  },
};

/** Resultado de unas respuestas: revisión manual si faltan datos; si no, la primera regla que se cumple; si ninguna, manual. */
export function decidir(e: Pick<Embudo, 'preguntas' | 'reglas' | 'abiertasManual'>, r: Record<string, string>): string {
  const abiertas = e.preguntas.filter((p) => !r[p.id] || r[p.id] === 'no-se').length;
  if (abiertas >= e.abiertasManual) return 'manual';
  const regla = e.reglas.find((g) => Object.entries(g.cuando).every(([k, vs]) => vs.includes(r[k] ?? '')));
  return regla?.resultado ?? 'manual';
}
