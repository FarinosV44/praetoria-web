import Link from 'next/link';
import type { Landing } from '@/lib/content';
import { areas, canalDe, groups, mensajes, site, whatsapp } from '@/lib/site';
import { imagen } from '@/lib/imagenes';
import { iconoArea, objetivoArea } from '@/lib/iconos';
import { obtenerEmbudo } from '@/lib/embudos';
import { Breadcrumbs } from './Breadcrumbs';
import { Composicion, Foto } from './Foto';
import { CtaBand } from './CtaBand';
import { EmbudoForm } from './EmbudoForm';
import { Faq } from './Faq';
import { Icon, LineIcon } from './Icon';
import { RevisionPendiente } from './RevisionPendiente';

// Textos fijos de la página en los idiomas de los embudos internacionales (la española usa los de siempre).
const T = {
  es: { revisado: 'Revisión jurídica', inicio: 'Inicio', ruta: 'Ruta de navegación', faq: 'Preguntas frecuentes', fuentes: 'Normas y fuentes citadas', general: 'Información general, no asesoramiento sobre tu caso.', wa: 'Escribir por WhatsApp', fin: '', finTexto: '', llamar: '' },
  en: {
    revisado: 'Legal review',
    inicio: 'Home',
    ruta: 'Breadcrumb',
    faq: 'Frequently asked questions',
    fuentes: 'Laws and official sources',
    general: 'General information, not advice on your specific case.',
    wa: 'Message us on WhatsApp',
    fin: 'Tell us how you sell in Spain',
    finTexto: 'We review who holds the obligation in your case and what the next step is, with scope and fees agreed in writing before any work starts.',
    llamar: 'Call the firm',
  },
  fr: {
    revisado: 'Relecture juridique',
    inicio: 'Accueil',
    ruta: "Fil d'Ariane",
    faq: 'Questions fréquentes',
    fuentes: 'Textes et sources officielles',
    general: 'Information générale, pas un conseil sur votre cas.',
    wa: 'Écrire sur WhatsApp',
    fin: 'Dites-nous comment vous vendez en Espagne',
    finTexto: "Nous vérifions qui porte l'obligation dans votre cas et quelle est l'étape suivante, avec un périmètre et des honoraires convenus par écrit avant tout travail.",
    llamar: 'Appeler le cabinet',
  },
} as const;

// Landing (#34): misma cabecera y bloques que las páginas de servicio, con el cuerpo en Markdown importado y validado.
// Siempre enlaza con su área (miga de pan) y termina en el contacto del canal que corresponde.
export function LandingPage({ landing: l }: { landing: Landing }) {
  const area = areas.find((a) => a.id === l.area)!;
  const group = groups[area.group];
  const canal = canalDe(l.area);
  const foto = imagen(l.imagen);
  const t = T[l.lang];
  const es = l.lang === 'es';
  const embudo = l.embudo ? obtenerEmbudo(l.embudo, l.lang) : undefined;
  const textoWa = l.whatsapp ?? embudo?.whatsapp ?? (l.area in mensajes ? mensajes[l.area as keyof typeof mensajes] : mensajes.general);
  const migas = es ? [{ label: group.title, href: group.href }, { label: area.name, href: `/${area.slug}/` }, { label: l.h1 }] : [{ label: l.h1 }];
  return (
    <div className="service-page landing-page" lang={es ? undefined : l.lang}>
      {l.revision === 'pendiente' && <RevisionPendiente indexable={false} />}
      <section className="page-head area-head">
        <div className="wrap">
          <Breadcrumbs items={migas} inicio={t.inicio} etiqueta={t.ruta} />
          <div className="area-head__grid">
            <div className="area-head__texto">
              <p className="antetitulo">
                <LineIcon name={iconoArea[l.area]} /> {l.antetitulo ?? area.name}
              </p>
              <h1>{l.h1}</h1>
              <p className="lede">{l.lede}</p>
              <div className="actions">
                <Link className="btn btn--red" href={l.cta.destino}>
                  {l.cta.texto} <LineIcon name="flecha" />
                </Link>
                {embudo && (
                  <a className="btn btn--ghost" href={whatsapp(textoWa, canal.id)}>
                    <Icon name="whatsapp" /> {t.wa}
                  </a>
                )}
              </div>
            </div>
            {foto ? (
              <figure className="area-head__media">
                <Foto img={foto} sizes="(min-width: 960px) 44vw, 92vw" prioridad />
              </figure>
            ) : es ? (
              <Composicion icono={iconoArea[l.area]} etiqueta="El objetivo" titulo={objetivoArea[l.area]} />
            ) : null}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="prose" dangerouslySetInnerHTML={{ __html: l.html }} />
        </div>
      </section>
      {embudo && (
        <section className="section section--stone" id="embudo">
          <div className="wrap">
            <EmbudoForm embudo={embudo} whatsappBase={whatsapp('', canal.id).split('?')[0]!} telefono={{ intl: canal.phoneIntl, visible: canal.phone }} />
          </div>
        </section>
      )}
      {(l.faqs.length > 0 || l.fuentes.length > 0) && (
        <section className="section">
          <div className="wrap">
            {l.faqs.length > 0 && <Faq items={l.faqs} title={t.faq} />}
            {l.fuentes.length > 0 && (
              <div className="service-page__sources">
                <h2>{t.fuentes}</h2>
                <ul>
                  {l.fuentes.map((f) => (
                    <li key={f.href}>
                      <a href={f.href} rel="noopener">
                        {f.label}
                      </a>
                    </li>
                  ))}
                </ul>
                {l.revisor && l.revision === 'revisado' && (
                  <p className="small muted">
                    {t.revisado}: {l.revisor}, {l.lang === 'es' ? 'abogado' : l.lang === 'fr' ? 'avocat' : 'lawyer'}, ICAV {site.collegeNumber}.
                  </p>
                )}
                <p className="small muted">{t.general}</p>
              </div>
            )}
          </div>
        </section>
      )}
      {es ? (
        <CtaBand title={l.cta.texto} href={l.cta.destino} canal={canal.id} whatsappText={textoWa} />
      ) : (
        <section className="section section--ink cta">
          <div className="wrap cta__inner">
            <div>
              <h2>{t.fin}</h2>
              <p className="cta__text">{t.finTexto}</p>
            </div>
            <div className="cta__actions">
              <Link className="btn btn--red" href={l.cta.destino}>
                {l.cta.texto} <LineIcon name="flecha" />
              </Link>
              <a className="btn cta__ghost" href={whatsapp(textoWa, canal.id)}>
                <Icon name="whatsapp" /> {t.wa}
              </a>
              <a className="cta__link" href={`tel:${canal.phoneIntl}`}>
                <Icon name="phone" /> {t.llamar}: {canal.phoneIntl}
              </a>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
