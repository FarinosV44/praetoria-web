import Link from 'next/link';
import { site } from '@/lib/site';
import { JsonLd } from './JsonLd';

type Item = { label: string; href?: string };

export function Breadcrumbs({ items, inicio = 'Inicio', etiqueta = 'Ruta de navegación' }: { items: Item[]; inicio?: string; etiqueta?: string }) {
  const all: Item[] = [{ label: inicio, href: '/' }, ...items];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      ...(it.href ? { item: new URL(it.href, site.url).href } : {}),
    })),
  };
  return (
    <>
      <nav className="crumbs" aria-label={etiqueta}>
        <ol>
          {all.map((it) => (
            <li key={it.label}>{it.href ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
          ))}
        </ol>
      </nav>
      <JsonLd data={ld} />
    </>
  );
}
