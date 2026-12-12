// Medición de embudos (#9). Eventos a Google Analytics (el gtag que carga CookieConsent) SOLO con consentimiento.
// Sin consentimiento o sin GA configurado, todo es una operación vacía: la web y las consultas funcionan igual.
//
// Nunca se envían datos personales: los parámetros pasan por una lista cerrada de claves y valores cortos
// con caracteres seguros (ids, rutas, slugs). Nombre, correo, teléfono o mensaje no tienen clave posible.
import { analiticaPermitida } from './consentimiento.ts';

export const EVENTOS = [
  'service_view', 'cta_click', 'whatsapp_click', 'phone_click', 'form_start', 'form_success', 'page_context', 'scroll_depth', 'outbound_click', 'tool_start',
  // Ampliación: errores de formulario, más clics, tiempo de lectura, rendimiento real y señales de interés
  'form_error', 'email_click', 'file_download', 'internal_click', 'time_on_page', 'text_copy', 'page_print', 'web_vitals', 'not_found', 'consent_granted',
] as const;
/** Defensa al Propietario: clic en contratar, inicio del pago, alta confirmada y solicitud de colaboración de agencias.
 *  Solo como tipo, para no añadir nada al JavaScript común de todas las páginas. */
export type EventoDefensa = 'contratar_click' | 'begin_checkout' | 'alta_confirmada' | 'colaboracion_success';
export type Evento = (typeof EVENTOS)[number] | EventoDefensa;

const CLAVES = ['area', 'servicio', 'tipo_pagina', 'ubicacion', 'destino', 'landing', 'origen', 'categoria', 'profundidad', 'herramienta', 'tipo', 'campo', 'tiempo', 'metrica', 'valoracion', 'formato'] as const;
type Clave = (typeof CLAVES)[number];
/** `value` es la métrica numérica estándar de GA (p. ej. milisegundos de un Web Vital): solo números finitos */
export type Parametros = Partial<Record<Clave, string | undefined>> & { value?: number };

const VALOR = /^[a-z0-9/][a-z0-9_\-/.]{0,119}$/;

/** Solo claves permitidas y valores seguros (minúsculas, sin espacios, @, ? ni =) */
export function limpiarParametros(p: Record<string, unknown>): Parametros {
  const out: Parametros = {};
  for (const k of CLAVES) {
    const v = typeof p[k] === 'string' ? (p[k] as string).toLowerCase() : '';
    if (v && VALOR.test(v)) out[k] = v;
  }
  if (typeof p.value === 'number' && Number.isFinite(p.value)) out.value = Math.round(p.value * 1000) / 1000;
  return out;
}

export const PROFUNDIDADES = [25, 50, 75, 100];

/** Umbrales de desplazamiento alcanzados por primera vez; los anota en `vistas` para no repetirlos. */
export function profundidadesNuevas(porcentaje: number, vistas: Set<number>): number[] {
  const nuevas = PROFUNDIDADES.filter((p) => porcentaje >= p && !vistas.has(p));
  nuevas.forEach((p) => vistas.add(p));
  return nuevas;
}

const LEGALES = ['/aviso-legal/', '/politica-de-privacidad/', '/politica-de-cookies/'];

/** Tipo de página por su ruta. Las áreas, los servicios y los artículos se reconocen antes, con sus propios datos. */
export const TIEMPOS = [15, 30, 60, 120, 300];

/** Segundos de lectura (con la pestaña visible) alcanzados por primera vez; los anota en `vistos`. */
export function tiemposNuevos(segundos: number, vistos: Set<number>): number[] {
  const nuevos = TIEMPOS.filter((t) => segundos >= t && !vistos.has(t));
  nuevos.forEach((t) => vistos.add(t));
  return nuevos;
}

const DESCARGAS = /.(pdf|docx?|xlsx?|odt|ods|csv|zip|pptx?|txt|rtf)$/i;

/** Formato de un enlace de descarga (pdf, docx…) o null si no es un archivo */
export function formatoDescarga(href: string): string | null {
  const ruta = href.split(/[?#]/)[0] ?? '';
  return DESCARGAS.exec(ruta)?.[1]?.toLowerCase() ?? null;
}

export function tipoDePagina(path: string): string {
  if (path === '/') return 'portada';
  if (path.startsWith('/blog/')) return 'blog';
  if (path === '/contacto/' || path === '/que-me-llame-un-abogado/') return 'contacto';
  return LEGALES.includes(path) ? 'legal' : 'otra';
}

export function medir(evento: Evento, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || !analiticaPermitida() || typeof window.gtag !== 'function') return;
  window.gtag('event', evento, limpiarParametros(params));
}
