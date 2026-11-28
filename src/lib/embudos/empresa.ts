// Embudos de empresa en español (prioridades 2 y 3). Mismo patrón que el de envases:
// preguntas cortas con «No lo sé», reglas declarativas y un resultado orientativo con el paso siguiente.
// Los textos se limitan a lo que dicen las normas citadas en cada landing; nada de plazos de respuesta ni cifras de mercado.
import type { Embudo, Opcion } from './tipos';

const op = (o: Record<string, string>): Opcion[] => Object.entries(o).map(([id, label]) => ({ id, label }));
const SI_NO = op({ si: 'Sí', no: 'No' });
const LABORAL = { area: 'laboral' as const, fijos: { representa: 'empresa' } };

const manual = (texto: string) => ({
  titulo: 'Necesitamos revisar vuestro caso a mano',
  texto,
  siguiente: 'Revisión inicial: os pedimos lo imprescindible y os decimos qué obligación tenéis y qué conviene hacer primero.',
});

export const EMBUDOS_ES: Record<string, Embudo> = {
  transparencia: {
    id: 'transparencia',
    lang: 'es',
    ...LABORAL,
    titulo: 'Qué os toca en transparencia retributiva',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'plantilla', texto: '¿Cuántas personas trabajan en la empresa?', opciones: op({ 'menos-50': 'Menos de 50', '50-99': 'Entre 50 y 99', '100-149': 'Entre 100 y 149', '150-249': 'Entre 150 y 249', '250-mas': '250 o más' }) },
      { id: 'ofertas', texto: '¿Publicáis ofertas de empleo (web, portales, ETT o agencias)?', opciones: SI_NO },
      { id: 'salario', texto: '¿Vuestras ofertas indican ya la retribución inicial y el convenio aplicable?', opciones: op({ si: 'Sí', no: 'No', 'a-veces': 'Solo algunas' }) },
      { id: 'registro', texto: '¿Tenéis registro retributivo actualizado, con medias y medianas por sexo?', opciones: SI_NO },
      { id: 'peticion', texto: '¿Os ha pedido alguien por escrito su salario o la media de su puesto?', opciones: SI_NO },
    ],
    reglas: [
      { cuando: { peticion: ['si'] }, resultado: 'peticion' },
      { cuando: { plantilla: ['150-249', '250-mas'] }, resultado: 'informe-2027' },
      { cuando: { ofertas: ['si'], salario: ['no', 'a-veces'] }, resultado: 'ofertas' },
      { cuando: { plantilla: ['50-99', '100-149'] }, resultado: 'informe-2031' },
      { cuando: { registro: ['no'] }, resultado: 'registro' },
      { cuando: { plantilla: ['menos-50'] }, resultado: 'registro' },
    ],
    abiertasManual: 3,
    resultados: {
      peticion: {
        titulo: 'Tenéis una petición de información que contestar',
        texto: 'Desde el 19 de noviembre de 2026 cualquier persona de la plantilla puede pedir por escrito su retribución y las medias, por sexo, de quienes hacen un trabajo de igual valor. La respuesta tiene que darse por escrito y dentro de plazo, y conviene revisarla antes de enviarla: si las medias muestran una diferencia, esa respuesta puede acabar en una reclamación.',
        siguiente: 'Revisamos la petición, los datos que vais a dar y cómo justificar las diferencias que existan.',
      },
      'informe-2027': {
        titulo: 'Primer informe de brecha antes del 8 de junio de 2027',
        texto: 'Con 150 o más personas, el primer informe sobre la brecha retributiva hay que presentarlo antes del 8 de junio de 2027. Las de 250 o más, cada año después; las de 150 a 249, cada tres. Además, desde el 19 de noviembre de 2026 las ofertas tienen que indicar la retribución inicial y el convenio, y en la selección no se puede preguntar por el salario anterior.',
        siguiente: 'Revisión del registro retributivo, de la valoración de puestos y del calendario del informe.',
      },
      ofertas: {
        titulo: 'Vuestras ofertas de empleo tienen que cambiar ya',
        texto: 'Toda oferta de empleo tiene que indicar la retribución inicial del puesto y el convenio colectivo aplicable, y en las entrevistas no se puede preguntar cuánto cobraba la persona antes. Afecta a cualquier empresa, tenga la plantilla que tenga, y también a las ofertas que publica una agencia por vosotros.',
        siguiente: 'Revisamos vuestras plantillas de oferta y el guion de selección, y qué cifra indicar en cada puesto.',
      },
      'informe-2031': {
        titulo: 'El informe de brecha os llega en 2031; el resto, ya',
        texto: 'Entre 50 y 149 personas, el primer informe de brecha se presenta antes del 8 de junio de 2031. Pero el registro retributivo, el salario en las ofertas y el derecho de cada persona a pedir las medias de su puesto se aplican desde el 19 de noviembre de 2026. Con 100 o más personas, una diferencia del 5 % entre sexos en el registro hay que justificarla.',
        siguiente: 'Revisión del registro retributivo y de las ofertas, para llegar a 2031 sin sorpresas.',
      },
      registro: {
        titulo: 'Empezad por el registro retributivo',
        texto: 'Todas las empresas tienen que llevar un registro con los valores medios de salarios, complementos y percepciones extrasalariales, desagregados por sexo. Es la base de todo lo demás: lo que contestaréis si alguien pide la media de su puesto y lo que vería una inspección.',
        siguiente: 'Preparamos o revisamos el registro y os decimos qué diferencias hay que poder explicar.',
      },
      manual: manual('Con estas respuestas no podemos decir qué os aplica. Suele bastar con saber la plantilla y cómo publicáis las ofertas.'),
    },
    whatsapp: 'Hola, Praetoria. Queremos saber qué tiene que hacer nuestra empresa con la transparencia retributiva.',
  },

  belgica: {
    id: 'belgica',
    lang: 'es',
    ...LABORAL,
    titulo: 'Qué necesitáis para trabajar en Bélgica',
    intro: 'Seis preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'actividad', texto: '¿Qué vais a hacer en Bélgica?', opciones: op({ obra: 'Obra o trabajos de construcción', montaje: 'Montaje o primera instalación de un equipo que vendemos', mantenimiento: 'Mantenimiento, reparación o servicio técnico', transporte: 'Transporte por carretera', otra: 'Otra actividad' }) },
      { id: 'trabajadores', texto: '¿Cuántos trabajadores vais a desplazar?', opciones: op({ '1-3': 'Entre 1 y 3', '4-10': 'Entre 4 y 10', 'mas-10': 'Más de 10' }) },
      { id: 'duracion', texto: '¿Cuánto durará el trabajo?', opciones: op({ 'menos-8d': 'Menos de 8 días', 'hasta-12m': 'Hasta 12 meses', 'mas-12m': 'Más de 12 meses' }) },
      { id: 'importe', texto: 'Si es una obra, ¿el importe total de la obra llega a 500.000 € sin IVA?', opciones: op({ si: 'Sí', no: 'No', 'no-obra': 'No es una obra' }) },
      { id: 'a1', texto: '¿Tenéis ya el certificado A1 de cada trabajador?', opciones: op({ si: 'Sí', no: 'No', tramite: 'Lo estamos pidiendo' }) },
      { id: 'inicio', texto: '¿Cuándo empezáis?', opciones: op({ 'esta-semana': 'Esta semana o la próxima', mes: 'En menos de un mes', despues: 'Más adelante' }) },
    ],
    reglas: [
      { cuando: { actividad: ['transporte'] }, resultado: 'transporte' },
      { cuando: { actividad: ['montaje'], duracion: ['menos-8d'] }, resultado: 'montaje' },
      { cuando: { actividad: ['obra'], importe: ['si'] }, resultado: 'obra-checkin' },
      { cuando: { inicio: ['esta-semana'] }, resultado: 'urgente' },
      { cuando: { actividad: ['obra', 'mantenimiento', 'otra', 'montaje'] }, resultado: 'limosa' },
    ],
    abiertasManual: 4,
    resultados: {
      transporte: {
        titulo: 'El transporte por carretera va por otro camino',
        texto: 'Los conductores del transporte internacional no hacen Limosa, salvo en cabotaje, y su desplazamiento sigue el régimen especial de la Directiva (UE) 2020/1057. Lo tratamos aparte para no mezclar obligaciones.',
        siguiente: 'Revisión de vuestras operaciones en Bélgica (internacional, cabotaje o tránsito) y de lo que hay que declarar en cada caso.',
      },
      montaje: {
        titulo: 'Puede que estéis exentos de Limosa, pero no de todo',
        texto: 'Bélgica exime de la declaración Limosa el montaje inicial o la primera instalación de un bien por técnicos de la empresa que lo suministra, cuando es parte esencial del contrato de entrega. La exención no vale para la construcción, y aun exenta hay que comunicar la persona de enlace. El A1 se necesita igualmente.',
        siguiente: 'Comprobamos si vuestro contrato encaja en la exención y qué hay que comunicar antes de viajar.',
      },
      'obra-checkin': {
        titulo: 'Limosa, persona de enlace y registro diario en obra',
        texto: 'Antes de empezar hay que presentar la declaración Limosa, que incluye la persona de enlace, y entregar el justificante L1 al cliente belga. En obras de 500.000 € o más sin IVA, además, cada trabajador tiene que registrar su presencia cada día en Checkinatwork antes de entrar. El A1 es otro trámite, ante la Seguridad Social española.',
        siguiente: 'Preparamos la declaración, la designación de la persona de enlace y el control de Checkinatwork con vuestro cliente.',
      },
      urgente: {
        titulo: 'La declaración tiene que estar antes del primer día',
        texto: 'La declaración Limosa se presenta antes de que empiece el trabajo, y el cliente belga tiene que pediros el justificante L1. Si empezáis en días, conviene revisar ya la declaración, la persona de enlace y el A1 de cada trabajador.',
        siguiente: 'Revisión urgente de lo que falta para que el equipo pueda empezar.',
      },
      limosa: {
        titulo: 'Necesitáis declaración Limosa y persona de enlace',
        texto: 'Toda persona que trabaja temporalmente en Bélgica sin estar en su seguridad social necesita la declaración Limosa previa, con su justificante L1. En la declaración se designa la persona de enlace con las autoridades. El A1 acredita que el trabajador sigue cotizando en España y se pide aparte.',
        siguiente: 'Preparamos la declaración, revisamos las condiciones belgas aplicables y coordinamos el A1.',
      },
      manual: manual('Con estas respuestas no sabemos qué régimen os aplica. Suele bastar con la actividad, las fechas y el número de trabajadores.'),
    },
    whatsapp: 'Hola, Praetoria. Vamos a desplazar trabajadores a Bélgica y queremos revisar Limosa, A1 y persona de enlace.',
  },

  'francia-empleo': {
    id: 'francia-empleo',
    lang: 'es',
    ...LABORAL,
    titulo: '¿Podéis contratar en Francia sin abrir filial?',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'perfil', texto: '¿A quién queréis contratar?', opciones: op({ comercial: 'Un comercial o representante', tecnico: 'Un técnico o personal de servicio', varios: 'Varias personas' }) },
      { id: 'residencia', texto: '¿Dónde vive y trabajará esa persona?', opciones: op({ francia: 'Vive y trabajará en Francia', espana: 'Vive en España e irá a Francia por temporadas', ambos: 'Repartirá su trabajo entre los dos países' }) },
      { id: 'oficina', texto: '¿Tenéis oficina, almacén o local en Francia?', opciones: SI_NO },
      { id: 'firma', texto: '¿Esa persona negociará o firmará contratos en nombre de la empresa?', opciones: SI_NO },
      { id: 'plazo', texto: '¿Cuándo queréis que empiece?', opciones: op({ mes: 'En menos de un mes', trimestre: 'En los próximos tres meses', despues: 'Más adelante' }) },
    ],
    reglas: [
      { cuando: { residencia: ['espana'] }, resultado: 'desplazamiento' },
      { cuando: { oficina: ['si'] }, resultado: 'establecimiento' },
      { cuando: { firma: ['si'] }, resultado: 'riesgo-fiscal' },
      { cuando: { residencia: ['francia', 'ambos'] }, resultado: 'esef' },
    ],
    abiertasManual: 3,
    resultados: {
      desplazamiento: {
        titulo: 'Probablemente es un desplazamiento, no una contratación en Francia',
        texto: 'Si la persona vive y trabaja en España y va a Francia por temporadas, lo habitual es desplazarla: sigue cotizando en España con el A1 y la empresa presenta la declaración de desplazamiento francesa. Es otro procedimiento distinto de contratarla en Francia.',
        siguiente: 'Revisamos si es desplazamiento o empleo en Francia y qué declaraciones hacen falta.',
      },
      establecimiento: {
        titulo: 'Con local en Francia, mirad antes si ya tenéis establecimiento',
        texto: 'Una oficina o almacén en Francia puede convertir la actividad en un establecimiento, con obligaciones mercantiles y fiscales propias. Conviene aclararlo antes de contratar, porque cambia quién declara las cotizaciones y cómo tributa la actividad.',
        siguiente: 'Revisión inicial de la estructura en Francia antes de firmar el contrato de trabajo.',
      },
      'riesgo-fiscal': {
        titulo: 'Se puede contratar, pero ojo con el establecimiento permanente',
        texto: 'Una empresa sin establecimiento en Francia puede contratar allí: se inscribe en la Urssaf como empleador extranjero y cotiza en Francia. Pero si la persona negocia o firma contratos en nombre de la empresa, la Administración francesa puede considerar que hay un establecimiento permanente, y eso tiene consecuencias fiscales.',
        siguiente: 'Revisamos las funciones del puesto y el contrato para que la contratación no cree un establecimiento sin querer.',
      },
      esef: {
        titulo: 'Sí: como empleador extranjero sin establecimiento',
        texto: 'Una empresa sin establecimiento en Francia puede contratar a una persona que trabaja allí. Se inscribe en el servicio de la Urssaf para empresas extranjeras, cotiza en Francia y aplica el derecho laboral francés y el convenio que corresponda. Puede designar un representante en Francia para las declaraciones sociales.',
        siguiente: 'Coordinamos el alta como empleador, el contrato y la gestión de nóminas y cotizaciones.',
      },
      manual: manual('Con estas respuestas no podemos decir qué fórmula os conviene. Suele bastar con saber dónde vivirá la persona y qué hará.'),
    },
    whatsapp: 'Hola, Praetoria. Queremos contratar a una persona en Francia sin abrir filial.',
  },

  'tva-francia': {
    id: 'tva-francia',
    lang: 'es',
    area: 'mercantil',
    titulo: 'TVA de vuestra obra o montaje en Francia',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'trabajo', texto: '¿Qué vais a hacer en Francia?', opciones: op({ obra: 'Obra o instalación en un inmueble', montaje: 'Suministro con montaje de un equipo', subcontrata: 'Trabajos como subcontratista de otra empresa' }) },
      { id: 'cliente', texto: '¿Quién es vuestro cliente?', opciones: op({ 'empresa-tva': 'Una empresa con número de TVA francés', particular: 'Un particular o una entidad sin número de TVA', 'empresa-extranjera': 'Una empresa extranjera sin número francés' }) },
      { id: 'establecimiento', texto: '¿Tenéis establecimiento en Francia?', opciones: SI_NO },
      { id: 'numero', texto: '¿Tenéis número de TVA francés?', opciones: SI_NO },
      { id: 'gastos', texto: '¿Vais a soportar TVA francesa en compras, alquileres o alojamiento?', opciones: SI_NO },
    ],
    reglas: [
      { cuando: { establecimiento: ['si'] }, resultado: 'establecido' },
      { cuando: { cliente: ['particular', 'empresa-extranjera'] }, resultado: 'alta' },
      { cuando: { trabajo: ['subcontrata'], cliente: ['empresa-tva'] }, resultado: 'autoliquidacion' },
      { cuando: { cliente: ['empresa-tva'] }, resultado: 'autoliquidacion' },
    ],
    abiertasManual: 3,
    resultados: {
      establecido: {
        titulo: 'Con establecimiento en Francia, la TVA la gestiona ese establecimiento',
        texto: 'Si ya tenéis establecimiento en Francia, las reglas de empresa no establecida no se aplican igual. Hay que revisar desde qué entidad se factura y quién declara.',
        siguiente: 'Revisión de la facturación y de las declaraciones de TVA del establecimiento.',
      },
      alta: {
        titulo: 'Probablemente tenéis que daros de alta en la TVA francesa',
        texto: 'Si el cliente es un particular o no tiene número de TVA francés, la empresa española no establecida suele tener que identificarse en Francia, repercutir la TVA francesa y presentar declaraciones. Una empresa de la UE no está obligada a nombrar representante fiscal; puede tramitar directamente o mediante un mandatario.',
        siguiente: 'Coordinamos el alta, la facturación y el calendario de declaraciones, y distinguimos lo que puede hacer un mandatario.',
      },
      autoliquidacion: {
        titulo: 'Lo normal es que el cliente autoliquide la TVA',
        texto: 'Cuando una empresa no establecida en Francia presta el servicio o entrega el bien montado a un cliente con número de TVA francés, la TVA la declara el cliente (autoliquidación). Lo mismo ocurre en la subcontratación de obras. Vuestra factura va sin TVA francesa y con la mención correspondiente. Si soportáis TVA en Francia, puede que convenga identificarse para recuperarla.',
        siguiente: 'Revisamos el contrato, la factura y si os conviene el alta para recuperar la TVA soportada.',
      },
      manual: manual('Con estas respuestas no podemos decir quién declara la TVA. Suele bastar con saber quién es el cliente y qué vais a hacer.'),
    },
    whatsapp: 'Hola, Praetoria. Vamos a hacer una obra o un montaje en Francia y queremos saber cómo va la TVA.',
  },

  movilidad: {
    id: 'movilidad',
    lang: 'es',
    ...LABORAL,
    titulo: '¿Necesita vuestro centro un plan de movilidad sostenible?',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'tipo', texto: '¿Qué tipo de centro es?', opciones: op({ logistico: 'Centro logístico o almacén', industrial: 'Planta industrial', oficinas: 'Oficinas', otro: 'Otro' }) },
      { id: 'plantilla', texto: '¿Cuántas personas tienen ese centro como lugar habitual de trabajo?', opciones: op({ 'mas-200': 'Más de 200', '101-200': 'Entre 101 y 200', 'hasta-100': '100 o menos' }) },
      { id: 'turno', texto: '¿Hay algún turno con más de 100 personas?', opciones: SI_NO },
      { id: 'representacion', texto: '¿Hay representación legal de la plantilla en el centro?', opciones: SI_NO },
      { id: 'plan', texto: '¿Tenéis ya un plan de movilidad aprobado?', opciones: op({ si: 'Sí', no: 'No', borrador: 'Está en borrador o en negociación' }) },
    ],
    reglas: [
      { cuando: { plan: ['si'] }, resultado: 'seguimiento' },
      { cuando: { plantilla: ['mas-200'] }, resultado: 'obligado' },
      { cuando: { turno: ['si'] }, resultado: 'obligado' },
      { cuando: { plantilla: ['101-200', 'hasta-100'], turno: ['no'] }, resultado: 'no-obligado' },
    ],
    abiertasManual: 3,
    resultados: {
      obligado: {
        titulo: 'Vuestro centro necesita plan, y el plazo termina el 5 de diciembre de 2026',
        texto: 'Los centros con más de 200 personas, o 100 por turno, que tengan ese centro como lugar habitual de trabajo deben disponer de un plan de movilidad sostenible al trabajo. El plan se negocia con la representación de la plantilla. Si se os pasa la fecha, no se acaba la obligación: lo que toca es aprobarlo cuanto antes y documentar la negociación.',
        siguiente: 'Preparamos el diagnóstico, la propuesta de medidas y la negociación con la representación legal.',
      },
      seguimiento: {
        titulo: 'Tenéis plan: ahora toca el seguimiento',
        texto: 'Con el plan aprobado, queda aplicarlo, hacer su seguimiento y revisarlo con la representación de la plantilla. Los convenios que se negocien desde diciembre de 2025 tienen que tratar también la movilidad al trabajo.',
        siguiente: 'Revisión del plan aprobado y del calendario de seguimiento.',
      },
      'no-obligado': {
        titulo: 'Por plantilla, probablemente no estáis obligados',
        texto: 'Con 200 personas o menos y ningún turno de más de 100, el centro no alcanza el umbral del plan obligatorio. Revisad, eso sí, cómo se cuenta la plantilla del centro y si vuestro convenio os exige negociar medidas de movilidad.',
        siguiente: 'Comprobamos el cómputo de plantilla y lo que diga vuestro convenio.',
      },
      manual: manual('Con estas respuestas no podemos decir si el centro está obligado. Suele bastar con la plantilla habitual y la organización de turnos.'),
    },
    whatsapp: 'Hola, Praetoria. Queremos saber si nuestro centro necesita plan de movilidad sostenible al trabajo.',
  },

  eudr: {
    id: 'eudr',
    lang: 'es',
    area: 'mercantil',
    titulo: 'Qué os pide el reglamento de deforestación si importáis muebles',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'origen', texto: '¿De dónde vienen los muebles?', opciones: op({ 'fuera-ue': 'Los importamos de fuera de la UE', ue: 'Los compramos a un proveedor de la UE', fabricamos: 'Los fabricamos nosotros' }) },
      { id: 'material', texto: '¿De qué son?', opciones: op({ madera: 'Madera o tablero', mixto: 'Madera con otros materiales', otro: 'No llevan madera' }) },
      { id: 'tamano', texto: '¿Qué tamaño tiene la empresa?', opciones: op({ grande: 'Mediana o grande', pequena: 'Pequeña o microempresa' }) },
      { id: 'geo', texto: '¿Vuestros proveedores os dan la geolocalización de la parcela de donde sale la madera?', opciones: op({ si: 'Sí', no: 'No', algunos: 'Solo algunos' }) },
      { id: 'traces', texto: '¿Estáis registrados en el sistema de información de la UE (TRACES)?', opciones: SI_NO },
    ],
    reglas: [
      { cuando: { material: ['otro'] }, resultado: 'fuera' },
      { cuando: { origen: ['fuera-ue'] }, resultado: 'operador' },
      { cuando: { origen: ['ue'] }, resultado: 'posterior' },
      { cuando: { origen: ['fabricamos'] }, resultado: 'fabricante' },
    ],
    abiertasManual: 3,
    resultados: {
      fuera: {
        titulo: 'Sin madera, probablemente no os afecta',
        texto: 'El reglamento cubre la madera y los productos derivados de las materias primas que enumera. Un mueble sin madera ni otra de esas materias suele quedar fuera, aunque conviene confirmarlo con el código arancelario.',
        siguiente: 'Comprobamos los códigos arancelarios de vuestro catálogo.',
      },
      operador: {
        titulo: 'Sois operador: diligencia debida y declaración antes de vender',
        texto: 'Quien importa muebles de madera a la UE es operador. Antes de comercializarlos tiene que reunir la información de origen, incluida la geolocalización, evaluar el riesgo y presentar una declaración de diligencia debida en el sistema de información. Para la madera de los muebles, que ya estaba en el reglamento anterior, se aplica desde el 30 de diciembre de 2026, también a pequeñas empresas.',
        siguiente: 'Revisamos vuestros proveedores, los contratos de compra y lo que hay que tener listo antes del primer envío de 2027.',
      },
      posterior: {
        titulo: 'Sois operador posterior o comerciante: menos carga, pero no cero',
        texto: 'Si compráis a un proveedor de la UE que ya introdujo el producto, vuestra posición es la de operador posterior o comerciante. Tras la reforma de 2025 no presentáis declaración propia, pero tenéis que registraros si no sois pyme y conservar durante cinco años los datos de proveedores y clientes.',
        siguiente: 'Comprobamos vuestra posición en la cadena y qué datos pedir a cada proveedor.',
      },
      fabricante: {
        titulo: 'Si fabricáis, el punto está en de dónde sale vuestra madera',
        texto: 'Si compráis la madera fuera de la UE, sois operador por esa importación. Si la compráis en la UE, vuestra posición depende de quién la introdujo. En los dos casos, el mueble que vendéis arrastra la trazabilidad de la madera.',
        siguiente: 'Revisión de vuestras compras de madera y de los contratos con proveedores.',
      },
      manual: manual('Con estas respuestas no podemos decir qué papel tenéis en la cadena. Suele bastar con saber de dónde viene el producto.'),
    },
    whatsapp: 'Hola, Praetoria. Importamos muebles y queremos saber qué nos exige el reglamento europeo de deforestación.',
  },

  verifactu: {
    id: 'verifactu',
    lang: 'es',
    area: 'hacienda',
    fijos: { organismo: 'aeat' },
    titulo: 'VeriFactu en vuestra empresa de transporte',
    intro: 'Cuatro preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'sii', texto: '¿Estáis en el SII (suministro inmediato de información del IVA)?', opciones: SI_NO },
      { id: 'programa', texto: '¿Con qué facturáis?', opciones: op({ tms: 'Con el TMS o programa de gestión de tráfico', erp: 'Con un ERP o programa contable', hoja: 'Con hojas de cálculo o procesador de textos' }) },
      { id: 'proveedor', texto: '¿Vuestro proveedor de software os ha confirmado la adaptación?', opciones: SI_NO },
      { id: 'territorio', texto: '¿Dónde tributáis?', opciones: op({ comun: 'Territorio común', foral: 'País Vasco o Navarra' }) },
    ],
    reglas: [
      { cuando: { territorio: ['foral'] }, resultado: 'foral' },
      { cuando: { sii: ['si'] }, resultado: 'sii' },
      { cuando: { programa: ['hoja'] }, resultado: 'hoja' },
      { cuando: { programa: ['tms', 'erp'] }, resultado: 'adaptar' },
    ],
    abiertasManual: 2,
    resultados: {
      foral: {
        titulo: 'En territorio foral rige su propio sistema',
        texto: 'Las empresas que tributan en el País Vasco o Navarra siguen la normativa de su hacienda foral (TicketBAI en el País Vasco), no el reglamento estatal. Revisad qué os exige vuestra diputación o la Hacienda Foral.',
        siguiente: 'Revisión del sistema de facturación según vuestra hacienda foral.',
      },
      sii: {
        titulo: 'Si estáis en el SII, VeriFactu no os aplica',
        texto: 'Las empresas que llevan los libros del IVA en el SII quedan fuera del reglamento de sistemas de facturación. Lo que sí os afectará es la factura electrónica entre empresas.',
        siguiente: 'Revisión del calendario de factura electrónica para vuestra empresa.',
      },
      hoja: {
        titulo: 'Facturar con hojas de cálculo tiene fecha de caducidad',
        texto: 'Un programa que genera facturas tiene que cumplir el reglamento de sistemas de facturación. La fecha para tenerlo adaptado es ahora el 6 de octubre de 2028, tras el Real Decreto-ley 43/2026. Las fechas anteriores ya no se aplican.',
        siguiente: 'Revisamos cómo facturáis y qué cambio os conviene, pensando también en la factura electrónica.',
      },
      adaptar: {
        titulo: 'Tenéis hasta el 6 de octubre de 2028, y conviene hacerlo de una vez',
        texto: 'El Real Decreto-ley 43/2026 ha trasladado la adaptación de los sistemas de facturación al 6 de octubre de 2028, la misma fecha de la factura electrónica obligatoria para la mayoría de empresas. Las fechas de 2026 y 2027 ya no se aplican. Lo sensato es pedir al proveedor del TMS que confirme por escrito las dos adaptaciones.',
        siguiente: 'Revisamos el contrato con vuestro proveedor de software y el calendario que os aplica.',
      },
      manual: manual('Con estas respuestas no podemos decir qué os aplica. Suele bastar con saber si estáis en el SII y con qué facturáis.'),
    },
    whatsapp: 'Hola, Praetoria. Tenemos una empresa de transporte y queremos saber qué nos toca con VeriFactu.',
  },

  'factura-electronica': {
    id: 'factura-electronica',
    lang: 'es',
    area: 'transporte',
    titulo: 'Factura electrónica entre empresas en vuestra agencia o transportista',
    intro: 'Cuatro preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'volumen', texto: '¿Vuestro volumen de operaciones del año pasado superó los 8 millones de euros?', opciones: SI_NO },
      { id: 'clientes', texto: '¿A quién facturáis?', opciones: op({ empresas: 'Casi todo a empresas y autónomos', mixto: 'A empresas y a particulares', particulares: 'Sobre todo a particulares' }) },
      { id: 'tms', texto: '¿Vuestro TMS emite factura electrónica en formato estructurado?', opciones: SI_NO },
      { id: 'cobro', texto: '¿Tenéis facturas que se pagan fuera de plazo con frecuencia?', opciones: SI_NO },
    ],
    reglas: [
      { cuando: { clientes: ['particulares'] }, resultado: 'b2c' },
      { cuando: { volumen: ['si'] }, resultado: 'octubre-2027' },
      { cuando: { volumen: ['no'] }, resultado: 'octubre-2028' },
    ],
    abiertasManual: 2,
    resultados: {
      b2c: {
        titulo: 'La obligación es entre empresas',
        texto: 'La factura electrónica obligatoria se aplica a las operaciones entre empresas y profesionales. Las facturas a particulares quedan fuera de esta obligación, aunque sí les afecta el reglamento de sistemas de facturación.',
        siguiente: 'Revisamos qué parte de vuestra facturación entra en la obligación.',
      },
      'octubre-2027': {
        titulo: 'Obligados desde el 6 de octubre de 2027',
        texto: 'Con más de 8 millones de euros de volumen de operaciones, la factura electrónica entre empresas es obligatoria desde el 6 de octubre de 2027. Además de emitirla en formato estructurado, habrá que comunicar el estado de cada factura, incluido el pago.',
        siguiente: 'Revisamos el TMS, los contratos con cargadores y cómo se informará del pago de cada factura.',
      },
      'octubre-2028': {
        titulo: 'Obligados desde el 6 de octubre de 2028',
        texto: 'Por debajo de 8 millones de euros de volumen de operaciones, la obligación llega el 6 de octubre de 2028, el mismo día que la adaptación a VeriFactu. Conviene hacer las dos cosas a la vez con el proveedor del TMS.',
        siguiente: 'Revisamos el calendario y qué tiene que garantizaros vuestro proveedor de software.',
      },
      manual: manual('Con estas respuestas no podemos decir desde cuándo estáis obligados. Suele bastar con el volumen de operaciones del año anterior.'),
    },
    whatsapp: 'Hola, Praetoria. Somos una empresa de transporte y queremos saber cuándo nos obliga la factura electrónica.',
  },

  'registro-jornada': {
    id: 'registro-jornada',
    lang: 'es',
    ...LABORAL,
    titulo: 'Registro de jornada en transporte antes de una inspección',
    intro: 'Cinco preguntas. Si no sabes una respuesta, marca «No lo sé».',
    preguntas: [
      { id: 'inspeccion', texto: '¿Tenéis una inspección abierta o un requerimiento?', opciones: SI_NO },
      { id: 'personal', texto: '¿Qué personal tenéis?', opciones: op({ conductores: 'Sobre todo conductores', mixto: 'Conductores y personal de almacén u oficina', otros: 'Sin conductores asalariados' }) },
      { id: 'sistema', texto: '¿Cómo registráis la jornada de los conductores?', opciones: op({ tacografo: 'Solo con el tacógrafo', app: 'Con una aplicación de fichaje además del tacógrafo', papel: 'En papel o no la registramos' }) },
      { id: 'otros', texto: '¿Registráis la jornada del resto de la plantilla?', opciones: SI_NO },
      { id: 'conservacion', texto: '¿Conserváis los registros cuatro años y la plantilla puede consultarlos?', opciones: SI_NO },
    ],
    reglas: [
      { cuando: { inspeccion: ['si'] }, resultado: 'inspeccion' },
      { cuando: { sistema: ['papel'] }, resultado: 'sin-registro' },
      { cuando: { otros: ['no'] }, resultado: 'sin-registro' },
      { cuando: { sistema: ['tacografo'] }, resultado: 'tacografo' },
      { cuando: { conservacion: ['no'] }, resultado: 'conservacion' },
      { cuando: { sistema: ['app'] }, resultado: 'revision' },
    ],
    abiertasManual: 3,
    resultados: {
      inspeccion: {
        titulo: 'Con una inspección abierta, lo primero es el requerimiento',
        texto: 'Hay que ver qué pide la Inspección, de qué periodo y en qué plazo, y ordenar los registros de jornada, los datos del tacógrafo y los cuadrantes antes de entregarlos. Lo que se entrega mal organizado es lo que más se sanciona.',
        siguiente: 'Revisamos el requerimiento y preparamos la documentación y la comparecencia.',
      },
      'sin-registro': {
        titulo: 'Os falta registro de jornada de una parte de la plantilla',
        texto: 'Desde 2019 toda empresa tiene que registrar cada día el inicio y el fin de la jornada de cada persona asalariada y conservar los registros cuatro años. Para los trabajadores móviles del transporte existe además el registro de su tiempo de trabajo. No llevarlo es una infracción grave.',
        siguiente: 'Diseñamos un registro que encaje con vuestra operativa y con el tacógrafo.',
      },
      tacografo: {
        titulo: 'El tacógrafo no lo cubre todo',
        texto: 'El tacógrafo registra conducción, otros trabajos y descansos, pero no siempre recoge todo el tiempo de trabajo: esperas, carga y descarga fuera del vehículo, gestiones o formación. La Inspección puede pedir el registro de jornada completo. El proyecto de registro digital obligatorio seguía sin aprobarse a 28 de noviembre de 2026.',
        siguiente: 'Comparamos el tacógrafo con vuestro registro y cerramos los huecos antes de que lo haga la Inspección.',
      },
      conservacion: {
        titulo: 'Registro sí, pero la conservación y el acceso también cuentan',
        texto: 'Los registros se conservan cuatro años y tienen que estar a disposición de la plantilla, de su representación y de la Inspección. Un registro que no se puede consultar se trata casi como uno que no existe.',
        siguiente: 'Revisión de la conservación, el acceso y la protección de datos del registro.',
      },
      revision: {
        titulo: 'Tenéis sistema: conviene comprobar que cuadra',
        texto: 'Con aplicación de fichaje y tacógrafo, el riesgo está en que los dos registros no coincidan. Una revisión periódica evita que la diferencia la descubra la Inspección.',
        siguiente: 'Revisión de una muestra de registros y de las horas extraordinarias.',
      },
      manual: manual('Con estas respuestas no sabemos dónde está el riesgo. Suele bastar con saber cómo registráis la jornada de los conductores.'),
    },
    whatsapp: 'Hola, Praetoria. Tenemos una empresa de transporte y queremos revisar el registro de jornada antes de una inspección.',
  },
};
