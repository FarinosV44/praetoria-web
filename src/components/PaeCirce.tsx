import Link from 'next/link';
import { LineIcon } from './Icon';
import { RedPaeBloque } from './RedPaeBloque';

// Bloque visual de la página «Crear empresa»: datos clave, qué hacemos y pasos.
// La mención PAE y el distintivo oficial solo aparecen con la Red PAE activa (RedPaeBloque, src/lib/red-pae.ts).

const tramites: { icono: LineIcon; titulo: string; texto: string }[] = [
  {
    icono: 'maletin',
    titulo: 'Sociedad limitada',
    texto: 'Nombre, estatutos tipo o a medida, cita con el notario e inscripción en el Registro Mercantil.',
  },
  {
    icono: 'trabajo',
    titulo: 'Alta de autónomo',
    texto: 'Epígrafe, régimen de IVA y base de cotización, y el alta en Hacienda y en la Seguridad Social.',
  },
  {
    icono: 'negociar',
    titulo: 'Estatutos y pacto de socios',
    texto: 'Si sois varios, dejamos escrito cómo se decide, quién puede salir y qué pasa en caso de bloqueo.',
  },
  {
    icono: 'documento',
    titulo: 'Cese de actividad',
    texto: 'Cuando cierras como autónomo, te ayudamos con la baja en Hacienda y en la Seguridad Social.',
  },
];

const pasos: { titulo: string; texto: string }[] = [
  { titulo: 'Nos cuentas tu proyecto', texto: 'Vemos qué forma jurídica te encaja y qué necesitas.' },
  { titulo: 'Preparamos la documentación', texto: 'Nombre, estatutos y datos de la actividad.' },
  { titulo: 'Firma ante notario', texto: 'Solo si es una sociedad. Coordinamos la cita.' },
  { titulo: 'Empresa en marcha', texto: 'NIF, inscripción y alta en la Seguridad Social.' },
];

export function PaeCirce({ consulta }: { consulta: string }) {
  return (
    <>
      <section className="section section--tight">
        <div className="wrap">
          <RedPaeBloque />
          <ul className="pae-datos">
            <li>
              <strong>Desde 1 €</strong>
              <span>de capital para una sociedad limitada</span>
            </li>
            <li>
              <strong>A medida</strong>
              <span>estatutos y pacto de socios si sois varios</span>
            </li>
            <li>
              <strong>Todo coordinado</strong>
              <span>notario, Registro, Hacienda y Seguridad Social</span>
            </li>
            <li>
              <strong>Precio cerrado</strong>
              <span>presupuesto antes de empezar</span>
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
