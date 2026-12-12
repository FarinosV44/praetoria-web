import Link from 'next/link';
import { buildMetadata, legalServiceLd } from '@/lib/seo';
import { getPost } from '@/lib/content';
import { areas, groups, site } from '@/lib/site';
import {
  APARTE, ARTICULOS_DEFENSA, DEFENSA, DESISTIMIENTO, ENLACE_DEUDA_PREVIA, FAQS_DEFENSA, FUENTES_DEFENSA, INCLUYE, NEGOCIACION_PREVIA, NO_ES, PASOS,
  PRECIO, RENOVACION_BAJA, TEXTO_DEUDA_PREVIA, euros,
} from '@/lib/defensa-propietario';
import { AvisoPreviaDefensa, BloquePrecio, enlaceContratar } from '@/components/DefensaPropietario';
import { BotonContratar } from '@/components/BotonContratar';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Faq, type PreguntaFaq } from '@/components/Faq';
import { JsonLd } from '@/components/JsonLd';
import { LineIcon } from '@/components/Icon';
import { PostList } from '@/components/PostList';

const TITULO = 'Defensa al Propietario: contrato de alquiler y abogado si no te pagan';
const DESCRIPCION = `Plan anual para propietarios que alquilan su vivienda: un abogado prepara o revisa tu contrato y reclama si el inquilino deja de pagar. ${PRECIO.mensual} al mes, IVA incluido.`;

export const metadata = buildMetadata({ title: TITULO, description: DESCRIPCION, path: DEFENSA.rutas.pagina });

const previa = () => process.env.SITE_INDEXABLE !== 'true';

export default function DefensaPropietarioPage() {
  const area = areas.find((a) => a.id === 'civil')!;
  const group = groups[area.group];
  const masc = getPost(ARTICULOS_DEFENSA.masc);
  const guias = [ARTICULOS_DEFENSA.antesDeFirmar, ARTICULOS_DEFENSA.primerImpago, ARTICULOS_DEFENSA.masc]
    .map((s) => getPost(s))
    .filter((p) => !!p);
  const tarifa = DEFENSA.tarifaDemandaCent;

  const faqs: PreguntaFaq[] = FAQS_DEFENSA(masc?.title ?? null).map((f) =>
    f.q.includes('MASC') && masc ? { ...f, enlace: { href: `/${masc.slug}/`, label: `Leer la guía: ${masc.title}` } } : { ...f },
  );
  faqs.push({
    q: '¿Cómo funciona la renovación, la baja y el desistimiento?',
    a: [DEFENSA.aprobaciones.renovacionBaja ? RENOVACION_BAJA.propuesta.join(' ') : RENOVACION_BAJA.publicable, DESISTIMIENTO[0], DESISTIMIENTO[3]].join(' '),
    enlace: { href: DEFENSA.rutas.condiciones, label: 'Ver las condiciones completas y el modelo de desistimiento' },
  });

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: DEFENSA.nombre,
    serviceType: 'Plan anual de servicios jurídicos para propietarios de viviendas en alquiler',
    description: DESCRIPCION,
    url: new URL(DEFENSA.rutas.pagina, site.url).href,
    provider: { '@id': legalServiceLd['@id'] },
    areaServed: { '@type': 'Country', name: 'España' },
    offers: {
      '@type': 'Offer',
      price: (DEFENSA.precioMensualCent / 100).toFixed(2),
      priceCurrency: 'EUR',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: (DEFENSA.precioMensualCent / 100).toFixed(2), priceCurrency: 'EUR', unitCode: 'MON', valueAddedTaxIncluded: true },
    },
  };

  return (
    <div className="service-page defensa">
      <JsonLd data={ld} />
      <AvisoPreviaDefensa />

      <section className="page-head area-head">
        <div className="wrap">
          <Breadcrumbs items={[{ label: group.title, href: group.href }, { label: area.name, href: `/${area.slug}/` }, { label: DEFENSA.nombre }]} />
          <div className="area-head__grid">
            <div className="area-head__texto">
              <p className="antetitulo">
                <LineIcon name="vivienda" /> {DEFENSA.nombre} · plan anual para propietarios
              </p>
              <h1>Tu contrato de alquiler y un abogado si el inquilino deja de pagar</h1>
              <p className="lede">
                Para quien va a entregar las llaves de su vivienda o ya la tiene alquilada. Un abogado prepara o revisa tu contrato y, si el inquilino deja
                de pagar después del alta, reclamamos la deuda y preparamos el terreno por si hay que ir al juzgado.
              </p>
            </div>
            <aside className="plan-card" aria-label="Precio del plan">
              <p className="plan-card__titulo">{DEFENSA.nombre}</p>
              <BloquePrecio ubicacion="cabecera_pagina" />
              <p className="small plan-card__no-es">{NO_ES}</p>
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
        </div>
      </section>

      <section className="section section--stone">
        <div className="wrap service-page__grid">
          <div>
            <h2 className="h-icono">
              <LineIcon name="analisis" /> Qué incluye la cuota
            </h2>
            <p>Cada año de plan incluye:</p>
            <ul className="checks">
              {INCLUYE.map((i) => (
                <li key={i.titulo}>
                  <strong>{i.titulo}.</strong> {i.texto}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h-icono">
              <LineIcon name="documento" /> Qué va aparte
            </h2>
            <p>Siempre te decimos el importe antes, y solo se hace si lo aceptas:</p>
            <ul className="checks">
              {APARTE.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap">
          <p className="defensa-no-es">
            <strong>Importante.</strong> {NO_ES}
          </p>
        </div>
      </section>

      <section className="section" id="negociacion-previa">
        <div className="wrap service-page__grid">
          <div>
            <h2 className="h-icono">
              <LineIcon name="negociar" /> {NEGOCIACION_PREVIA.titulo}
            </h2>
            {NEGOCIACION_PREVIA.texto.map((t) => (
              <p key={t.slice(0, 20)}>{t}</p>
            ))}
          </div>
          <div>
            <h3>Qué trabajo incluye la reclamación</h3>
            <ul className="checks">
              <li>Analizamos la deuda: qué meses y conceptos se deben y qué se puede reclamar según tu contrato.</li>
              <li>Preparamos el requerimiento de pago al inquilino.</li>
              {NEGOCIACION_PREVIA.incluye.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p className="small muted">
              Una reclamación por año de plan, para impagos que empiecen después del alta. El envío fehaciente y los costes de terceros van aparte, con
              aviso previo.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--stone" id="demanda">
        <div className="wrap service-page__grid">
          <div>
            <h2 className="h-icono">
              <LineIcon name="edificio" /> Si hay que ir al juzgado
            </h2>
            <p>
              Si la reclamación no basta, como abonado tienes un <strong>precio fijo</strong> para el estudio final, la redacción y la presentación de una
              demanda estándar de desahucio por impago y, cuando corresponda, de reclamación de las rentas debidas.
            </p>
            {tarifa !== null ? (
              <p className="plan-precio__importe">
                <strong>{euros(tarifa)}</strong>
                <span> IVA incluido, precio de abonado</span>
              </p>
            ) : previa() ? (
              <p className="aviso-pendiente" role="note">
                <strong>Pendiente de aprobación:</strong> el importe del precio de abonado aún no está fijado. Se configura en{' '}
                <code>src/lib/defensa-propietario.ts</code> (<code>tarifaDemandaCent</code>).
              </p>
            ) : (
              <p>Te comunicamos ese precio por escrito antes de presentar nada.</p>
            )}
          </div>
          <div>
            <h3>Qué se presupuesta aparte, y cuándo</h3>
            <p>Presentar la demanda no es todo el procedimiento. Antes de cada fase te damos un presupuesto por escrito:</p>
            <ul className="checks">
              <li>
                <strong>Procurador.</strong> Es obligatorio en el desahucio. Sus derechos se rigen por arancel y te los indicamos antes de presentar la demanda.
              </li>
              <li>
                <strong>Oposición del inquilino y vista.</strong> Si el inquilino se opone, hay que preparar y asistir a la vista.
              </li>
              <li>
                <strong>Lanzamiento.</strong> La recuperación material de la vivienda, si no la deja voluntariamente.
              </li>
              <li>
                <strong>Ejecución de la deuda.</strong> El cobro forzoso de lo que la sentencia reconozca, si no paga.
              </li>
              <li>
                <strong>Recursos.</strong> Si alguna de las partes recurre.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="area-seccion defensa-deuda" id="ya-me-debe">
            <h2>¿Tu inquilino ya te debe rentas?</h2>
            <p>
              Este plan es para impagos que empiecen después del alta. Si ya hay rentas sin pagar, lo estudiamos como un encargo aparte: revisamos el
              contrato y la deuda y te decimos qué pasos dar y cuánto cuesta.
            </p>
            <p className="area-seccion__accion">
              <Link className="btn btn--red" href={ENLACE_DEUDA_PREVIA}>
                {TEXTO_DEUDA_PREVIA} <LineIcon name="flecha" />
              </Link>
            </p>
          </div>

          <Faq items={faqs} />

          {guias.length > 0 && (
            <div className="service-page__reads">
              <h2>Para leer antes</h2>
              <PostList posts={guias} showCategory={false} />
            </div>
          )}

          <div className="area-seccion defensa-agencias">
            <h2>¿Eres inmobiliaria o administrador de fincas?</h2>
            <p>Si gestionas alquileres, puedes ofrecer a tus propietarios un contrato revisado por un abogado. El propietario contrata directamente con nosotros.</p>
            <p className="area-seccion__accion">
              <Link href={DEFENSA.rutas.inmobiliarias}>Cómo colaborar con Praetoria</Link>
            </p>
          </div>

          <div className="service-page__sources">
            <h2>Normas citadas</h2>
            <ul>
              {FUENTES_DEFENSA.map((f) => (
                <li key={f.href}>
                  <a href={f.href} rel="noopener">
                    {f.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="small muted">
              Información general, no asesoramiento sobre tu caso. Condiciones del plan en <Link href={DEFENSA.rutas.condiciones}>condiciones de contratación</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--ink cta">
        <div className="wrap cta__inner">
          <div>
            <h2>Alquila con el contrato revisado y un abogado a mano</h2>
            <p className="cta__text">{PRECIO.linea}.</p>
          </div>
          <div className="cta__actions">
            <BotonContratar className="btn btn--red" href={enlaceContratar()} servicio={DEFENSA.servicio} ubicacion="banda_final">
              Contratar {DEFENSA.nombre} <LineIcon name="flecha" />
            </BotonContratar>
            <Link className="cta__link" href={ENLACE_DEUDA_PREVIA}>
              {TEXTO_DEUDA_PREVIA}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
