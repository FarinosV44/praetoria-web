import Link from 'next/link';
import { LineIcon } from './Icon';

// Bloque visual de la página «Crear empresa» (PAE de la Red CIRCE).
// Sin logotipos oficiales: el material gráfico de la marca PAE lo facilita la DGIPYME al PAE
// (cláusula de difusión del convenio CGAE, BOE-A-2026-9786). Cuando llegue, se coloca en `.pae-sello__logos`.

const tramites: { icono: LineIcon; titulo: string; texto: string }[] = [
  {
    icono: 'maletin',
    titulo: 'Sociedad limitada',
    texto: 'Constitución telemática con estatutos tipo o a medida, cita con el notario e inscripción en el Registro Mercantil.',
  },
  {
    icono: 'trabajo',
    titulo: 'Alta de autónomo',
    texto: 'Alta en Hacienda y en la Seguridad Social en un único trámite, sin rellenar cada formulario por separado.',
  },
  {
    icono: 'negociar',
    titulo: 'Estatutos y pacto de socios',
    texto: 'Si sois varios, dejamos escrito cómo se decide, quién puede salir y qué pasa en caso de bloqueo.',
  },
  {
    icono: 'documento',
    titulo: 'Cese de actividad',
    texto: 'Cuando cierras como autónomo, tramitamos la baja en Hacienda y en la Seguridad Social.',
  },
];

const pasos: { titulo: string; texto: string }[] = [
  { titulo: 'Nos cuentas tu proyecto', texto: 'Vemos qué forma jurídica te encaja y qué necesitas.' },
  { titulo: 'Preparamos el DUE', texto: 'Nombre, estatutos y datos de la actividad, todo en un solo documento.' },
  { titulo: 'Firma ante notario', texto: 'Solo si es una sociedad. La cita se pide desde el propio sistema.' },
  { titulo: 'Empresa en marcha', texto: 'NIF, inscripción y alta en la Seguridad Social.' },
];

export function PaeCirce({ consulta }: { consulta: string }) {
  return (
    <>
      <section className="section section--tight">
        <div className="wrap">
          <div className="pae-sello">
            <div className="pae-sello__marca" aria-hidden="true">
              <LineIcon name="edificio" />
              <span>
                <strong>PAE</strong>
                <small>Red CIRCE</small>
              </span>
            </div>
            <div className="pae-sello__texto">
              <h2>Somos Punto de Atención al Emprendimiento</h2>
              <p>
                El despacho está integrado en la Red CIRCE a través del convenio entre el Ministerio de Industria y Turismo y el Consejo General de
                la Abogacía Española. Eso nos permite crear tu empresa por vía telemática, con el Documento Único Electrónico (DUE).
              </p>
              <div className="pae-sello__logos" />
            </div>
          </div>
          <ul className="pae-datos">
            <li>
              <strong>1 trámite</strong>
              <span>Hacienda, Seguridad Social, notario y Registro a la vez</span>
            </li>
            <li>
              <strong>Gratis</strong>
              <span>la tramitación por CIRCE</span>
            </li>
            <li>
              <strong>Desde 1 €</strong>
              <span>de capital para una sociedad limitada</span>
            </li>
            <li>
              <strong>Sin colas</strong>
              <span>ni formularios sueltos en cada organismo</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="section section--stone">
        <div className="wrap">
          <h2 className="journeys-title">Qué podemos hacer por ti</h2>
          <ul className="journeys">
            {tramites.map((t) => (
              <li key={t.titulo} className="journey">
                <LineIcon name={t.icono} />
                <h3>{t.titulo}</h3>
                <p>{t.texto}</p>
              </li>
            ))}
          </ul>
          <h2 className="journeys-title">Así de fácil</h2>
          <ol className="pae-pasos">
            {pasos.map((p, i) => (
              <li key={p.titulo}>
                <span className="pae-pasos__num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </li>
            ))}
          </ol>
          <p className="pae-pasos__cta">
            <Link className="btn btn--red" href={consulta}>
              Quiero crear mi empresa <LineIcon name="flecha" />
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
