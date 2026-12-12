import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { DEFENSA, PRECIO } from '@/lib/defensa-propietario';
import { modoCobro } from '@/lib/pagos/cobro';
import { estadoContratacion, type EstadoContratacion } from '@/lib/pagos/alta';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { EsperaConfirmacion, MedirAlta } from '@/components/ConfirmacionAlta';

// Vuelta desde Stripe Checkout. Esta página NO da de alta a nadie: solo consulta el estado que ha fijado el aviso
// firmado de Stripe (webhook). Mientras llega, espera y se actualiza sola.
export const dynamic = 'force-dynamic';

export const metadata = buildMetadata({ title: `Alta en ${DEFENSA.nombre}`, description: `Confirmación del alta en ${DEFENSA.nombre}.`, path: DEFENSA.rutas.confirmacion, noindex: true });

export default async function ConfirmacionPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (modoCobro() === 'apagado') notFound();
  const sesion = String((await searchParams).sesion ?? '');
  let estado: EstadoContratacion = null;
  let fallo = false;
  try {
    estado = await estadoContratacion(sesion);
  } catch (e) {
    fallo = true;
    console.error(`confirmación: no se pudo consultar el estado: ${(e as Error).message.slice(0, 120)}`);
  }

  return (
    <div className="service-page defensa">
      <section className="page-head">
        <div className="wrap">
          <Breadcrumbs items={[{ label: DEFENSA.nombre, href: DEFENSA.rutas.pagina }, { label: 'Confirmación' }]} />
          {estado?.estado === 'confirmada' ? (
            <div className="form-ok" role="status">
              <MedirAlta referencia={estado.referencia} />
              <h1>Alta confirmada</h1>
              <p className="lede">
                {estado.modo === 'pruebas' && <strong>Prueba: no se ha cobrado nada. </strong>}
                Hemos recibido el pago y tu alta en {DEFENSA.nombre} ya está activa. Referencia: <strong>{estado.referencia}</strong>.
              </p>
              <p>
                Has contratado el plan anual a {PRECIO.mensual} al mes, IVA incluido ({PRECIO.anual} el primer año). Te hemos enviado un correo con las
                condiciones aceptadas, el importe y el siguiente paso.
              </p>
              <h2>Siguiente paso</h2>
              <p>
                Abre el enlace del correo para activar tu acceso al área de clientes y sube el contrato de alquiler (o el borrador), la escritura o nota
                simple y tu DNI. Cuando los recibamos, te llamaremos para empezar.
              </p>
              <p>
                <Link className="btn btn--red" href="/entrar/">
                  Ir al área de clientes
                </Link>
              </p>
            </div>
          ) : estado?.estado === 'iniciada' ? (
            <EsperaConfirmacion />
          ) : estado?.estado === 'caducada' ? (
            <>
              <h1>El pago no se completó</h1>
              <p className="lede">La sesión de pago caducó y no se ha cobrado nada.</p>
              <p>
                <Link className="btn btn--red" href={DEFENSA.rutas.contratar}>
                  Volver a intentarlo
                </Link>
              </p>
            </>
          ) : (
            <>
              <h1>No encontramos esta contratación</h1>
              <p className="lede">
                {fallo ? 'Ahora mismo no podemos comprobar el estado del pago.' : 'El enlace no corresponde a ninguna contratación.'} Si has pagado,
                recibirás un correo de confirmación. Si no te llega, escríbenos a <a href={`mailto:${site.email}`}>{site.email}</a> o llama al{' '}
                <a href={`tel:${site.phoneIntl}`}>{site.phone}</a>.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
