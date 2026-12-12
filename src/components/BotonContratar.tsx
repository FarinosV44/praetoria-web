'use client';
// Botón «Contratar» de Defensa al Propietario. Cuenta el clic aparte (contratar_click), vaya a la contratación online o
// al formulario de contacto. Va en su propio componente para no engordar el JavaScript común de todas las páginas.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { medir } from '@/lib/medicion';

export function BotonContratar({ href, servicio, ubicacion, className, children }: { href: string; servicio: string; ubicacion: string; className: string; children: ReactNode }) {
  return (
    <Link className={className} href={href} onClick={() => medir('contratar_click', { servicio, destino: href.split(/[?#]/)[0], ubicacion, landing: location.pathname })}>
      {children}
    </Link>
  );
}
