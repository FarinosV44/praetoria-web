import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { APARTE, DEFENSA, DESISTIMIENTO, INCLUYE, NO_ES, PRECIO, RENOVACION_BAJA } from '@/lib/defensa-propietario';
import { modoCobro } from '@/lib/pagos/cobro';
import { AvisoPreviaDefensa } from '@/components/DefensaPropietario';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ContratarForm } from '@/components/ContratarForm';

// Contratación online. Se genera en cada petición: depende de la configuración de cobro del servidor.
// Con el cobro apagado no existe (404) y ningún enlace lleva aquí.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({
  title: `Contratar ${DEFENSA.nombre}`,
  description: `Alta en ${DEFENSA.nombre}: ${PRECIO.linea}.`,
  path: DEFENSA.rutas.contratar,
  noindex: true,
});

export default async function ContratarPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const modo = modoCobro();
  if (modo === 'apagado') notFound();
  const q = await searchParams;
  const cancelado = q.cancelado === '1';
  const renovacionAprobada = DEFENSA.aprobaciones.renovacionBaja;

  return (
    <div className="service-page defensa">
      <AvisoPreviaDefensa />
      <section className="page-head">
        <div className="wrap">
          <Breadcrumbs items={[{ label: DEFENSA.nombre, href: DEFENSA.rutas.pagina }, { label: 'Contratar' }]} />
          <h1>Contrata {DEFENSA.nombre}</h1>
          <p className="lede">Revisa el resumen, rellena tus datos y paga en la pasarela segura. Tu alta se activa cuando Stripe nos confirma el pago.</p>
          {modo === 'pruebas' && (
            <p className="aviso-pendiente" role="note">
              <strong>Modo pruebas.</strong> Usa una tarjeta de prueba de Stripe (por ejemplo, 4242 4242 4242 4242). No se cobra nada.
            </p>
          )}
          {cancelado && (
            <p className="aviso-pendiente" role="status">
              Has cancelado el pago y no se ha cobrado nada. Puedes volver a intentarlo cuando quieras.
            </p>
          )}
        </div>
      </section>

      <section className="section section--tight">
        <div className="wrap contratar-grid">
          <aside className="contratar-resumen" aria-labelledby="resumen-titulo">
            <h2 id="resumen-titulo">Resumen antes de pagar</h2>
            <dl className="contratar-datos">
              <div>
                <dt>Precio</dt>
                <dd>
                  {PRECIO.mensual} al mes por vivienda, IVA incluido
                </dd>
              </div>
              <div>
                <dt>Total del primer año</dt>
                <dd>{PRECIO.anual}, IVA incluido</dd>
              </div>
              <div>
                <dt>Periodicidad</dt>
                <dd>Cobro mensual con tarjeta u otro medio que admita la pasarela</dd>
              </div>
              <div>
                <dt>Duración</dt>
                <dd>{DEFENSA.meses} meses desde el alta (compromiso anual)</dd>
              </div>
            </dl>

            <h3>Qué incluye la cuota, por año</h3>
            <ul className="checks">
              {INCLUYE.map((i) => (
                <li key={i.titulo}>
                  <strong>{i.titulo}.</strong> {i.texto}
                </li>
              ))}
            </ul>
            <h3>Qué va aparte</h3>
            <ul className="checks">
              {APARTE.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="small">{NO_ES}</p>

            <h3>Renovación y baja</h3>
            {!renovacionAprobada && (
              <p className="aviso-pendiente" role="note">
                <strong>Propuesta pendiente de aprobación.</strong> Estas reglas aún no están aprobadas por el despacho.
              </p>
            )}
            <ul className="checks">
              {RENOVACION_BAJA.propuesta.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>

            <h3>Desistimiento</h3>
            <ul className="checks">
              {DESISTIMIENTO.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="small muted">
              Presta el servicio {site.legalName} (CIF {site.cif}), {site.name}, {site.address.street}, {site.address.postalCode} {site.address.locality}.
              Correo: {site.email}. Teléfono: {site.phone}. <Link href={DEFENSA.rutas.condiciones}>Condiciones completas</Link>.
            </p>
          </aside>

          <div className="contratar-form">
            <h2>Tus datos</h2>
            <p className="small muted">Solo lo imprescindible para darte de alta y llamarte. Nada de documentos todavía.</p>
            <ContratarForm />
          </div>
        </div>
      </section>
    </div>
  );
}
