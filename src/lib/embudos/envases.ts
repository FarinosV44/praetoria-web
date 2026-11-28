// Embudo «¿Quién tiene que declarar nuestros envases en España?» (ES, EN y FR).
// Los ids de pregunta, opción y resultado son los mismos en los tres idiomas: la lógica es una sola.
import type { Embudo, Idioma, Opcion, Regla, Resultado } from './tipos';

type Dicc = {
  titulo: string;
  intro: string;
  q: Record<string, string>;
  o: Record<string, Record<string, string>>;
  ayuda: Partial<Record<string, string>>;
  res: Record<string, Resultado>;
  whatsapp: string;
};

const ORDEN: Record<string, string[]> = {
  situacion: ['empiezo', 'ya-vendo', 'registrado'],
  establecimiento: ['espana', 'ue', 'fuera-ue'],
  canal: ['marketplace', 'web', 'b2b', 'varios'],
  receptor: ['consumidor', 'empresa', 'almacen'],
  distribuidor: ['si', 'no'],
  tipo: ['domestico', 'comercial', 'ambos'],
  volumen: ['menos-100kg', 'hasta-1500kg', 'hasta-15t', 'mas-15t'],
  env: ['si', 'no'],
  plazo: ['marketplace', 'administracion', 'no'],
};

const REGLAS: Regla[] = [
  { cuando: { plazo: ['administracion'] }, resultado: 'regularizacion' },
  { cuando: { situacion: ['registrado'] }, resultado: 'gestion' },
  { cuando: { env: ['si'] }, resultado: 'gestion' },
  { cuando: { establecimiento: ['espana'] }, resultado: 'propia' },
  { cuando: { distribuidor: ['si'], canal: ['b2b'] }, resultado: 'otro-operador' },
  { cuando: { distribuidor: ['si'], receptor: ['empresa'] }, resultado: 'otro-operador' },
  { cuando: { establecimiento: ['ue', 'fuera-ue'] }, resultado: 'alta' },
];

const ES: Dicc = {
  titulo: '¿Quién tiene que declarar vuestros envases en España?',
  intro: 'Nueve preguntas, menos de dos minutos. Si no sabes una respuesta, marca «No lo sé».',
  q: {
    situacion: '¿En qué punto estáis?',
    establecimiento: '¿Dónde está establecida vuestra empresa?',
    canal: '¿Cómo vendéis en España?',
    receptor: '¿Quién recibe el producto en España?',
    distribuidor: '¿Compra y revende vuestro producto un distribuidor o importador establecido en España?',
    tipo: '¿Qué tipo de envases ponéis en el mercado?',
    volumen: '¿Cuántos envases, en peso, ponéis en el mercado español al año?',
    env: '¿Tenéis ya número de registro ENV en España?',
    plazo: '¿Os han dado algún plazo?',
  },
  ayuda: {
    tipo: 'Domésticos: los que acaban en casa del consumidor. Comerciales e industriales: los que se quedan en tiendas, obras, fábricas o almacenes.',
    volumen: 'Una estimación sirve. Incluye la caja de envío y el relleno, no solo el envase del producto.',
    env: 'Es el número del Registro de Productores de Producto, con el formato ENV/año/número.',
  },
  o: {
    situacion: { empiezo: 'Empezamos a vender o un marketplace nos pide el número', 'ya-vendo': 'Ya vendemos y no sabemos quién declara', registrado: 'Ya estamos registrados (declaración anual, cambio de representante o años pendientes)' },
    establecimiento: { espana: 'En España', ue: 'En otro país de la UE, sin sede en España', 'fuera-ue': 'Fuera de la UE' },
    canal: { marketplace: 'Marketplace (Amazon, Zalando, Leroy Merlin…)', web: 'Tienda online propia', b2b: 'Venta a empresas o a un distribuidor', varios: 'Varios canales' },
    receptor: { consumidor: 'El consumidor final', empresa: 'Una empresa cliente o distribuidora', almacen: 'Nuestro propio almacén o el del marketplace en España' },
    distribuidor: { si: 'Sí', no: 'No' },
    tipo: { domestico: 'Domésticos', comercial: 'Comerciales o industriales', ambos: 'Ambos' },
    volumen: { 'menos-100kg': 'Menos de 100 kg', 'hasta-1500kg': 'Entre 100 kg y 1,5 t', 'hasta-15t': 'Entre 1,5 y 15 t', 'mas-15t': 'Más de 15 t' },
    env: { si: 'Sí', no: 'No' },
    plazo: { marketplace: 'Sí, el marketplace', administracion: 'Sí, un requerimiento de la Administración', no: 'No' },
  },
  res: {
    'otro-operador': {
      titulo: 'Es probable que declare otro operador',
      texto: 'Cuando un distribuidor o importador establecido en España compra vuestro producto y lo pone en el mercado español, puede ser él quien tenga que inscribirse y declarar esos envases. Depende de quién figure como envasador, de dónde se entrega la mercancía y de lo que diga el contrato. Si nadie lo tiene claro, la obligación puede acabar en vuestro cliente, y eso suele terminar en una reclamación.',
      siguiente: 'Revisión inicial: comprobamos quién es el productor del producto en vuestra cadena y qué número de registro debe figurar en las facturas.',
    },
    propia: {
      titulo: 'Vuestra empresa se inscribe por sí misma',
      texto: 'Una empresa establecida en España que pone envases en el mercado español se inscribe directamente en el Registro de Productores de Producto, sin representante autorizado. Queda por confirmar la categoría de envases, el sistema colectivo al que adheriros y qué hay que declarar cada año.',
      siguiente: 'Revisión inicial y, si procede, coordinación del alta y de la primera declaración.',
    },
    alta: {
      titulo: 'Probablemente necesitáis representante autorizado y alta en el registro',
      texto: 'Una empresa sin establecimiento en España que pone envases en el mercado español tiene que designar un representante autorizado establecido aquí. Ese representante la inscribe en el Registro de Productores de Producto y presenta la información anual. Sin número ENV, el marketplace puede bloquear las ventas y vuestro cliente en España puede acabar respondiendo en vuestro lugar.',
      siguiente: 'Revisamos el caso, confirmamos la categoría de envases y coordinamos el expediente: NIF, sistema colectivo, inscripción y la documentación que pide el marketplace.',
    },
    gestion: {
      titulo: 'Ya estáis dentro: toca la gestión anual',
      texto: 'Con número ENV, lo que queda cada año es declarar los envases puestos en el mercado el año anterior, antes del 31 de marzo, y mantener al día los datos del registro y del representante. En 2026 cambió la definición de productor a mitad de año, así que conviene revisar qué periodo os toca declarar.',
      siguiente: 'Revisión de la declaración anual, del cambio de representante o de los ejercicios anteriores.',
    },
    regularizacion: {
      titulo: 'Hay un requerimiento o un ejercicio pendiente',
      texto: 'Si la Administración os ha pedido información o hay años sin declarar, lo primero es ordenar los datos de cada ejercicio y contestar dentro de plazo. No presentar la declaración a tiempo es una infracción administrativa.',
      siguiente: 'Regularización o respuesta al requerimiento: revisamos el escrito, los datos disponibles y qué conviene presentar.',
    },
    manual: {
      titulo: 'Necesitamos revisar vuestro caso a mano',
      texto: 'Con estas respuestas no podemos decir quién tiene la obligación, y es normal: muchas empresas no saben qué figura en sus contratos ni qué ha hecho su distribuidor. Con dos o tres datos más se puede saber.',
      siguiente: 'Revisión inicial: os pedimos lo imprescindible y os decimos qué obligación tenéis, si tenéis alguna.',
    },
  },
  whatsapp: 'Hola, vendemos en España y queremos saber quién tiene que declarar nuestros envases.',
};

const EN: Dicc = {
  titulo: 'Who has to report your packaging in Spain?',
  intro: "Nine questions, under two minutes. If you don't know an answer, choose \"I don't know\".",
  q: {
    situacion: 'Where are you now?',
    establecimiento: 'Where is your company established?',
    canal: 'How do you sell in Spain?',
    receptor: 'Who receives the goods in Spain?',
    distribuidor: 'Does a distributor or importer established in Spain buy and resell your products?',
    tipo: 'What type of packaging do you place on the market?',
    volumen: 'How much packaging, by weight, do you place on the Spanish market each year?',
    env: 'Do you already have a Spanish ENV registration number?',
    plazo: 'Have you been given a deadline?',
  },
  ayuda: {
    tipo: 'Household: packaging that ends up with consumers. Commercial and industrial: packaging that stays in shops, sites, factories or warehouses.',
    volumen: 'An estimate is fine. Include shipping boxes and fillers, not just product packaging.',
    env: 'The number in the Spanish Producer Register, formatted ENV/year/number.',
  },
  o: {
    situacion: { empiezo: 'We are starting to sell, or a marketplace asks for the number', 'ya-vendo': 'We already sell and do not know who reports', registrado: 'We are registered (annual report, change of representative or past years)' },
    establecimiento: { espana: 'In Spain', ue: 'In another EU country, no establishment in Spain', 'fuera-ue': 'Outside the EU' },
    canal: { marketplace: 'Marketplace (Amazon, Zalando, Leroy Merlin…)', web: 'Our own online shop', b2b: 'Sales to businesses or a distributor', varios: 'Several channels' },
    receptor: { consumidor: 'The end consumer', empresa: 'A business customer or distributor', almacen: 'Our own warehouse or the marketplace warehouse in Spain' },
    distribuidor: { si: 'Yes', no: 'No' },
    tipo: { domestico: 'Household', comercial: 'Commercial or industrial', ambos: 'Both' },
    volumen: { 'menos-100kg': 'Under 100 kg', 'hasta-1500kg': '100 kg to 1.5 t', 'hasta-15t': '1.5 t to 15 t', 'mas-15t': 'Over 15 t' },
    env: { si: 'Yes', no: 'No' },
    plazo: { marketplace: 'Yes, the marketplace', administracion: 'Yes, a request from the Spanish authorities', no: 'No' },
  },
  res: {
    'otro-operador': {
      titulo: 'Another operator probably reports',
      texto: 'When a distributor or importer established in Spain buys your products and places them on the Spanish market, it may be the one that has to register and report that packaging. It depends on who is the packer, where the goods are delivered and what the contract says. If nobody is clear about it, the obligation can fall on your customer, and that usually ends in a claim.',
      siguiente: 'Initial review: we check who the producer is in your supply chain and which registration number must appear on invoices.',
    },
    propia: {
      titulo: 'Your company registers itself',
      texto: 'A company established in Spain that places packaging on the Spanish market registers directly in the Producer Register, with no authorised representative. What remains is confirming the packaging category, the collective scheme to join and what to report each year.',
      siguiente: 'Initial review and, where applicable, coordination of the registration and the first report.',
    },
    alta: {
      titulo: 'You probably need an authorised representative and a registration',
      texto: 'A company with no establishment in Spain that places packaging on the Spanish market has to appoint an authorised representative established in Spain. That representative registers it in the Producer Register and files the annual information. Without an ENV number, the marketplace may block your sales and your Spanish customer may end up answering for you.',
      siguiente: 'We review your case, confirm the packaging category and coordinate the file: Spanish tax ID, collective scheme, registration and the documents your marketplace asks for.',
    },
    gestion: {
      titulo: 'You are registered: the annual cycle is what remains',
      texto: 'With an ENV number, each year you report the packaging placed on the market in the previous year, before 31 March, and keep the register and representative details up to date. The definition of producer changed in August 2026, so check which period you have to report.',
      siguiente: 'Review of the annual report, the change of representative or past years.',
    },
    regularizacion: {
      titulo: 'There is an official request or a missing year',
      texto: 'If the authorities have asked for information or years are missing, first put each year\'s data in order and reply within the deadline. Failing to report on time is an administrative infringement in Spain.',
      siguiente: 'Regularisation or reply to the request: we review the letter, the data available and what should be filed.',
    },
    manual: {
      titulo: 'We need to look at your case',
      texto: 'With these answers we cannot tell who holds the obligation, which is common: many companies do not know what their contracts say or what their distributor has done. Two or three more facts are usually enough.',
      siguiente: 'Initial review: we ask only for what is needed and tell you which obligation you have, if any.',
    },
  },
  whatsapp: 'Hello, we sell in Spain and would like to know who has to report our packaging.',
};

const FR: Dicc = {
  titulo: 'Qui doit déclarer vos emballages en Espagne ?',
  intro: 'Neuf questions, moins de deux minutes. Si vous ne connaissez pas une réponse, choisissez « Je ne sais pas ».',
  q: {
    situacion: 'Où en êtes-vous ?',
    establecimiento: 'Où votre entreprise est-elle établie ?',
    canal: 'Comment vendez-vous en Espagne ?',
    receptor: 'Qui reçoit les produits en Espagne ?',
    distribuidor: 'Un distributeur ou importateur établi en Espagne achète-t-il vos produits pour les revendre ?',
    tipo: "Quel type d'emballages mettez-vous sur le marché ?",
    volumen: "Quel poids d'emballages mettez-vous sur le marché espagnol chaque année ?",
    env: "Avez-vous déjà un numéro d'enregistrement ENV en Espagne ?",
    plazo: 'Vous a-t-on fixé un délai ?',
  },
  ayuda: {
    tipo: 'Ménagers : ceux qui finissent chez le consommateur. Commerciaux et industriels : ceux qui restent en magasin, sur chantier, en usine ou en entrepôt.',
    volumen: "Une estimation suffit. Comptez le carton d'expédition et le calage, pas seulement l'emballage du produit.",
    env: "Le numéro du registre espagnol des producteurs, au format ENV/année/numéro.",
  },
  o: {
    situacion: { empiezo: 'Nous commençons à vendre, ou une marketplace demande le numéro', 'ya-vendo': 'Nous vendons déjà et ne savons pas qui déclare', registrado: 'Nous sommes enregistrés (déclaration annuelle, changement de mandataire ou années passées)' },
    establecimiento: { espana: 'En Espagne', ue: "Dans un autre pays de l'UE, sans établissement en Espagne", 'fuera-ue': "Hors de l'UE" },
    canal: { marketplace: 'Marketplace (Amazon, Zalando, Leroy Merlin…)', web: 'Notre propre boutique en ligne', b2b: 'Vente à des entreprises ou à un distributeur', varios: 'Plusieurs canaux' },
    receptor: { consumidor: 'Le consommateur final', empresa: 'Une entreprise cliente ou un distributeur', almacen: 'Notre entrepôt ou celui de la marketplace en Espagne' },
    distribuidor: { si: 'Oui', no: 'Non' },
    tipo: { domestico: 'Ménagers', comercial: 'Commerciaux ou industriels', ambos: 'Les deux' },
    volumen: { 'menos-100kg': 'Moins de 100 kg', 'hasta-1500kg': 'De 100 kg à 1,5 t', 'hasta-15t': 'De 1,5 à 15 t', 'mas-15t': 'Plus de 15 t' },
    env: { si: 'Oui', no: 'Non' },
    plazo: { marketplace: 'Oui, la marketplace', administracion: "Oui, une demande de l'administration espagnole", no: 'Non' },
  },
  res: {
    'otro-operador': {
      titulo: 'Un autre opérateur déclare probablement',
      texto: "Lorsqu'un distributeur ou importateur établi en Espagne achète vos produits et les met sur le marché espagnol, c'est peut-être à lui de s'enregistrer et de déclarer ces emballages. Tout dépend de qui est l'emballeur, du lieu de livraison et du contrat. Si personne ne le sait, l'obligation peut retomber sur votre client, et cela finit souvent en réclamation.",
      siguiente: "Examen initial : nous vérifions qui est le producteur dans votre chaîne et quel numéro d'enregistrement doit figurer sur les factures.",
    },
    propia: {
      titulo: "Votre entreprise s'enregistre elle-même",
      texto: "Une entreprise établie en Espagne qui met des emballages sur le marché espagnol s'inscrit directement au registre des producteurs, sans mandataire. Il reste à confirmer la catégorie d'emballages, l'éco-organisme à rejoindre et ce qu'il faut déclarer chaque année.",
      siguiente: "Examen initial et, le cas échéant, coordination de l'inscription et de la première déclaration.",
    },
    alta: {
      titulo: 'Il vous faut probablement un mandataire et une inscription',
      texto: "Une entreprise sans établissement en Espagne qui met des emballages sur le marché espagnol doit désigner un représentant autorisé établi en Espagne. Ce mandataire l'inscrit au registre des producteurs et transmet les informations annuelles. Sans numéro ENV, la marketplace peut bloquer vos ventes et votre client espagnol peut finir par répondre à votre place.",
      siguiente: "Nous examinons votre cas, confirmons la catégorie d'emballages et coordonnons le dossier : NIF espagnol, éco-organisme, inscription et documents demandés par la marketplace.",
    },
    gestion: {
      titulo: 'Vous êtes inscrits : reste le suivi annuel',
      texto: "Avec un numéro ENV, vous déclarez chaque année, avant le 31 mars, les emballages mis sur le marché l'année précédente, et vous tenez à jour les données du registre et du mandataire. La définition du producteur a changé en août 2026 : vérifiez la période à déclarer.",
      siguiente: 'Examen de la déclaration annuelle, du changement de mandataire ou des années passées.',
    },
    regularizacion: {
      titulo: "Il y a une demande de l'administration ou une année manquante",
      texto: "Si l'administration vous a demandé des informations ou si des années manquent, il faut d'abord reconstituer les données de chaque exercice et répondre dans le délai. Ne pas déclarer à temps est une infraction administrative en Espagne.",
      siguiente: 'Régularisation ou réponse à la demande : nous examinons le courrier, les données disponibles et ce qu\'il convient de déposer.',
    },
    manual: {
      titulo: 'Nous devons examiner votre cas',
      texto: "Avec ces réponses, nous ne pouvons pas dire qui porte l'obligation, et c'est fréquent : beaucoup d'entreprises ignorent ce que prévoient leurs contrats ou ce qu'a fait leur distributeur. Deux ou trois informations de plus suffisent en général.",
      siguiente: "Examen initial : nous demandons le strict nécessaire et vous disons quelle obligation vous avez, s'il y en a une.",
    },
  },
  whatsapp: 'Bonjour, nous vendons en Espagne et voulons savoir qui doit déclarer nos emballages.',
};

const DICC: Record<Idioma, Dicc> = { es: ES, en: EN, fr: FR };

export function embudoEnvases(lang: Idioma): Embudo {
  const d = DICC[lang];
  return {
    id: `envases-${lang}`,
    lang,
    area: 'mercantil',
    titulo: d.titulo,
    intro: d.intro,
    preguntas: Object.entries(ORDEN).map(([id, ops]) => ({
      id,
      texto: d.q[id]!,
      ayuda: d.ayuda[id],
      opciones: ops.map((o): Opcion => ({ id: o, label: d.o[id]![o]! })),
    })),
    reglas: REGLAS,
    abiertasManual: 5,
    resultados: d.res,
    whatsapp: d.whatsapp,
  };
}
