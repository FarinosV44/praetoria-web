// Datos del alta en «Defensa al Propietario»: solo los imprescindibles para contratar y llamarte.
// La documentación (contrato, escritura, DNI…) NO se pide aquí: se sube después del alta en el área de clientes.
// Mismas reglas en el navegador y en el servidor. Sin dependencias del marco.
import { DEFENSA } from '../defensa-propietario.ts';
import { limpia } from '../consulta.ts';

export const SITUACIONES = [
  { id: 'por_alquilar', label: 'Voy a alquilarla (aún no he firmado el contrato)' },
  { id: 'alquilada', label: 'Ya está alquilada (tengo un contrato firmado)' },
] as const;
export type Situacion = (typeof SITUACIONES)[number]['id'];

export type DatosAlta = {
  nombre: string;
  email: string;
  telefono: string;
  localidad: string;
  situacion: Situacion | '';
  /** Solo si ya está alquilada: «si» desvía a un encargo aparte */
  deuda: 'si' | 'no' | '';
  condiciones: boolean;
  privacidad: boolean;
  inicioInmediato: boolean;
  version: string;
};

export type ErroresAlta = Partial<Record<keyof DatosAlta, string>>;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const marcado = (v: unknown) => v === true || v === 'on' || v === 'true' || v === '1';

export function normalizarAlta(raw: Record<string, unknown>): DatosAlta {
  const situacion = limpia(raw.situacion);
  const deuda = limpia(raw.deuda);
  return {
    nombre: limpia(raw.nombre).replace(/\s+/g, ' '),
    email: limpia(raw.email).toLowerCase(),
    telefono: limpia(raw.telefono).replace(/[\s.-]/g, ''),
    localidad: limpia(raw.localidad).replace(/\s+/g, ' '),
    situacion: SITUACIONES.some((s) => s.id === situacion) ? (situacion as Situacion) : '',
    deuda: deuda === 'si' || deuda === 'no' ? deuda : '',
    condiciones: marcado(raw.condiciones),
    privacidad: marcado(raw.privacidad),
    inicioInmediato: marcado(raw.inicioInmediato),
    version: limpia(raw.version),
  };
}

export function validarAlta(raw: Record<string, unknown>): { datos: DatosAlta; errores: ErroresAlta } {
  const d = normalizarAlta(raw);
  const e: ErroresAlta = {};
  if (d.nombre.length < 2 || d.nombre.length > 120) e.nombre = 'Escribe tu nombre y apellidos.';
  if (!EMAIL.test(d.email) || d.email.length > 254) e.email = 'Escribe un correo válido: te enviaremos ahí la confirmación y el acceso al área de clientes.';
  if (d.telefono && !/^\+?[0-9]{9,15}$/.test(d.telefono)) e.telefono = 'El teléfono debe tener entre 9 y 15 cifras.';
  if (d.localidad.length < 2 || d.localidad.length > 120) e.localidad = 'Indica la localidad de la vivienda.';
  if (!d.situacion) e.situacion = 'Elige si vas a alquilar la vivienda o si ya está alquilada.';
  if (d.situacion === 'alquilada' && !d.deuda) e.deuda = 'Indica si el inquilino te debe ya alguna renta.';
  if (d.situacion === 'alquilada' && d.deuda === 'si')
    e.deuda = 'Este plan es para impagos posteriores al alta. Para una deuda que ya existe, consúltanos el caso como encargo aparte.';
  if (!d.condiciones) e.condiciones = 'Para contratar tienes que aceptar las condiciones del plan.';
  if (!d.privacidad) e.privacidad = 'Para contratar tienes que aceptar la política de privacidad.';
  if (d.version !== DEFENSA.condicionesVersion) e.version = 'Las condiciones han cambiado desde que abriste la página. Recárgala para ver la versión vigente.';
  return { datos: d, errores: e };
}
