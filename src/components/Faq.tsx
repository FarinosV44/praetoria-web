import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from './JsonLd';

// Preguntas frecuentes con marcado FAQPage
export type PreguntaFaq = { q: string; a: string; /** Enlace opcional tras la respuesta (p. ej. a la guía que la amplía) */ enlace?: { href: string; label: string } };

export function Faq({ items, title = 'Preguntas frecuentes', children }: { items: PreguntaFaq[]; title?: string; children?: ReactNode }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  };
  return (
    <div className="faq">
      {title && <h2>{title}</h2>}
      {children}
      {items.map((i) => (
        <details key={i.q}>
          <summary>{i.q}</summary>
          <p>{i.a}</p>
          {i.enlace && (
            <p>
              <Link href={i.enlace.href}>{i.enlace.label}</Link>
            </p>
          )}
        </details>
      ))}
      <JsonLd data={ld} />
    </div>
  );
}
