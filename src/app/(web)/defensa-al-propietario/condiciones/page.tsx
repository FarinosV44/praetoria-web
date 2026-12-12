import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { APARTE, DEFENSA, DESISTIMIENTO, INCLUYE, NO_ES, PRECIO, RENOVACION_BAJA, euros } from '@/lib/defensa-propietario';
import { AvisoPreviaDefensa } from '@/components/DefensaPropietario';
import { Breadcrumbs } from '@/components/Breadcrumbs';

// Condiciones de contratación del plan. La versión que acepta el cliente queda registrada con su alta.
export const metadata = buildMetadata({
  title: `Condiciones de ${DEFENSA.nombre}`,
  description: `Condiciones de contratación del plan anual ${DEFENSA.nombre}: precio, duración, servicios incluidos, lo que va aparte, renovación, baja y desistimiento.`,
  path: DEFENSA.rutas.condiciones,
});

const previa = () => process.env.SITE_INDEXABLE !== 'true';

export default function CondicionesPage() {
  const tarifa = DEFENSA.tarifaDemandaCent;
  const renovacion = DEFENSA.aprobaciones.renovacionBaja || previa();
  return (
    <div className="legal-page defensa">
      <AvisoPreviaDefensa />
      <section className="page-head">
        <div className="wrap">
          <Breadcrumbs items={[{ label: DEFENSA.nombre, href: DEFENSA.rutas.pagina }, { label: 'Condiciones' }]} />
          <h1>Condiciones de {DEFENSA.nombre}</h1>
          <p className="lede">Versión {DEFENSA.condicionesVersion}. Es la que aceptas al contratar y la que te enviamos con la confirmación del alta.</p>
        </div>
      </section>
      <section className="section section--tight">
        <div className="wrap prose">
          <h2>1. Quién presta el servicio</h2>
          <p>
            {site.legalName}, con CIF {site.cif} y domicilio en {site.address.street}, {site.address.postalCode} {site.address.locality} ({site.address.region}),
            que actúa con la marca {site.name}. Correo: <a href={`mailto:${site.email}`}>{site.email}</a>. Teléfono: {site.phone}. Los servicios los presta un
            abogado colegiado del despacho.
          </p>

          <h2>2. Qué es el plan</h2>
          <p>
            {DEFENSA.nombre} es un plan anual de servicios jurídicos para propietarios particulares que van a alquilar o ya alquilan una vivienda como
            residencia habitual del inquilino. Cada plan corresponde a una vivienda.
          </p>
          <p>{NO_ES} El despacho no garantiza el cobro de la deuda, la recuperación de la vivienda ni ningún resultado concreto.</p>

          <h2>3. Precio, pago y duración</h2>
          <ul>
            <li>
              {PRECIO.mensual} al mes por vivienda, IVA incluido. Total del primer año: {PRECIO.anual}, IVA incluido.
            </li>
            <li>La cuota se cobra cada mes a través de la pasarela de pago de Stripe. El primer cobro se hace al contratar.</li>
            <li>El plan dura {DEFENSA.meses} meses desde el alta. Es un compromiso anual con pago mensual.</li>
          </ul>

          <h2>4. Qué incluye la cuota en cada año de plan</h2>
          <ul>
            {INCLUYE.map((i) => (
              <li key={i.titulo}>
                <strong>{i.titulo}.</strong> {i.texto}
              </li>
            ))}
          </ul>
          <p>
            La reclamación incluida se aplica a impagos de rentas que empiecen después de la fecha de alta. La documentación necesaria se aporta a través
            del área privada de clientes.
          </p>

          <h2>5. Qué va aparte</h2>
          <ul>
            {APARTE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>
            Precio fijo de abonado de la demanda:{' '}
            {tarifa !== null ? (
              <strong>{euros(tarifa)}, IVA incluido.</strong>
            ) : previa() ? (
              <strong>pendiente de aprobación (no se muestra ningún importe hasta que el despacho lo fije).</strong>
            ) : (
              'se comunica por escrito antes de presentar la demanda.'
            )}{' '}
            Ese precio comprende el estudio final, la redacción y la presentación de una demanda estándar de desahucio por impago y, cuando corresponda, de
            reclamación de rentas. No incluye procurador, oposición, vista, lanzamiento, ejecución ni recursos, que se presupuestan antes de cada fase.
          </p>

          <h2>6. Renovación y baja</h2>
          {renovacion ? (
            <>
              {!DEFENSA.aprobaciones.renovacionBaja && (
                <p className="aviso-pendiente" role="note">
                  <strong>Propuesta pendiente de aprobación</strong> (solo visible en la previsualización).
                </p>
              )}
              <ul>
                {RENOVACION_BAJA.propuesta.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>{RENOVACION_BAJA.publicable}</p>
          )}

          <h2>7. Derecho de desistimiento</h2>
          <ul>
            {DESISTIMIENTO.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3>Modelo de formulario de desistimiento</h3>
          <p>(Solo debes rellenarlo y enviarlo si quieres desistir del contrato.)</p>
          <blockquote>
            <p>
              A la atención de {site.legalName}, {site.address.street}, {site.address.postalCode} {site.address.locality}, {site.email}:
            </p>
            <p>Por la presente le comunico que desisto de mi contrato del plan {DEFENSA.nombre}.</p>
            <p>Contratado el: ____ · Nombre del consumidor: ____ · Domicilio del consumidor: ____</p>
            <p>Firma (solo si el formulario se presenta en papel) · Fecha: ____</p>
          </blockquote>

          <h2>8. Datos personales</h2>
          <p>
            Tratamos tus datos para prestarte el servicio contratado y cumplir nuestras obligaciones legales. Más información en la{' '}
            <Link href="/politica-de-privacidad/">política de privacidad</Link>.
          </p>

          <p className="small muted">
            Normas aplicables: texto refundido de la Ley General para la Defensa de los Consumidores y Usuarios (contratación a distancia, arts. 92 a 108),
            Ley de Arrendamientos Urbanos, Ley de Enjuiciamiento Civil y Ley Orgánica 1/2025.
          </p>
        </div>
      </section>
    </div>
  );
}
