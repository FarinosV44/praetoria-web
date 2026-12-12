// Contenido de las páginas de área. Textos tomados de la web anterior, ordenados y sin repeticiones.
import { mensajes, type CategoryKey } from './site';
import type { ServicioArea } from './servicios';
import type { LineIcon } from '@/components/Icon';


export type AreaContent = {
  slug: string;
  group: 'empresas' | 'particulares';
  title: string; // <title>
  description: string; // meta description
  h1: string;
  lede: string;
  intro: string[];
  audience?: { title: string; items: string[] };
  /** Clave del área en el modelo de servicios (src/lib/servicios.ts) y en el formulario de contacto */
  id: ServicioArea;
  servicesTitle: string;
  closing: string;
  /** Id de la imagen editorial (src/content/imagenes.json); si está pendiente, la cabecera es tipográfica */
  imagen: string;
  category?: CategoryKey;
  whatsappText: string;
  /** Recorridos por tipo de problema, al principio de la página (#6): cada uno lleva a su servicio o guía */
  /** Laboral: el contacto contextual es el del área laboral (llamadas y WhatsApp, #28) */
  contactoLaboral?: boolean;
  /** Nota de alcance: a quién se representa y conflictos (Laboral), qué no hacemos (Arte) */
  nota?: string;
  /** Texto por defecto del botón de cada servicio del área */
  ctaServicios?: string;
  recorridos?: { titulo: string; texto: string; icono?: LineIcon; enlaces: { label: string; href: string }[] }[];
  /** Sección con ancla propia, enlazable desde otras webs (p. ej. #alta-autonomos-y-sociedades). El botón lleva al formulario de contacto. */
  seccion?: { id: string; titulo: string; texto: string; boton: string; href: string; redPae?: boolean };
  /** Asuntos que pueden ser urgentes: la cabecera ofrece «Que me llame un abogado» y la llamada al despacho (#33) */
  urgente?: boolean;
  /** Estado de revisión jurídica del texto del área (#32) */
  revision?: 'pendiente' | 'revisado';
  /** Preguntas frecuentes del área (marcado FAQPage) */
  faqs?: { q: string; a: string }[];
  /** false: noindex y fuera del sitemap hasta la revisión jurídica (#32). Por defecto, indexable. */
  indexable?: boolean;
};

export const areaContent: AreaContent[] = [
  {
    slug: 'logistica-y-transporte-internacional',
    faqs: [
      { q: "¿Qué hace un abogado de transporte?", a: "Defiende a transportistas, agencias, operadores logísticos y cargadores en los conflictos propios del sector: portes impagados, daños o pérdida de la mercancía, retrasos, reclamaciones a la aseguradora, contratos y órdenes de carga, subcontratación, sanciones de inspección y el DeCA. Revisa la documentación del viaje y elige la vía que corresponde, que no es la misma en un transporte nacional (Ley 15/2009) que en uno internacional (Convenio CMR)." },
      { q: "Mi cliente no me paga los portes. ¿Puedo reclamar al cargador?", a: "Sí, en muchos casos. El transportista que ha hecho el viaje y no cobra de quien le contrató tiene acción directa contra el cargador principal y los intermediarios anteriores de la cadena (disposición adicional sexta de la Ley 15/2009). Antes de reclamar conviene reunir la orden de carga, el albarán o CMR firmado y las facturas." },
      { q: "¿Qué plazo tengo para reclamar en transporte?", a: "En el transporte nacional, las acciones prescriben al año, o a los dos años si hay dolo o una infracción equivalente (artículo 79 de la Ley 15/2009). En el internacional por carretera, el Convenio CMR fija también un año, que pasa a tres en caso de dolo (artículo 32). El plazo corre rápido, así que no conviene esperar a negociar indefinidamente." },
      { q: "La mercancía llegó dañada. ¿Qué tengo que hacer al recibirla?", a: "Anotar las reservas en el documento de entrega en ese momento si el daño se ve. Si no se ve a simple vista, hay que comunicarlo por escrito al transportista en los siete días hábiles siguientes a la entrega (en el CMR, siete días sin contar domingos ni festivos). Sin esas reservas se presume que la mercancía llegó bien y la reclamación se complica mucho." },
      { q: "¿Quién responde si el camión circula sin DeCA o con datos erróneos?", a: "Depende de quién debía emitirlo y de qué falla. La obligación de documentar el envío recae en el cargador contractual, pero la inspección también puede sancionar al transportista y, en su caso, a la agencia que intermedia. Las infracciones por no llevar el documento o llevarlo mal se califican como graves. Revisamos el expediente y la cadena de contratación antes de recurrir." },
    ],
    id: 'transporte',
    group: 'empresas',
    title: 'Abogados de transporte y logística en Valencia',
    description:
      'Abogados de transporte nacional e internacional en Valencia: impagos, daños en la mercancía, Convenio CMR, aseguradoras, DeCA y litigios en España y en el extranjero.',
    h1: 'Abogado de transporte y logística en Valencia',
    lede: 'Impagos, daños, reservas en el CMR, aseguradoras, subcontratación y órdenes de carga: respuesta jurídica práctica, basada en cómo funciona de verdad el sector.',
    intro: [
      'Los problemas del transporte no esperan. Conocemos ese entorno de cerca: cómo funciona un operador, una agencia, una ruta de exportación, una reclamación ante un cargador o un siniestro ante el seguro. Por eso intervenimos en los puntos críticos: contratos, reclamaciones, conflictos entre partes y prevención de riesgos.',
      'El área une el ejercicio de la abogacía con experiencia empresarial directa en el transporte y la logística internacional. Conocemos el sector, su lenguaje y sus ritmos, y ofrecemos soluciones rápidas y concretas, orientadas a reducir riesgos y proteger la rentabilidad del negocio.',
    ],
    audience: {
      title: 'A quién ayudamos',
      items: [
        'Agencias de transporte y transitarios',
        'Transportistas con flota propia',
        'Operadores logísticos',
        'Empresas que subcontratan servicios',
        'Exportadores e importadores',
        'Gerencia y departamentos de tráfico o administración',
      ],
    },
    servicesTitle: 'Servicios de abogado de transporte y logística en Valencia',
    closing:
      'Una orden de carga bien redactada no elimina todas las responsabilidades, pero permite acreditar cómo se contrató el servicio, exigir el cumplimiento al proveedor y reclamar los perjuicios de una declaración falsa o de una subcontratación irregular.',
    imagen: 'transporte',
    category: 'transporte',
    whatsappText: mensajes.transporte,
    recorridos: [
      {
        titulo: 'No me pagan un porte',
        icono: 'euro',
        texto: 'Facturas de transporte pendientes, también cuando quien te contrató es una agencia o un intermediario.',
        enlaces: [
          { label: 'Cómo lo reclamamos', href: '/reclamacion-portes-impagados/' },
          { label: 'Qué es la acción directa', href: '/accion-directa-en-el-transporte-como-reclamar-al-cargador-cuando-no-te-paga-tu-cliente/' },
        ],
      },
      {
        titulo: 'La mercancía llegó dañada, se perdió o llegó tarde',
        icono: 'camion',
        texto: 'Reservas, responsabilidad de cada parte, límites de indemnización y reclamaciones frente a la aseguradora.',
        enlaces: [
          { label: 'Qué revisamos', href: '#transporte-mercancias' },
          { label: 'Consultar mi caso', href: '/contacto/?servicio=transporte-mercancias' },
        ],
      },
      {
        titulo: 'Dudas con el DeCA, la documentación o los contratos',
        icono: 'documento',
        texto: 'Órdenes de carga, subcontratación, quién debe emitir el DeCA y cómo repartir las obligaciones.',
        enlaces: [
          { label: 'Ver el servicio', href: '#transporte-deca-subcontratacion' },
          { label: 'Guías sobre el DeCA', href: '#deca' },
        ],
      },
      {
        titulo: 'Un problema en un transporte internacional',
        icono: 'camion',
        texto: 'Convenio CMR, límites de indemnización, ante qué tribunal reclamar y procedimientos coordinados en varios países.',
        enlaces: [
          { label: 'Qué revisamos', href: '#transporte-cmr-internacional' },
          { label: 'Consultar mi caso', href: '/contacto/?servicio=transporte-cmr-internacional' },
        ],
      },
    ],
  },
  {
    slug: 'derecho-mercantil',
    faqs: [
      { q: "¿Qué hago si mi socio bloquea la empresa?", a: "Primero, revisar los estatutos y si existe pacto de socios. Después se valoran las salidas: negociar la compra o venta de participaciones, una mediación, el derecho de separación en los casos que prevé la ley o, si la paralización de los órganos sociales impide funcionar, la disolución de la sociedad." },
      { q: "¿Responde el administrador de las deudas de la sociedad?", a: "Puede responder. Si las pérdidas dejan el patrimonio neto por debajo de la mitad del capital social, el administrador debe convocar la junta en dos meses para disolver o remediar la situación; si no lo hace, puede responder personalmente de las deudas posteriores. Y si la empresa es insolvente, debe solicitar el concurso en los dos meses siguientes." },
      { q: "¿Cómo reclamo una factura impagada a otra empresa?", a: "Con un requerimiento fehaciente y, si no paga, con un procedimiento monitorio o el juicio que corresponda según la cuantía. Entre empresas se pueden reclamar además los intereses de demora y los costes de cobro que prevé la Ley 3/2004 de morosidad." },
      { q: "¿Conviene firmar un pacto de socios?", a: "Sí, sobre todo en sociedades con pocos socios o al 50 %. Permite pactar cómo se toman las decisiones, qué pasa si un socio quiere salir, cómo se valoran sus participaciones y cómo se resuelve un bloqueo, antes de que haya conflicto." },
    ],
    id: 'mercantil',
    group: 'empresas',
    title: 'Abogado mercantil en Valencia: sociedades y contratos',
    description:
      'Asesoría en derecho mercantil: contratos, sociedades, reclamaciones comerciales y conflictos entre empresas. Soluciones jurídicas claras para negocios y autónomos en Valencia.',
    h1: 'Abogado mercantil en Valencia',
    lede: 'Las decisiones legales no pueden tomarse al margen de la estrategia del negocio. Resolvemos los problemas jurídicos dentro de su contexto empresarial.',
    intro: [
      'Sabemos lo que implica dirigir una empresa. Por eso no solo resolvemos problemas jurídicos: los entendemos dentro del contexto empresarial y proponemos soluciones que encajan con tus objetivos y con la realidad de tu actividad.',
      'Conocemos el funcionamiento interno de las empresas, desde pymes familiares hasta estructuras más complejas, y tenemos experiencia real en gestión y en la toma de decisiones. No hablamos desde fuera: hemos estado ahí.',
      'Ofrecemos un acompañamiento completo, ágil y proactivo, tanto para negocios consolidados como para quienes empiezan, combinando el conocimiento legal con la experiencia en logística, relaciones contractuales, estructura societaria y gestión patrimonial.',
    ],
    servicesTitle: 'Servicios de abogado mercantil en Valencia',
    closing:
      'Si buscas un abogado que entienda tu empresa como un sistema vivo, que sepa cómo se toman decisiones reales y que te acompañe con visión estratégica, hablemos.',
    imagen: 'mercantil',
    category: 'mercantil',
    whatsappText: mensajes.mercantil,
    // Enlazada desde asesoriafiscaldigital.es (/alta-autonomo/, /servicios/ y /autonomo-o-sociedad-limitada/): no cambiar el id.
    seccion: {
      id: 'alta-autonomos-y-sociedades',
      titulo: 'Alta de autónomos y constitución de sociedades',
      texto: 'Te ayudamos a elegir entre darte de alta como autónomo o constituir una sociedad limitada y a preparar los trámites para empezar tu actividad.',
      boton: 'Consultar con Praetoria Abogados',
      href: '/contacto/?servicio=mercantil-constitucion',
      redPae: true,
    },
    recorridos: [
      {
        titulo: 'Voy a crear mi empresa',
        icono: 'maletin',
        texto: 'Alta de autónomo o sociedad limitada: te ayudamos a elegir y preparamos los trámites para empezar.',
        enlaces: [
          { label: 'Alta de autónomos y sociedades', href: '#alta-autonomos-y-sociedades' },
          { label: 'Pasos y costes de una SL', href: '/constituir-sociedad-limitada-pasos-costes-circe/' },
        ],
      },
      {
        titulo: 'Un conflicto con mi socio',
        icono: 'negociar',
        texto: 'Bloqueos en la junta, acuerdos que perjudican a un socio o una empresa al 50 % que ya no funciona.',
        enlaces: [
          { label: 'Conflictos societarios', href: '#mercantil-conflictos-socios' },
          { label: 'Qué hacer en una empresa al 50 %', href: '/problemas-con-mi-socio-que-hacer-cuando-una-empresa-al-50-se-convierte-en-un-conflicto/' },
        ],
      },
      {
        titulo: 'Un contrato que redactar o revisar',
        icono: 'documento',
        texto: 'Contratos mercantiles, pactos de socios, estatutos o acuerdos de confidencialidad.',
        enlaces: [
          { label: 'Contratos mercantiles', href: '#mercantil-contratos' },
          { label: 'Pactos y estatutos', href: '#mercantil-pactos-socios' },
        ],
      },
      {
        titulo: 'Un cliente o proveedor no cumple',
        icono: 'euro',
        texto: 'Facturas impagadas o incumplimientos entre empresas. Si es un porte, ve a transporte.',
        enlaces: [
          { label: 'Reclamaciones entre empresas', href: '#mercantil-reclamaciones' },
          { label: '¿Es un porte impagado?', href: '/reclamacion-portes-impagados/' },
        ],
      },
    ],
  },
  {
    slug: 'abogado-laboralista-valencia',
    faqs: [
      { q: "¿Qué plazo tengo para reclamar un despido en Valencia?", a: "Veinte días hábiles desde la fecha de efectos del despido. Primero hay que presentar la papeleta de conciliación ante el servicio de mediación, arbitraje y conciliación (SMAC) de la Generalitat, que suspende el plazo, y después, si no hay acuerdo, la demanda ante el Juzgado de lo Social. Pasado ese plazo el despido ya no se puede impugnar, por eso conviene consultar cuanto antes." },
      { q: "¿Cuánto es la indemnización por despido improcedente?", a: "Con carácter general, 33 días de salario por año trabajado, con un máximo de 24 mensualidades. Si el contrato es anterior al 12 de febrero de 2012, el tiempo trabajado hasta esa fecha se calcula a 45 días por año. Puedes hacer una estimación con nuestra calculadora de indemnización por despido." },
      { q: "¿Debo firmar la carta de despido y el finiquito?", a: "Firmar la carta solo acredita que la has recibido. En el finiquito, si no estás de acuerdo con las cantidades o con el despido, añade «no conforme» junto a la firma y pide copia. Así no renuncias a reclamar." },
      { q: "¿Qué hago si la empresa me debe nóminas o el finiquito?", a: "Se pueden reclamar las cantidades adeudadas de hasta el último año, con el interés por mora del 10 %. El procedimiento empieza también con una papeleta de conciliación y, si la empresa es insolvente, el FOGASA responde dentro de sus límites." },
    ],
    id: 'laboral',
    group: 'particulares',
    title: 'Abogado laboralista en Valencia: despidos y finiquitos',
    description:
      'Abogado laboralista en Valencia para trabajadores y empresas: despidos, salarios y finiquitos, incapacidad y accidentes laborales. Revisamos tu caso antes de actuar.',
    h1: 'Abogado laboralista en Valencia',
    lede: 'Despidos, cantidades pendientes, incapacidad, altas médicas y accidentes de trabajo. Revisamos tu caso con atención a las fechas, que en lo laboral son cortas, y te explicamos las opciones antes de dar ningún paso.',
    intro: [
      'Los asuntos laborales llegan casi siempre con prisa: una carta de despido, un finiquito que no cuadra, un alta médica con la que no estás de acuerdo o un accidente en el trabajo. En muchos de ellos los plazos para reclamar son de días, así que lo primero que hacemos es revisar las fechas.',
      'Como abogado laboralista en Valencia, el despacho asesora a trabajadores y empresas en despidos, reclamaciones salariales, incapacidad permanente, altas médicas, accidentes laborales y cambios en las condiciones de trabajo: desde la primera consulta hasta el acto de conciliación y, si no hay acuerdo, el juicio.',
      'El área laboral del despacho tiene su propio teléfono y su propio WhatsApp, y la atiende una experta en Derecho Laboral. Te explicamos qué se puede hacer, el trabajo que supone y los honorarios antes de empezar, y no prometemos resultados ni indemnizaciones: dependen de los hechos y de las pruebas de cada caso.',
    ],
    servicesTitle: 'Servicios de abogado laboralista en Valencia',
    closing:
      'No envíes informes médicos ni documentos por el formulario: si hacen falta, te los pediremos por un canal seguro. Si tu asunto es una deuda, una cotización o un embargo de la Seguridad Social, corresponde al área de Hacienda y Seguridad Social.',
    nota: 'Si consultas en nombre de una empresa, indícalo en el formulario. Antes de aceptar cualquier encargo revisamos que no exista un conflicto de intereses con otros clientes del despacho.',
    imagen: 'laboral',
    category: 'laboral',
    whatsappText: mensajes.laboral,
    contactoLaboral: true,
    recorridos: [
      {
        titulo: 'Me han despedido',
        icono: 'trabajo',
        texto: 'Carta de despido, fin de contrato o despido sin carta. Revisamos la carta, el finiquito y las fechas.',
        enlaces: [
          { label: 'Cómo lo revisamos', href: '/impugnar-despido/' },
          { label: 'Qué hacer las primeras 48 horas', href: '/despido-valencia-que-hacer/' },
          { label: 'Calcular mi indemnización', href: '/calculadora-indemnizacion-despido/' },
        ],
      },
      {
        titulo: 'Me deben dinero o el finiquito no cuadra',
        icono: 'euro',
        texto: 'Nóminas, pagas, horas o vacaciones sin pagar, o un finiquito mal calculado.',
        enlaces: [{ label: 'Cómo lo reclamamos', href: '/reclamar-salarios-y-finiquito/' }],
      },
      {
        titulo: 'Baja, alta médica o incapacidad',
        icono: 'acompanar',
        texto: 'Incapacidad permanente denegada o en un grado inferior, o un alta con la que no estás de acuerdo.',
        enlaces: [
          { label: 'Incapacidad permanente', href: '/incapacidad-permanente/' },
          { label: 'Altas médicas', href: '#laboral-altas' },
        ],
      },
      {
        titulo: 'He tenido un accidente laboral',
        icono: 'reloj',
        texto: 'Accidentes de trabajo, también al ir o volver, y enfermedades profesionales.',
        enlaces: [{ label: 'Qué revisamos', href: '/accidente-laboral/' }],
      },
      {
        titulo: 'Acoso o cambios en mis condiciones',
        icono: 'negociar',
        texto: 'Acoso, vulneración de derechos o cambios de horario, funciones, salario o centro de trabajo.',
        enlaces: [
          { label: 'Acoso', href: '#laboral-acoso' },
          { label: 'Cambios de condiciones', href: '#laboral-condiciones' },
        ],
      },
    ],
  },
  {
    slug: 'derecho-civil',
    // Plan anual para propietarios (12/12/2026): enlace destacado a su página propia
    seccion: {
      id: 'defensa-al-propietario',
      titulo: 'Defensa al Propietario: tu contrato de alquiler y un abogado si el inquilino deja de pagar',
      texto: 'Plan anual para propietarios que van a alquilar o ya alquilan su vivienda: un abogado prepara o revisa el contrato y reclama si hay un impago después del alta. 9,90 € al mes, IVA incluido (118,80 € el primer año).',
      boton: 'Ver el plan y el precio',
      href: '/defensa-al-propietario/',
    },
    faqs: [
      { q: "¿Qué plazo hay para aceptar una herencia?", a: "No hay un plazo general para aceptarla, pero cualquier interesado puede pedir al notario que requiera al heredero para que acepte o renuncie en 30 días naturales. Lo que sí corre es el plazo del Impuesto sobre Sucesiones: seis meses desde el fallecimiento, prorrogables si se pide a tiempo." },
      { q: "¿Puedo renunciar a una herencia con deudas?", a: "Sí. La renuncia se hace ante notario y es total: no se puede renunciar solo a las deudas. Otra opción es aceptar a beneficio de inventario, de modo que las deudas solo se pagan con los bienes de la herencia y no con tu patrimonio." },
      { q: "¿Qué pasa si un heredero no quiere firmar el reparto?", a: "Si no hay acuerdo, se puede pedir la división judicial de la herencia o, si lo solicitan herederos que representen al menos la mitad del haber hereditario, el nombramiento de un contador-partidor dativo ante notario." },
      { q: "¿Qué hago si el inquilino deja de pagar el alquiler?", a: "Se puede presentar una demanda de desahucio por falta de pago y reclamar a la vez las rentas debidas. Antes conviene revisar el contrato, las cantidades y si el inquilino está en situación de vulnerabilidad, porque cambia los plazos del procedimiento." },
    ],
    id: 'civil',
    group: 'particulares',
    title: 'Abogado de herencias y derecho civil en Valencia',
    description:
      'Asesoría en derecho civil: contratos, herencias, propiedad, reclamaciones y resolución de conflictos. Soluciones jurídicas claras para particulares y empresas en Valencia.',
    h1: 'Abogados de herencias y derecho civil en Valencia',
    lede: 'Herencias, reclamaciones, contratos, propiedades y deudas: te ayudamos a afrontarlas con claridad, seguridad y estrategia.',
    intro: [
      'En el ámbito civil se resuelven muchas de las situaciones más comunes, y también más delicadas, de la vida: herencias, reclamaciones, contratos, problemas con propiedades, deudas y desacuerdos entre particulares o con la administración.',
      'No ofrecemos soluciones estándar. Analizamos tu caso en profundidad, valoramos las opciones legales y proponemos el camino más eficaz y realista para proteger tus intereses, ya sea mediante negociación, acuerdo o procedimiento judicial.',
    ],
    servicesTitle: 'Asuntos de derecho civil que más llevamos en Valencia',
    closing:
      'Queremos que tomes decisiones con toda la información, sabiendo que cuentas con un respaldo legal sólido. En derecho civil, como en casi todo, lo importante no es solo tener razón, sino saber cómo defenderla.',
    imagen: 'civil',
    category: 'civil-vivienda',
    whatsappText: mensajes.civil,
    recorridos: [
      {
        titulo: 'Una herencia',
        icono: 'documento',
        texto: 'Aceptar o renunciar, repartir entre herederos, testamentos y conflictos familiares por la herencia.',
        enlaces: [
          { label: 'Abogados de herencias en Valencia', href: '/abogado-herencias-valencia/' },
          { label: 'Qué hacer con una herencia', href: '/herencia-que-hacer/' },
        ],
      },
      {
        titulo: 'Mi vivienda o un alquiler',
        icono: 'vivienda',
        texto: 'Contratos de alquiler, impagos, desahucios, ocupación y compraventa de vivienda.',
        enlaces: [
          { label: 'Mi inquilino no me paga', href: '/abogado-desahucio-impago-valencia/' },
          { label: 'Vivienda y alquileres', href: '#civil-vivienda' },
        ],
      },
      {
        titulo: 'Un contrato o una reclamación',
        icono: 'euro',
        texto: 'Alguien no cumple lo pactado, te deben dinero o te reclaman a ti.',
        enlaces: [
          { label: 'Reclamaciones de cantidad', href: '#civil-reclamaciones' },
          { label: 'Contratos', href: '#civil-contratos' },
        ],
      },
      {
        titulo: 'Vecinos o comunidad',
        icono: 'edificio',
        texto: 'Conflictos con vecinos o con la comunidad de propietarios.',
        enlaces: [{ label: 'Consultar mi caso', href: '/contacto/?servicio=civil-vivienda' }],
      },
    ],
  },
  {
    slug: 'familia',
    faqs: [
      { q: "¿Cuánto tarda un divorcio de mutuo acuerdo en Valencia?", a: "Depende de la carga del juzgado, pero suele resolverse en pocos meses desde que se presenta la demanda con el convenio regulador. Si no hay hijos menores ni hijos mayores con medidas de apoyo, también se puede firmar ante notario, normalmente en menos tiempo." },
      { q: "¿Hace falta abogado para divorciarse?", a: "Sí. En el divorcio judicial hacen falta abogado y procurador, que en el de mutuo acuerdo pueden ser los mismos para los dos cónyuges. En el divorcio ante notario también es obligatoria la asistencia de abogado." },
      { q: "¿Hay que intentar un acuerdo antes de demandar?", a: "Desde abril de 2025, con la Ley Orgánica 1/2025, en la mayoría de los asuntos de familia hay que intentar antes un medio adecuado de solución de controversias, como una negociación entre abogados o una mediación. Hay excepciones, por ejemplo en los casos de violencia." },
      { q: "¿Se puede cambiar la custodia o la pensión de alimentos después del divorcio?", a: "Sí, si cambian de forma sustancial las circunstancias que se tuvieron en cuenta: los ingresos de quien paga, las necesidades de los hijos o la situación de cada progenitor. Se hace mediante un acuerdo o un procedimiento de modificación de medidas." },
    ],
    id: 'familia',
    group: 'particulares',
    title: 'Abogado de familia en Valencia: custodia y pensiones',
    description:
      'Abogados de familia en Valencia: divorcio de mutuo acuerdo por 399 € en total, divorcios contenciosos, custodia, pensiones y modificación de medidas.',
    h1: 'Abogados de familia en Valencia',
    lede: 'Detrás de cada caso hay vínculos personales y decisiones que marcan años. Combinamos rigor técnico con un trato cercano y discreto.',
    intro: [
      'Abordamos cada asunto de familia con sensibilidad, discreción y una visión práctica orientada a soluciones estables.',
      'Asistimos en divorcios y separaciones, custodia de menores, régimen de visitas, pensión alimenticia y compensatoria, modificación de medidas y patrimonio familiar. Buscamos acuerdos equilibrados que eviten conflictos innecesarios y, cuando no es posible, defendemos con firmeza tus intereses ante los tribunales.',
    ],
    servicesTitle: 'Servicios de abogado de familia en Valencia',
    closing:
      'Te ayudamos a entender tus derechos, poner orden y tomar decisiones seguras. Una separación es una etapa, no una condena, y puede resolverse de forma digna, eficaz y con futuro.',
    imagen: 'familia',
    category: 'familia',
    whatsappText: mensajes.familia,
    recorridos: [
      {
        titulo: 'Quiero divorciarme de mutuo acuerdo',
        icono: 'familia',
        texto: 'Sin hijos menores ni bienes que repartir: 399 € en total, con abogado, procurador e IVA. Comprueba en dos minutos si tu caso entra.',
        enlaces: [
          { label: 'Comprobar mi caso', href: '/abogado-divorcio-horta-nord-valencia/#comprobar' },
          { label: 'Qué incluye el precio', href: '/abogado-divorcio-horta-nord-valencia/' },
        ],
      },
      {
        titulo: 'Tenemos hijos o una vivienda y no llegamos a un acuerdo',
        icono: 'analisis',
        texto: 'Custodia, pensiones, uso de la vivienda o reparto de bienes: necesita un estudio personalizado antes de decidir.',
        enlaces: [
          { label: 'Pedir una valoración', href: '/contacto/?servicio=familia-divorcio' },
          { label: 'Custodia y pensiones', href: '#familia-custodia' },
        ],
      },
      {
        titulo: 'Mi expareja no paga la pensión o no cumple las visitas',
        icono: 'documento',
        texto: 'Se puede pedir al juzgado que ejecute la sentencia o el convenio. Si han cambiado las circunstancias, también modificar las medidas.',
        enlaces: [
          { label: 'Consultar mi caso', href: '/contacto/?servicio=familia-modificacion-medidas' },
          { label: 'Gastos ordinarios y extraordinarios', href: '/gastos-ordinarios-y-extraordinarios-hijos-divorcio/' },
        ],
      },
    ],
  },
  {
    slug: 'arte-y-patrimonio',
    id: 'arte',
    group: 'particulares',
    category: 'arte',
    title: 'Abogados de arte y patrimonio en Valencia | Praetoria Fine Art',
    description:
      'Praetoria Fine Art, la división de arte de Praetoria Abogados: compraventa y cesión de obras, herencias con colecciones, procedencia, atribución y exportación de bienes culturales.',
    h1: 'Asesoramiento jurídico en arte y patrimonio',
    lede: 'Las obras de arte no son solo objetos. Son valor, historia y legado, y también un conflicto potencial si no se gestionan bien.',
    intro: [
      'Praetoria Fine Art es la división de Praetoria Abogados dedicada al arte y al patrimonio cultural. Herencias que incluyen colecciones, compras internacionales, cesiones a museos, atribuciones discutidas, movimientos transfronterizos o ventas privadas: todo esto requiere conocimiento jurídico, pero también sensibilidad, formación específica y experiencia directa.',
      'La división la dirige un abogado con formación en Derecho y en Historia del Arte. Asesoramos a particulares, coleccionistas, inversores, herederos, galeristas e instituciones para que tomen decisiones bien fundadas y acordes al valor cultural y económico de cada pieza, con la discreción que exige este mercado.',
    ],
    audience: {
      title: 'A quién asesoramos',
      items: [
        'Coleccionistas e inversores en arte',
        'Herederos de colecciones o de obra de un artista',
        'Artistas y sus herederos',
        'Galerías, anticuarios y marchantes',
        'Fundaciones, museos y comisarios',
        'Empresas y family offices con patrimonio artístico',
      ],
    },
    servicesTitle: 'Qué hacemos en arte y patrimonio',
    closing:
      'Aquí el derecho no es solo un marco legal: es una herramienta para preservar, proteger y transmitir patrimonio con seguridad, criterio y visión a largo plazo.',
    imagen: 'arte',
    whatsappText: mensajes.arte,
    nota: 'Nuestro trabajo es jurídico. Cuando hace falta una tasación, un peritaje de autenticidad o un informe de conservación, lo realiza un especialista independiente; nosotros valoramos su informe desde el punto de vista legal y lo integramos en la estrategia.',
    ctaServicios: 'Solicitar una consulta especializada',
  },
  {
    // #32. Redactado a partir de la Constitución, la LECrim y el Código Penal (BOE consolidado, 24/10/2026).
    // Pendiente de revisión jurídica: noindex y fuera del sitemap hasta que el despacho lo valide.
    slug: 'abogado-penalista-valencia',
    id: 'penal',
    group: 'particulares',
    title: 'Abogado penalista en Valencia: detenciones y juicios rápidos',
    description:
      'Asistencia al detenido, citaciones y juicios rápidos, alcoholemias, lesiones, hurtos y estafas. Revisamos tu situación y te explicamos tus derechos y opciones antes de actuar.',
    h1: 'Abogados penalistas en Valencia',
    lede: 'Detenciones, citaciones del juzgado, juicios rápidos, alcoholemias, lesiones, hurtos y estafas. Te explicamos tus derechos y tus opciones con calma, también cuando el asunto no puede esperar.',
    intro: [
      'Un asunto penal suele empezar de golpe: una detención, una citación del juzgado para dentro de unos días o una denuncia que no esperabas. Lo primero es saber qué derechos tienes y qué fechas hay, y después decidir con información qué conviene hacer.',
      'Atendemos tanto a la persona investigada o acusada como a la víctima que quiere denunciar o reclamar. Antes de aceptar un asunto revisamos que no exista un conflicto de intereses, te explicamos el trabajo que supone y los honorarios, y no prometemos resultados: dependen de los hechos y de las pruebas de cada caso.',
    ],
    servicesTitle: 'Servicios de abogado penalista en Valencia',
    closing:
      'Si estás en peligro o presencias un delito que se está cometiendo, llama al 112. Para todo lo demás, cuéntanos qué ha pasado y qué fechas tienes: la solicitud de llamada no suspende ninguna citación ni ningún plazo.',
    nota: 'No envíes atestados, informes médicos ni otros documentos por el formulario: si hacen falta, te los pediremos por un canal seguro. Atendemos según disponibilidad; no ofrecemos un servicio de guardia permanente.',
    imagen: 'penal',
    whatsappText: mensajes.penal,
    ctaServicios: 'Consultar sobre esto',
    urgente: true,
    revision: 'revisado',
    indexable: true,
    recorridos: [
      {
        titulo: 'Me han detenido o han detenido a un familiar',
        icono: 'acompanar',
        texto: 'Derechos de la persona detenida, abogado de confianza, declaración y puesta a disposición judicial.',
        enlaces: [{ label: 'Qué derechos tiene', href: '/asistencia-al-detenido/' }],
      },
      {
        titulo: 'Me han citado al juzgado',
        icono: 'documento',
        texto: 'Citación como investigado, para un juicio rápido o para un juicio por delito leve.',
        enlaces: [{ label: 'Cómo prepararte', href: '/citacion-juzgado-juicio-rapido/' }],
      },
      {
        titulo: 'Alcoholemia o un delito de tráfico',
        icono: 'ruta',
        texto: 'Positivo en un control, exceso de velocidad grave, conducción sin permiso o negativa a las pruebas.',
        enlaces: [{ label: 'Cuándo es delito', href: '/alcoholemia-y-seguridad-vial/' }],
      },
      {
        titulo: 'Una pelea, una agresión o unas lesiones',
        icono: 'negociar',
        texto: 'Si te han agredido y quieres denunciar, o si te han denunciado por unas lesiones.',
        enlaces: [{ label: 'Denuncia y defensa', href: '/lesiones-y-agresiones/' }],
      },
      {
        titulo: 'Un hurto o un robo',
        icono: 'edificio',
        texto: 'Defensa si te acusan y denuncia si lo has sufrido. La cuantía y la forma de los hechos lo cambian todo.',
        enlaces: [{ label: 'Diferencias y penas', href: '/hurto-y-robo/' }],
      },
      {
        titulo: 'Me han estafado o me acusan de estafa',
        icono: 'euro',
        texto: 'Engaños para pagar o transferir dinero, fraudes por internet o con tarjeta.',
        enlaces: [{ label: 'Qué hacer', href: '/estafas/' }],
      },
      {
        titulo: 'Amenazas, coacciones o violencia en casa',
        icono: 'acompanar',
        texto: 'Orientación con discreción, a víctimas y a personas denunciadas. Si estás en peligro, llama al 112.',
        enlaces: [{ label: 'Cómo te ayudamos', href: '#penal-violencia-amenazas' }],
      },
      {
        titulo: 'Necesito que me llame un abogado',
        icono: 'reloj',
        texto: 'Si tu asunto tiene una fecha muy próxima, pide que te llamemos. Atendemos según disponibilidad.',
        enlaces: [{ label: 'Solicitar llamada', href: '/que-me-llame-un-abogado/?area=penal' }],
      },
    ],
  },
];
