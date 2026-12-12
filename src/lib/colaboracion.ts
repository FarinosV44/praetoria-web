// Solicitudes de colaboración de inmobiliarias y administradores de fincas (Defensa al Propietario).
// Se reciben aparte de las consultas de particulares: otro formulario, otro asunto y otra etiqueta en el correo y en la copia.
// Mismas reglas en el navegador y en el servidor. Sin dependencias del marco.
import { limpia } from './consulta.ts';

export const VOLUMENES = [
  { id: 'hasta-10', label: 'Hasta 10 alquileres al año' },
  { id: '11-50', label: 'De 11 a 50' },
  { id: '51-200', label: 'De 51 a 200' },
  { id: 'mas-200', label: 'Más de 200' },
] as const;

export const TIPOS_COLABORADOR = [
  { id: 'inmobiliaria', label: 'Inmobiliaria o agencia' },
  { id: 'administrador', label: 'Administrador de fincas' },
] as const;

export type DatosColaboracion = { id: string; nombre: string; agencia: string; tipo: string; provincia: string; email: string; volumen: string; privacidad: boolean; origen: string };
export type ErroresColaboracion = Partial<Record<'nombre' | 'agencia' | 'tipo' | 'provincia' | 'email' | 'volumen' | 'privacidad', string>>;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
/** Correo profesional: no se aceptan los buzones gratuitos más comunes */
const GRATUITOS = /@(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|aol|gmx|proton|protonmail)\.[a-z.]+$/i;

export function validarColaboracion(raw: Record<string, unknown>): { ok: true; data: DatosColaboracion } | { ok: false; errores: ErroresColaboracion } {
  const d: DatosColaboracion = {
    id: limpia(raw.id).slice(0, 64),
    nombre: limpia(raw.nombre).replace(/\s+/g, ' '),
    agencia: limpia(raw.agencia).replace(/\s+/g, ' '),
    tipo: limpia(raw.tipo),
    provincia: limpia(raw.provincia).replace(/\s+/g, ' '),
    email: limpia(raw.email).toLowerCase(),
    volumen: limpia(raw.volumen),
    privacidad: raw.privacidad === true || raw.privacidad === 'on' || raw.privacidad === 'true',
    origen: /^\/[a-z0-9/_-]{0,120}$/.test(limpia(raw.origen)) ? limpia(raw.origen) : '',
  };
  const e: ErroresColaboracion = {};
  if (d.nombre.length < 2 || d.nombre.length > 100) e.nombre = 'Escribe tu nombre.';
  if (d.agencia.length < 2 || d.agencia.length > 120) e.agencia = 'Escribe el nombre de la agencia o del despacho de administración.';
  if (!TIPOS_COLABORADOR.some((t) => t.id === d.tipo)) e.tipo = 'Elige si eres inmobiliaria o administrador de fincas.';
  if (d.provincia.length < 2 || d.provincia.length > 60) e.provincia = 'Indica la provincia en la que trabajas.';
  if (!EMAIL.test(d.email) || d.email.length > 254) e.email = 'Escribe un correo válido.';
  else if (GRATUITOS.test(d.email)) e.email = 'Usa el correo profesional de la agencia o del despacho.';
  if (!VOLUMENES.some((v) => v.id === d.volumen)) e.volumen = 'Elige el volumen aproximado de alquileres.';
  if (!d.privacidad) e.privacidad = 'Para enviar la solicitud tienes que aceptar la política de privacidad.';
  return Object.keys(e).length ? { ok: false, errores: e } : { ok: true, data: d };
}
