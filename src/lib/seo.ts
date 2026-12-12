// Metadatos comunes de cada página (equivalente a lo que hacía layouts/Base.astro).
import type { Metadata } from 'next';
import { contactos, site } from './site';
import { imagen, ogImagen } from './imagenes';

/** Imagen para compartir de una imagen editorial publicada; si está pendiente, la genérica del despacho. */
export const ogDe = (id?: string | null) => {
  const img = imagen(id);
  return img ? ogImagen(img) : undefined;
};

type MetaInput = {
  title: string;
  description: string;
  /** Ruta con barra final, p. ej. "/contacto/" */
  path: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
  /** Texto pendiente de revisión jurídica (#32): lo marca con <meta name="revision-juridica"> para las comprobaciones */
  revisionPendiente?: boolean;
  published?: Date;
  modified?: Date;
  locale?: string;
  /** Versiones por idioma (hreflang): código → ruta. La española hace también de x-default. */
  languages?: Partial<Record<'es' | 'en' | 'fr', string>>;
};

/** Longitud a partir de la cual Google suele cortar el título en el resultado */
export const TITULO_MAX = 60;

export function pageTitle(title: string) {
  // Sufijo de marca corto, solo si cabe: un título cortado con «…» pierde clics (auditoría DinoRANK, 12/12/2026)
  if (title.includes('Praetoria')) return title;
  const conMarca = `${title} | Praetoria Abogados`;
  return conMarca.length <= TITULO_MAX ? conMarca : title;
}

export function buildMetadata({ title, description, path, image: imagenOg,  type = 'website', noindex, revisionPendiente, published, modified, locale = 'es_ES', languages }: MetaInput): Metadata {
  const url = new URL(path, site.url).href;
  const image = imagenOg ?? '/media/og-praetoria.jpg';
  return {
    title: { absolute: pageTitle(title) },
    description,
    alternates: {
      canonical: url,
      ...(languages && Object.keys(languages).length > 1
        ? {
            languages: {
              ...Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, new URL(v!, site.url).href])),
              ...(languages.es ? { 'x-default': new URL(languages.es, site.url).href } : {}),
            },
          }
        : {}),
    },
    robots: noindex ? { index: false, follow: true } : undefined,
    ...(revisionPendiente ? { other: { 'revision-juridica': noindex ? 'pendiente-noindex' : 'pendiente' } } : {}),
    openGraph: {
      type,
      siteName: site.name,
      locale,
      title,
      description,
      url,
      images: [{ url: new URL(image, site.url).href }],
      ...(type === 'article' && published ? { publishedTime: published.toISOString(), modifiedTime: modified?.toISOString() } : {}),
    },
    twitter: { card: 'summary_large_image' },
  };
}

// Mercado atendido (#28), común al despacho y a sus servicios.
const areaServed = ['Valencia', 'Provincia de Valencia', 'España'];

/**
 * Identificador estable del letrado (ecosistema Praetoria). Es el mismo en el despacho (founder),
 * en /el-despacho/ y en la autoría de los artículos, para que los buscadores lo reconozcan como
 * una sola persona. Su perfil profesional canónico es /el-despacho/, donde figuran nombre y colegiación.
 */
export const letradoId = `${site.url}/el-despacho/#juan-jose-farinos-ibanez`;

export const legalServiceLd = {
  '@context': 'https://schema.org',
  // LegalService es un tipo de LocalBusiness; se declaran los dos para quien solo reconoce el tipo general
  '@type': ['LegalService', 'LocalBusiness'],
  '@id': `${site.url}/#despacho`,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  image: `${site.url}/media/og-praetoria.jpg`,
  logo: `${site.url}/media/logo-praetoria-sin-fondo.png`,
  telephone: site.phoneIntl,
  email: site.email,
  priceRange: '€€',
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    postalCode: site.address.postalCode,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  // Mercado atendido (#28): Valencia. La dirección real (El Puig de Santa María) se mantiene en address.
  areaServed,
  contactPoint: [
    { '@type': 'ContactPoint', name: 'Centralita del despacho (área laboral y atención jurídica general)', telephone: contactos.general.phoneIntl, contactType: 'customer service', availableLanguage: 'es' },
  ],
  founder: {
    '@type': 'Person',
    '@id': letradoId,
    name: site.lawyer,
    url: `${site.url}/el-despacho/`,
    jobTitle: 'Abogado',
    memberOf: { '@type': 'Organization', name: site.college },
    identifier: { '@type': 'PropertyValue', name: 'Número de colegiado (ICAV)', value: site.collegeNumber },
    sameAs: [site.linkedin],
  },
  sameAs: [site.linkedin],
};

/** Servicio concreto del despacho. Solo datos ya publicados en la página: sin precios, valoraciones ni horarios. */
export function serviceLd({ nombre, description, path }: { nombre: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: nombre,
    description,
    url: new URL(path, site.url).href,
    provider: { '@id': legalServiceLd['@id'] },
    areaServed,
  };
}
