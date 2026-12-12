import Link from 'next/link';
import { DEFENSA, ENLACE_DEUDA_PREVIA, ETIQUETAS_APROBACION, PRECIO, TEXTO_DEUDA_PREVIA, pendientes } from '@/lib/defensa-propietario';
import { modoCobro } from '@/lib/pagos/cobro';
import { BotonContratar } from './BotonContratar';
import { LineIcon } from './Icon';

// Piezas comunes de «Defensa al Propietario» (página comercial, contratación e inmobiliarias).

/**
 * A dónde lleva «Contratar». Con el cobro apagado (la web publicada hasta su aprobación), al formulario de contacto con
 * el plan preelegido: es un camino real, sin botones que acaben en un error. Con el cobro en pruebas o real, a la
 * contratación online. Se decide en el build, con las mismas variables que usa el servidor.
 */
export const enlaceContratar = () =>
  modoCobro() === 'apagado' ? `/contacto/?servicio=${DEFENSA.servicio}` : DEFENSA.rutas.contratar;

/** Aviso solo de la previsualización: qué falta aprobar y en qué modo está el cobro. */
export function AvisoPreviaDefensa() {
  if (process.env.SITE_INDEXABLE === 'true') return null;
  const modo = modoCobro();
  const faltan = pendientes();
  return (
    <div className="revision-pendiente" role="note">
      <div className="wrap">
        <strong>Previsualización de Defensa al Propietario.</strong>{' '}
        {modo === 'pruebas'
          ? 'La contratación está en MODO PRUEBAS con Stripe: ningún pago es real.'
          : 'La contratación online está apagada: «Contratar» lleva al formulario de contacto.'}
        {faltan.length > 0 && <> Pendiente de aprobación: {faltan.map((f) => ETIQUETAS_APROBACION[f].toLowerCase()).join('; ')}.</>} Este aviso solo
        aparece en la previsualización.
      </div>
    </div>
  );
}

/** Precio con los dos importes juntos y el botón de contratar. `ubicacion` alimenta la medición. */
export function BloquePrecio({ ubicacion, deuda = true }: { ubicacion: string; deuda?: boolean }) {
  const href = enlaceContratar();
  const online = href === DEFENSA.rutas.contratar;
  return (
    <div className="plan-precio">
      <p className="plan-precio__importe">
        <strong>{PRECIO.mensual}</strong>
        <span> al mes por vivienda, IVA incluido</span>
      </p>
      <p className="plan-precio__anual">
        {PRECIO.anual} el primer año <span className="muted">(12 cuotas mensuales, compromiso anual)</span>
      </p>
      <div className="actions">
        <BotonContratar className="btn btn--red" href={href} servicio={DEFENSA.servicio} ubicacion={ubicacion}>
          Contratar {DEFENSA.nombre} <LineIcon name="flecha" />
        </BotonContratar>
        {deuda && (
          <Link className="btn btn--ghost" href={ENLACE_DEUDA_PREVIA}>
            {TEXTO_DEUDA_PREVIA}
          </Link>
        )}
      </div>
      <p className="small muted plan-precio__nota">
        {online
          ? 'Contratación online en dos minutos. Antes de pagar verás el resumen completo y las condiciones.'
          : 'Déjanos tus datos y te llamamos para explicarte el plan y darte de alta.'}
      </p>
    </div>
  );
}
