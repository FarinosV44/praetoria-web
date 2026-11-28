'use client';
// Embudo de empresa: preguntas cortas → resultado orientativo → «Revisar mi caso» o «Pedir presupuesto» → datos mínimos.
// La consulta llega a /api/consulta como cualquier otra (mismo servidor, misma validación, mismo antispam).
// Analítica: solo ids (embudo, resultado, botón). Nunca respuestas, nombre, teléfono ni correo.
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LIMITES, telefonoValido, validarConsulta } from '@/lib/consulta';
import { decidir, UI, type Embudo } from '@/lib/embudos/tipos';
import { leerAtribucion, paginaOrigen } from '@/lib/atribucion';
import { medir } from '@/lib/medicion';
import { apiUrl } from '@/lib/api';

const nuevoId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);
const emailValido = (v: string) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v);
const COMENTARIO_MAX = 600;

type Props = { embudo: Embudo; whatsappBase: string; telefono: { intl: string; visible: string } };

export function EmbudoForm({ embudo: e, whatsappBase, telefono }: Props) {
  const t = UI[e.lang];
  const [resp, setResp] = useState<Record<string, string>>({});
  const [resultado, setResultado] = useState<string | null>(null);
  const [tipo, setTipo] = useState<'revisar' | 'presupuesto' | null>(null);
  const [preferencia, setPreferencia] = useState<'llamada' | 'correo' | 'whatsapp'>('correo');
  const [errores, setErrores] = useState<string[]>([]);
  const [estado, setEstado] = useState<'editando' | 'enviando' | 'enviada' | 'error'>('editando');
  const cargado = useRef(0);
  const envioId = useRef('');
  const enCurso = useRef(false);
  const empezado = useRef(false);
  const resultadoRef = useRef<HTMLDivElement>(null);
  const contactoRef = useRef<HTMLFormElement>(null);
  const okRef = useRef<HTMLDivElement>(null);

  // Las tarjetas de la landing preseleccionan la situación de entrada: ?situacion=…#embudo
  useEffect(() => {
    cargado.current = Date.now();
    const q = new URL(location.href).searchParams;
    const inicial: Record<string, string> = {};
    for (const p of e.preguntas) {
      const v = q.get(p.id);
      if (v && p.opciones.some((o) => o.id === v)) inicial[p.id] = v;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el navegador (exportación estática)
    if (Object.keys(inicial).length) setResp((r) => ({ ...inicial, ...r }));
  }, [e.preguntas]);

  useEffect(() => {
    if (estado === 'enviada') okRef.current?.focus();
  }, [estado]);

  const responder = (id: string, v: string) => {
    setResp((r) => ({ ...r, [id]: v }));
    if (!empezado.current) {
      empezado.current = true;
      medir('tool_start', { herramienta: e.id });
    }
  };

  const respondidas = e.preguntas.filter((p) => resp[p.id]).length;
  const res = resultado ? e.resultados[resultado] : undefined;

  const verResultado = () => {
    if (respondidas < Math.ceil(e.preguntas.length / 2)) {
      setErrores([t.faltan]);
      return;
    }
    setErrores([]);
    const id = decidir(e, resp);
    setResultado(id);
    medir('cta_click', { destino: 'resultado', herramienta: e.id, tipo: id });
    requestAnimationFrame(() => resultadoRef.current?.focus());
  };

  const elegir = (x: 'revisar' | 'presupuesto') => {
    setTipo(x);
    medir('cta_click', { destino: 'formulario', herramienta: e.id, tipo: x, area: e.area });
    requestAnimationFrame(() => contactoRef.current?.querySelector('input')?.focus());
  };

  const mensaje = (comentario: string) =>
    [
      `Embudo: ${e.titulo} [${e.id}]`,
      `Petición: ${tipo === 'presupuesto' ? t.presupuesto : t.revisar}`,
      `Resultado orientativo: ${res?.titulo ?? '-'}`,
      '',
      ...e.preguntas.map((p) => {
        const v = resp[p.id];
        const label = v === 'no-se' ? t.noSe : p.opciones.find((o) => o.id === v)?.label;
        return `${p.texto} ${label ?? '-'}`;
      }),
      ...(comentario ? ['', comentario] : []),
    ].join('\n');

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (enCurso.current) return;
    const fd = new FormData(ev.currentTarget);
    const nombre = String(fd.get('nombre') ?? '').trim();
    const email = String(fd.get('email') ?? '').trim();
    const tel = String(fd.get('telefono') ?? '').trim();
    const comentario = String(fd.get('comentario') ?? '').trim().slice(0, COMENTARIO_MAX);
    const errs: string[] = [];
    if (nombre.length < 2) errs.push(t.errNombre);
    if (preferencia === 'correo' && !emailValido(email)) errs.push(t.errEmail);
    if (preferencia !== 'correo' && !telefonoValido(tel)) errs.push(t.errTelefono);
    if (email && !emailValido(email) && preferencia !== 'correo') errs.push(t.errEmail);
    if (fd.get('privacidad') !== 'on') errs.push(t.errPrivacidad);
    if (errs.length) {
      medir('form_error', { herramienta: e.id, tipo: 'validacion', area: e.area });
      setErrores(errs);
      return;
    }
    envioId.current ||= nuevoId();
    const raw = {
      ...e.fijos,
      nombre,
      email,
      telefono: tel,
      area: e.area,
      mensaje: mensaje(comentario),
      preferencia,
      privacidad: true,
      id: envioId.current,
      t: cargado.current,
      origen: paginaOrigen(),
      ...(leerAtribucion() ?? {}),
      'empresa-web': fd.get('empresa-web'),
    };
    if (!validarConsulta(raw).ok) {
      setErrores([t.errContacto]);
      return;
    }
    setErrores([]);
    setEstado('enviando');
    enCurso.current = true;
    try {
      const r = await fetch(apiUrl('/api/consulta'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raw),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await r.json().catch(() => ({}));
      if (r.ok && body.ok) {
        medir('form_success', { area: e.area, herramienta: e.id, tipo: tipo ?? 'revisar' });
        setEstado('enviada');
        return;
      }
      throw new Error(`Respuesta ${r.status}`);
    } catch {
      medir('form_error', { herramienta: e.id, tipo: 'envio', area: e.area });
      setEstado('error');
    } finally {
      enCurso.current = false;
    }
  };

  if (estado === 'enviada')
    return (
      <div ref={okRef} className="form-ok embudo" tabIndex={-1} role="status">
        <h2>{t.okTitulo}</h2>
        <p>{t.okTexto}</p>
        <p>
          {t.okPlazo} <a href={`tel:${telefono.intl}`}>{telefono.visible}</a>.
        </p>
      </div>
    );

  const waTexto = res ? `${e.whatsapp} (${res.titulo})` : e.whatsapp;
  const wa = `${whatsappBase}?text=${encodeURIComponent(waTexto)}`;

  return (
    <div className="embudo" lang={e.lang}>
      <h2>{e.titulo}</h2>
      <p className="muted">{e.intro}</p>
      <ol className="embudo__preguntas">
        {e.preguntas.map((p, i) => (
          <li key={p.id}>
            <fieldset className="field">
              <legend>
                <span className="embudo__num">
                  {t.paso} {i + 1}/{e.preguntas.length}
                </span>{' '}
                {p.texto}
              </legend>
              {p.ayuda && <p className="small muted">{p.ayuda}</p>}
              <div className="radios radios--col">
                {[...p.opciones, { id: 'no-se', label: t.noSe }].map((o) => (
                  <label key={o.id}>
                    <input type="radio" name={`${e.id}-${p.id}`} value={o.id} checked={resp[p.id] === o.id} onChange={() => responder(p.id, o.id)} /> {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {errores.length > 0 && !res && (
        <p className="form-fail" role="alert">
          {errores[0]}
        </p>
      )}
      {!res && (
        <button type="button" className="btn btn--red" onClick={verResultado}>
          {t.ver}
        </button>
      )}

      {res && (
        <div ref={resultadoRef} className="embudo__resultado" tabIndex={-1} role="status">
          <h3>{res.titulo}</h3>
          <p>{res.texto}</p>
          <p>
            <strong>{res.siguiente}</strong>
          </p>
          <p className="small muted">{t.orientativo}</p>
          <div className="actions">
            <button type="button" className="btn btn--red" aria-pressed={tipo === 'revisar'} onClick={() => elegir('revisar')}>
              {t.revisar}
            </button>
            <button type="button" className="btn" aria-pressed={tipo === 'presupuesto'} onClick={() => elegir('presupuesto')}>
              {t.presupuesto}
            </button>
            <a className="btn btn--ghost" href={wa}>
              {t.whatsapp}
            </a>
          </div>
          <button type="button" className="enlace small" onClick={() => { setResultado(null); setTipo(null); }}>
            {t.cambiar}
          </button>
        </div>
      )}

      {res && tipo && (
        <form ref={contactoRef} className="form embudo__contacto" noValidate onSubmit={onSubmit} aria-busy={estado === 'enviando'}>
          <h3>{t.contactoTitulo}</h3>
          {errores.length > 0 && (
            <div className="form-errors" role="alert">
              <ul>
                {errores.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="hp" aria-hidden="true">
            <label>
              No rellenes este campo <input name="empresa-web" tabIndex={-1} autoComplete="off" />
            </label>
          </p>
          <div className="field">
            <label htmlFor={`${e.id}-nombre`}>{t.nombre}</label>
            <input id={`${e.id}-nombre`} name="nombre" autoComplete="name" maxLength={LIMITES.nombre} required />
          </div>
          <fieldset className="field">
            <legend>{t.preferencia}</legend>
            <div className="radios">
              {(['correo', 'llamada', 'whatsapp'] as const).map((p) => (
                <label key={p}>
                  <input type="radio" name="preferencia" value={p} checked={preferencia === p} onChange={() => setPreferencia(p)} /> {t.preferencias[p]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="row">
            <div className="field">
              <label htmlFor={`${e.id}-email`}>
                {t.email} <span className="muted">{preferencia === 'correo' ? t.necesario : t.opcional}</span>
              </label>
              <input id={`${e.id}-email`} name="email" type="email" autoComplete="email" maxLength={LIMITES.email} required={preferencia === 'correo'} />
            </div>
            <div className="field">
              <label htmlFor={`${e.id}-telefono`}>
                {t.telefono} <span className="muted">{preferencia === 'correo' ? t.opcional : t.necesario}</span>
              </label>
              <input id={`${e.id}-telefono`} name="telefono" type="tel" autoComplete="tel" maxLength={LIMITES.telefono} required={preferencia !== 'correo'} />
            </div>
          </div>
          <div className="field">
            <label htmlFor={`${e.id}-comentario`}>{t.comentario}</label>
            <textarea id={`${e.id}-comentario`} name="comentario" maxLength={COMENTARIO_MAX} rows={3} />
          </div>
          <label className="check">
            <input type="checkbox" name="privacidad" required />
            <span>
              {t.privacidad[0]}
              <Link href="/politica-de-privacidad/">{t.privacidad[1]}</Link>
              {t.privacidad[2]}
            </span>
          </label>
          <p className="small muted">{t.aviso}</p>
          {estado === 'error' && (
            <p className="form-fail" role="alert">
              {t.errEnvio} <a href={`tel:${telefono.intl}`}>{telefono.visible}</a>
            </p>
          )}
          <button className="btn btn--red" type="submit" disabled={estado === 'enviando'}>
            {estado === 'enviando' ? t.enviando : estado === 'error' ? t.reintentar : t.enviar}
          </button>
        </form>
      )}
    </div>
  );
}
