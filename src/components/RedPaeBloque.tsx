import { RED_PAE_LOGO, redPaeVista } from '@/lib/red-pae';

// Distintivo oficial de la Red PAE. No pinta nada mientras el punto no figure en el directorio oficial (src/lib/red-pae.ts).
// Con el bloque activo: logotipo original, sello «Punto de Atención al Emprendimiento · Tramitación vía CIRCE», titular,
// gratuidad del DUE y enlace a la ficha oficial.
export function RedPaeBloque({ className }: { className?: string }) {
  const v = redPaeVista();
  if (!v) return null;
  return (
    <aside className={className ? `red-pae ${className}` : 'red-pae'} aria-label="Red de Puntos de Atención al Emprendimiento">
      <img className="red-pae__logo" src={RED_PAE_LOGO} alt="Red PAE · Puntos de Atención al Emprendimiento" width={120} height={132} loading="lazy" />
      <div className="red-pae__texto">
        <p className="red-pae__sello">{v.sello}</p>
        {v.titular && <p className="red-pae__titular">{v.titular}</p>}
        <p>{v.gratuidad}</p>
        <p>
          <a href={v.enlace.href} rel="noopener" target="_blank">
            {v.enlace.label}
          </a>
        </p>
      </div>
    </aside>
  );
}
