// «Defensa al Propietario»: plan anual de servicios jurídicos para propietarios particulares que alquilan su vivienda.
// Fuente única de la oferta: precios, alcance, condiciones y estado de las aprobaciones. La página comercial, la
// contratación, los correos y las pruebas leen de aquí. Sin alias de importación (lo cargan también Node y las pruebas).
//
// Reglas de redacción (decisión del propietario, 12/12/2026): es un plan de servicios jurídicos, no un seguro. Nada de
// «seguro», «póliza», «prima» ni «cobertura», y ninguna promesa de cobro, desalojo o resultado. La cuota no indemniza
// ni adelanta rentas: Praetoria reclama las rentas al inquilino.

export const DEFENSA = {
  /** Id del servicio en el catálogo (src/lib/servicios.ts) y en /contacto/?servicio=. No cambiar. */
  servicio: 'civil-defensa-propietario',
  /** Tipo de asunto del portal (migración 0019) */
  producto: 'defensa-propietario',
  nombre: 'Defensa al Propietario',
  rutas: {
    pagina: '/defensa-al-propietario/',
    contratar: '/defensa-al-propietario/contratar/',
    confirmacion: '/defensa-al-propietario/contratar/confirmacion/',
    condiciones: '/defensa-al-propietario/condiciones/',
    inmobiliarias: '/defensa-al-propietario/inmobiliarias/',
  },
  /** Precio final, IVA incluido, en céntimos */
  precioMensualCent: 990,
  meses: 12,
  /**
   * Precio fijo de abonado para el estudio final, la redacción y la presentación de una demanda estándar de desahucio
   * por impago (y reclamación de rentas, cuando corresponda). PENDIENTE DE APROBACIÓN: null hasta que el despacho lo fije.
   * Nunca se inventa un importe.
   */
  tarifaDemandaCent: null as number | null,
  /** Versión de las condiciones que acepta el cliente. Cambia cada vez que cambie el texto de CONDICIONES. */
  condicionesVersion: '2026-12-borrador-1',
  /**
   * Aprobaciones del despacho. Hasta que estén todas, el cobro real no se puede activar (ver modoCobro en
   * src/lib/pagos/cobro.ts) y la previsualización muestra qué falta.
   */
  aprobaciones: {
    alcance: false,
    tarifaDemanda: false,
    renovacionBaja: false,
    cobro: false,
  },
} as const;

export type Aprobacion = keyof typeof DEFENSA.aprobaciones;
export const ETIQUETAS_APROBACION: Record<Aprobacion, string> = {
  alcance: 'Alcance contractual del plan (texto de las condiciones)',
  tarifaDemanda: 'Precio fijo de abonado de la demanda',
  renovacionBaja: 'Reglas de renovación y de baja',
  cobro: 'Configuración del cobro (cuenta de Stripe en modo real)',
};

export const pendientes = (): Aprobacion[] =>
  (Object.keys(DEFENSA.aprobaciones) as Aprobacion[]).filter((k) => !DEFENSA.aprobaciones[k] || (k === 'tarifaDemanda' && DEFENSA.tarifaDemandaCent === null));

export const precioAnualCent = () => DEFENSA.precioMensualCent * DEFENSA.meses;

/** 990 → «9,90 €» */
export const euros = (cent: number) =>
  `${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cent / 100)} €`;

export const PRECIO = {
  mensual: euros(DEFENSA.precioMensualCent),
  anual: euros(DEFENSA.precioMensualCent * DEFENSA.meses),
  /** Frase que acompaña a cada llamada a contratar: los dos importes juntos */
  linea: `${euros(DEFENSA.precioMensualCent)} al mes por vivienda, IVA incluido · ${euros(DEFENSA.precioMensualCent * DEFENSA.meses)} el primer año (12 cuotas mensuales)`,
};

/** Qué incluye la cuota, por cada año de plan */
export const INCLUYE = [
  {
    titulo: 'Tu contrato de alquiler, preparado o revisado por un abogado',
    texto:
      'Una redacción o una revisión del contrato de arrendamiento de la vivienda por año, hecha por un abogado del despacho, con una ronda de ajustes sobre la versión que te entreguemos.',
  },
  {
    titulo: 'Una reclamación extrajudicial si el inquilino deja de pagar',
    texto:
      'Una por año, para impagos que empiecen después de tu alta. Analizamos la deuda, preparamos el requerimiento de pago y, cuando el caso lo pide, preparamos, gestionamos y dejamos acreditado el intento de negociación previa que exige la ley antes de demandar.',
  },
] as const;

/** Lo que va aparte. Siempre se comunica antes y se acepta antes. */
export const APARTE = [
  'El envío fehaciente del requerimiento (burofax u otro medio con constancia de entrega y contenido) y cualquier coste de terceros: te decimos el importe antes y solo se hace si lo aceptas.',
  'La demanda, si hace falta ir al juzgado: precio fijo de abonado para el estudio final, la redacción y la presentación de una demanda estándar de desahucio por impago y, cuando corresponda, de reclamación de rentas.',
  'Lo que viene después de presentar la demanda (procurador, oposición del inquilino, vista, lanzamiento, ejecución de la deuda y recursos): presupuesto por escrito antes de cada fase.',
  'Los impagos que ya existían antes del alta: se estudian como un encargo aparte.',
] as const;

/** Lo que el plan NO es. Se muestra cerca del precio y en las condiciones. */
export const NO_ES =
  'Es un plan anual de servicios jurídicos. La cuota no te paga ni te adelanta las rentas que deba el inquilino: Praetoria reclama esas rentas al inquilino en tu nombre, y el resultado depende de cada caso.';

/** Los tres pasos del recorrido */
export const PASOS = [
  {
    titulo: 'Preparamos o revisamos tu contrato',
    texto: 'Antes de entregar las llaves o con el contrato ya firmado. Un abogado lo redacta o lo revisa, y lo ajustamos una vez con tus comentarios.',
  },
  {
    titulo: 'Si el inquilino deja de pagar, intervenimos',
    texto:
      'Para impagos posteriores al alta: revisamos la deuda, preparamos el requerimiento y, si procede, el intento de negociación previa, y lo dejamos documentado por si hay que ir al juzgado.',
  },
  {
    titulo: 'Si hay que ir al juzgado, tarifa de abonado',
    texto:
      'Si la reclamación no basta, el estudio final, la redacción y la presentación de la demanda de desahucio tienen un precio fijo para abonados. Lo que venga después se presupuesta antes.',
  },
] as const;

/** Explicación en lenguaje claro de la negociación previa (sin la sigla, que se reserva para una pregunta frecuente) */
export const NEGOCIACION_PREVIA = {
  titulo: 'La negociación previa, explicada',
  texto: [
    'Desde abril de 2025, antes de demandar en la mayoría de los asuntos civiles hay que demostrar que se intentó llegar a un acuerdo con la otra parte. En un impago de alquiler eso significa ofrecer al inquilino, de forma documentada, una salida negociada: pagar la deuda, un calendario de pagos o la entrega de la vivienda.',
    'Un requerimiento de pago y un intento de negociación no son lo mismo. El primero reclama lo que se debe; el segundo propone hablarlo y deja constancia de cómo y cuándo se propuso. No vale cualquier mensaje: el juzgado mira el medio, la fecha de entrega, el contenido y los plazos.',
  ],
  incluye: [
    'Elegimos el medio adecuado para tu caso y preparamos la propuesta de negociación.',
    'La enviamos por un medio que deje constancia de la entrega y del contenido.',
    'Atendemos la respuesta del inquilino y negociamos en tu nombre dentro de lo que nos autorices.',
    'Guardamos la documentación que acredita el intento, que se presenta con la demanda si no hay acuerdo.',
  ],
} as const;

export const FAQS_DEFENSA = (articuloMasc: string | null) => [
  {
    q: '¿Puedo contratar si ya tengo un contrato de alquiler firmado?',
    a: 'Sí. En ese caso revisamos el contrato que ya tienes: te decimos qué cláusulas te protegen, cuáles conviene corregir en un anexo o en la próxima renovación y qué documentación te falta. La reclamación incluida es para los impagos que empiecen después de tu alta.',
  },
  {
    q: '¿Y si mi inquilino ya me debe dinero?',
    a: 'Las deudas anteriores al alta no entran en el plan. Un impago que ya existe se estudia como un encargo aparte, con su propio presupuesto. Cuéntanos tu caso en «Mi inquilino ya me debe rentas» y te decimos qué se puede hacer.',
  },
  {
    q: '¿Qué hace Praetoria en la negociación previa y qué es un MASC?',
    a: `MASC son las siglas de «medio adecuado de solución de controversias». Desde la Ley Orgánica 1/2025, para demandar en la mayoría de los asuntos civiles hay que acreditar que antes se intentó negociar: una propuesta enviada con constancia de entrega y contenido, una mediación o una conciliación, por ejemplo. Nosotros elegimos el medio adecuado, preparamos la propuesta, la gestionamos y guardamos la documentación que lo acredita.${articuloMasc ? ` Lo explicamos con más detalle en la guía «${articuloMasc}».` : ''}`,
  },
  {
    q: '¿Se cobra aparte el burofax?',
    a: 'Sí. El coste del envío fehaciente (burofax u otro medio con constancia de entrega y contenido) y cualquier coste de terceros van aparte. Te decimos el importe antes de enviarlo y solo lo enviamos si lo aceptas.',
  },
  {
    q: '¿Cuánto cuesta presentar la demanda y qué incluye ese precio?',
    a: 'Si hace falta ir al juzgado, como abonado tienes un precio fijo para el estudio final, la redacción y la presentación de una demanda estándar de desahucio por impago y, cuando corresponda, de reclamación de rentas. Ese precio no incluye lo que puede venir después: el procurador, la oposición del inquilino, la vista, el lanzamiento, la ejecución de la deuda ni los recursos. Cada una de esas fases se presupuesta por escrito antes de empezarla.',
  },
  {
    q: '¿La cuota se cobra mensualmente? ¿Cuál es el compromiso anual?',
    a: `Sí. Pagas ${euros(DEFENSA.precioMensualCent)} al mes, IVA incluido, durante los ${DEFENSA.meses} meses del plan: ${euros(DEFENSA.precioMensualCent * DEFENSA.meses)} el primer año. El compromiso es anual, y las actuaciones incluidas se cuentan por año de plan.`,
  },
] as const;

/**
 * Renovación y baja. PROPUESTA PENDIENTE DE APROBACIÓN (aprobaciones.renovacionBaja). Mientras no se apruebe, la web
 * publicada solo dice lo que ya es seguro (desistimiento legal) y la previsualización enseña la propuesta marcada.
 */
export const RENOVACION_BAJA = {
  propuesta: [
    'El plan dura 12 meses desde el alta y la cuota se cobra cada mes.',
    'Antes de que termine el año te avisamos por correo, con al menos 30 días de antelación, de la renovación y del precio que se aplicará.',
    'Si no quieres renovar, basta con decírnoslo por correo antes de esa fecha: el plan termina al acabar el año y no se cobra ninguna cuota más.',
    'Pendiente de decidir: qué ocurre si quieres darte de baja antes de terminar los 12 meses.',
  ],
  /** Lo que se puede publicar ya, sin reglas pendientes */
  publicable:
    'Las reglas de renovación y de baja al terminar el año figuran en las condiciones que aceptas antes de pagar, y te las enviamos por correo con la confirmación del alta.',
};

/** Desistimiento: derecho legal del consumidor en la contratación a distancia (arts. 102 a 108 del TRLGDCU). */
export const DESISTIMIENTO = [
  'Puedes desistir del contrato en un plazo de 14 días naturales desde la contratación, sin dar explicaciones y sin penalización.',
  'Para hacerlo, escríbenos a info@praetoriaabogados.es diciendo que desistes del plan Defensa al Propietario e indicando tu nombre y la fecha de contratación. Puedes usar el modelo de formulario de desistimiento de las condiciones, aunque no es obligatorio.',
  'Te devolvemos lo pagado en un plazo máximo de 14 días naturales desde que nos comuniques el desistimiento, por el mismo medio de pago.',
  'Si nos pediste que empezáramos a trabajar durante esos 14 días y después desistes, solo pagarás la parte proporcional del servicio prestado hasta que nos lo comuniques. Pedir el inicio inmediato no te hace perder, por sí solo, el derecho a desistir.',
] as const;

export const FUENTES_DEFENSA = [
  { label: 'Ley Orgánica 1/2025, de medidas en materia de eficiencia del Servicio Público de Justicia (arts. 2, 5, 7 y 10)', href: 'https://www.boe.es/eli/es/lo/2025/01/02/1/con' },
  { label: 'Ley de Enjuiciamiento Civil (arts. 22.4, 250.1.1.º, 437, 439 y 440)', href: 'https://www.boe.es/eli/es/l/2000/01/07/1/con' },
  { label: 'Ley de Arrendamientos Urbanos', href: 'https://www.boe.es/eli/es/l/1994/11/24/29/con' },
  { label: 'Texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios (arts. 97, 98 y 102 a 108)', href: 'https://www.boe.es/eli/es/rdlg/2007/11/16/1/con' },
] as const;

/** Guías del blog que acompañan al plan (src/content/blog). Se enlazan solo si están publicadas (o en la previsualización). */
export const ARTICULOS_DEFENSA = {
  antesDeFirmar: 'que-revisar-antes-de-firmar-contrato-alquiler-vivienda',
  primerImpago: 'inquilino-no-paga-alquiler-que-hacer-primer-impago',
  masc: 'masc-desahucio-impago-negociacion-previa',
  inmobiliarias: 'revisar-contratos-alquiler-inmobiliaria-administrador-fincas',
} as const;

/** Encargo puntual para quien ya tiene rentas impagadas: el contacto jurídico existente, con el asunto preelegido */
export const ENLACE_DEUDA_PREVIA = '/contacto/?servicio=civil-desahucio-impago';
export const TEXTO_DEUDA_PREVIA = 'Mi inquilino ya me debe rentas';
