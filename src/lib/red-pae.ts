// Distintivo oficial de la Red PAE (Puntos de Atención al Emprendimiento). APAGADO hasta confirmar el alta.
//
// La consulta del directorio oficial de la Red PAE del 9 de diciembre de 2026 no encontró el punto en la provincia de Valencia.
// Hasta que el punto figure en el directorio con su titular, la web no muestra el distintivo ni dice que el despacho sea PAE.
//
// Para activarlo, cuando el punto figure en el directorio:
//   npm run red-pae:activar -- --ficha <URL de la ficha oficial del punto> --titular "<titular registrado>"
// El script rellena este archivo y copia el logotipo original (fotos/marcas/red-pae.png) a public/marcas/.
// La comprobación del sitio (qa:site) falla si el logotipo se publica con el bloque apagado o falta con el bloque encendido.
// Sin alias de importación: lo cargan las comprobaciones y los scripts con Node.

export type RedPaeConfig = {
  /** true solo cuando el punto figura en el directorio oficial */
  activo: boolean;
  /** Ficha oficial del punto en el directorio de la Red PAE */
  fichaUrl: string;
  /** Titular registrado en la ficha, tal como figura */
  titular: string;
  /** Fecha (AAAA-MM-DD) en que se comprobó la ficha */
  comprobado: string;
};

export const RED_PAE: RedPaeConfig = {
  activo: false,
  fichaUrl: '',
  titular: '',
  comprobado: '',
};

/** Ruta pública del logotipo original de la Red PAE (solo existe con el bloque activo) */
export const RED_PAE_LOGO = '/marcas/red-pae.png';

/** Titular que se identifica expresamente si coincide con el registrado */
export const TITULAR_DESPACHO = 'Juan José Farinós Ibáñez';

export type RedPaeVista = {
  sello: string;
  titular: string | null;
  gratuidad: string;
  enlace: { label: string; href: string };
};

const normaliza = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase();

/** Textos del bloque. null mientras el punto no esté confirmado (bloque oculto). */
export function redPaeVista(c: RedPaeConfig = RED_PAE): RedPaeVista | null {
  if (!c.activo || !/^https:\/\//.test(c.fichaUrl)) return null;
  const titular = c.titular.trim();
  return {
    sello: 'Punto de Atención al Emprendimiento · Tramitación vía CIRCE',
    titular: !titular
      ? null
      : normaliza(titular) === normaliza(TITULAR_DESPACHO)
        ? `Titular del punto: ${TITULAR_DESPACHO}, abogado del despacho.`
        : `Titular del punto: ${titular}.`,
    gratuidad:
      'Como Punto de Atención al Emprendimiento, la tramitación del Documento Único Electrónico (DUE) por CIRCE es gratuita. Los servicios adicionales de asesoramiento se presupuestan por separado.',
    enlace: { label: 'Consultar en la Red PAE', href: c.fichaUrl },
  };
}
