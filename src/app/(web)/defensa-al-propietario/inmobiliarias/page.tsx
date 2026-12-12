import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import { getPost } from '@/lib/content';
import { ARTICULOS_DEFENSA, DEFENSA, INCLUYE, PRECIO } from '@/lib/defensa-propietario';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ColaboracionForm } from '@/components/ColaboracionForm';
import { LineIcon } from '@/components/Icon';

// Captación de inmobiliarias y administradores de fincas. Sin comisiones ni condiciones comerciales: no están aprobadas.
const TITULO = 'Inmobiliarias y administradores de fincas: contratos de alquiler revisados por un abogado';
const DESCRIPCION = 'Ofrece a tus propietarios un contrato de alquiler revisado por un abogado y una reclamación si el inquilino deja de pagar. El propietario contrata directamente con Praetoria.';

export const metadata = buildMetadata({ title: TITULO, description: DESCRIPCION, path: DEFENSA.rutas.inmobiliarias });

const PASOS = [
  { titulo: 'Presentas el servicio', texto: 'Cuando un propietario va a alquilar con vosotros, le explicas que puede tener el contrato revisado por un abogado y un plan por si deja de cobrar.' },
  { titulo: 'El propietario contrata con Praetoria', texto: 'Se da de alta directamente con el despacho. La relación profesional, el encargo y el pago son entre el propietario y Praetoria.' },
  { titulo: 'Nosotros nos ocupamos', texto: 'Redactamos o revisamos el contrato y, si surge un impago posterior al alta, hacemos las actuaciones incluidas en el plan.' },
] as const;

export default function InmobiliariasPage() {
  const guia = getPost(ARTICULOS_DEFENSA.inmobiliarias);
  return (
    <div className="service-page defensa">
      <section className="page-head area-head">
        <div className="wrap">
          <Breadcrumbs items={[{ label: DEFENSA.nombre, href: DEFENSA.rutas.pagina }, { label: 'Inmobiliarias y administradores de fincas' }]} />
          <div className="area-head__grid">
            <div className="area-head__texto">
              <p className="antetitulo">
                <LineIcon name="edificio" /> Para inmobiliarias y administradores de fincas
              </p>
              <h1>Ofrece a tus propietarios un contrato de alquiler revisado por un abogado</h1>
              <p className="lede">
                Tus clientes alquilan con un contrato preparado o revisado por un abogado y, si el inquilino deja de pagar, tienen a un despacho que reclama
                por ellos. Tú sigues ocupándote de la gestión del alquiler.
              </p>
              <div className="actions">
                <a className="btn btn--red" href="#colaborar">
                  Quiero colaborar con Praetoria <LineIcon name="flecha" />
                </a>
                <Link className="btn btn--ghost" href={DEFENSA.rutas.pagina}>
                  Ver el plan para propietarios
                </Link>
              </div>
            </div>
            <aside className="plan-card" aria-label="Qué contrata el propietario">
              <p className="plan-card__titulo">Lo que contrata el propietario</p>
              <ul className="checks">
                {INCLUYE.map((i) => (
                  <li key={i.titulo}>{i.titulo}</li>
                ))}
              </ul>
              <p className="small">{PRECIO.linea}.</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h-icono">
            <LineIcon name="estrategia" /> Cómo funciona
          </h2>
          <ol className="pae-pasos defensa-pasos">
            {PASOS.map((p, i) => (
              <li key={p.titulo}>
                <span className="pae-pasos__num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>
          <p className="small muted">
            Praetoria no gestiona alquileres ni sustituye a la agencia: el despacho se encarga del trabajo jurídico. Las condiciones de la colaboración las
            hablamos con cada agencia.
          </p>
          {guia && (
            <p>
              Guía para agencias: <Link href={`/${guia.slug}/`}>{guia.title}</Link>
            </p>
          )}
        </div>
      </section>

      <section className="section section--stone" id="colaborar">
        <div className="wrap contratar-grid">
          <div>
            <h2>Quiero colaborar con Praetoria</h2>
            <p>Déjanos estos datos y te escribimos para explicarte cómo trabajamos con agencias y administradores. No te pedimos datos de tus clientes.</p>
          </div>
          <div className="contratar-form">
            <ColaboracionForm />
          </div>
        </div>
      </section>
    </div>
  );
}
