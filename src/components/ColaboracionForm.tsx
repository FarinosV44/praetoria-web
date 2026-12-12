'use client';
// Solicitud de colaboración para inmobiliarias y administradores de fincas. Formulario breve; se recibe aparte de las
// consultas de particulares (src/lib/recepcion.ts, recibirColaboracion). Confirmación solo si el servidor la acepta.
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiUrl } from '@/lib/api';
import { paginaOrigen } from '@/lib/atribucion';
import { TIPOS_COLABORADOR, VOLUMENES, validarColaboracion, type ErroresColaboracion } from '@/lib/colaboracion';
import { medir } from '@/lib/medicion';

type K = keyof ErroresColaboracion;
const ORDEN: K[] = ['nombre', 'agencia', 'tipo', 'provincia', 'email', 'volumen', 'privacidad'];
const ETIQUETA: Record<K, string> = { nombre: 'Nombre', agencia: 'Agencia', tipo: 'Tipo', provincia: 'Provincia', email: 'Correo', volumen: 'Volumen', privacidad: 'Privacidad' };
const nuevoId = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

function FieldError({ k, msg }: { k: K; msg?: string }) {
  return msg ? (
    <p className="field-error" id={`err-col-${k}`}>
      {msg}
    </p>
  ) : null;
}

export function ColaboracionForm() {
  const [estado, setEstado] = useState<'editando' | 'enviando' | 'error' | 'enviada'>('editando');
  const [errores, setErrores] = useState<ErroresColaboracion>({});
  const formRef = useRef<HTMLFormElement>(null);
  const resumenRef = useRef<HTMLDivElement>(null);
  const exitoRef = useRef<HTMLDivElement>(null);
  const cargado = useRef(0);
  const envioId = useRef('');
  const enCurso = useRef(false);
  const empezado = useRef(false);

  useEffect(() => {
    cargado.current = Date.now();
  }, []);
  useEffect(() => {
    if (estado === 'enviada') exitoRef.current?.focus();
  }, [estado]);

  const fallo = (e: ErroresColaboracion, tipo: string) => {
    medir('form_error', { campo: Object.keys(e).sort().join('-'), tipo, servicio: 'civil-defensa-propietario' });
    setErrores(e);
    setEstado('editando');
    requestAnimationFrame(() => resumenRef.current?.focus());
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (enCurso.current) return;
    envioId.current ||= nuevoId();
    const fd = new FormData(formRef.current!);
    const raw = { ...Object.fromEntries(fd.entries()), privacidad: fd.get('privacidad') === 'on', origen: paginaOrigen(), id: envioId.current, t: cargado.current };
    const v = validarColaboracion(raw);
    if (!v.ok) return fallo(v.errores, 'validacion');
    setErrores({});
    setEstado('enviando');
    enCurso.current = true;
    try {
      const res = await fetch(apiUrl('/api/colaboracion'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raw),
        signal: AbortSignal.timeout(20_000),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        medir('colaboracion_success', { tipo: v.data.tipo });
        setEstado('enviada');
        return;
      }
      if (res.status === 422 && body.errores) return fallo(body.errores, 'servidor');
      throw new Error(`Respuesta ${res.status}`);
    } catch {
      medir('form_error', { campo: 'envio', tipo: 'envio', servicio: 'civil-defensa-propietario' });
      setEstado('error');
    } finally {
      enCurso.current = false;
    }
  };

  if (estado === 'enviada')
    return (
      <div ref={exitoRef} className="form-ok" tabIndex={-1} role="status">
        <h2>Hemos recibido tu solicitud</h2>
        <p>Te escribiremos al correo profesional que nos has indicado para explicarte cómo funciona la colaboración.</p>
      </div>
    );

  const err = (k: K) => errores[k];
  const a11y = (k: K) => (err(k) ? { 'aria-invalid': true as const, 'aria-describedby': `err-col-${k}` } : {});
  const lista = ORDEN.filter((k) => err(k));
  const enviando = estado === 'enviando';
  return (
    <form
      ref={formRef}
      className="form form--colaboracion"
      noValidate
      onSubmit={onSubmit}
      aria-busy={enviando}
      onFocus={() => {
        if (empezado.current) return;
        empezado.current = true;
        medir('form_start', { tipo: 'colaboracion', servicio: 'civil-defensa-propietario' });
      }}
    >
      <div ref={resumenRef} tabIndex={-1} className="form-errors" hidden={!lista.length} role="alert">
        <p>Revisa {lista.length === 1 ? 'este campo' : `estos ${lista.length} campos`}:</p>
        <ul>
          {lista.map((k) => (
            <li key={k}>
              <a href={`#col-${k}`}>
                {ETIQUETA[k]}: {err(k)}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="hp" aria-hidden="true">
        <label>
          No rellenes este campo <input name="empresa-web" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="row">
        <div className="field">
          <label htmlFor="col-nombre">Nombre</label>
          <input id="col-nombre" name="nombre" autoComplete="name" maxLength={100} required {...a11y('nombre')} />
          <FieldError k="nombre" msg={errores.nombre} />
        </div>
        <div className="field">
          <label htmlFor="col-agencia">Agencia o despacho</label>
          <input id="col-agencia" name="agencia" autoComplete="organization" maxLength={120} required {...a11y('agencia')} />
          <FieldError k="agencia" msg={errores.agencia} />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="col-tipo">Actividad</label>
          <select id="col-tipo" name="tipo" required defaultValue="" {...a11y('tipo')}>
            <option value="">Elige una opción</option>
            {TIPOS_COLABORADOR.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
          <FieldError k="tipo" msg={errores.tipo} />
        </div>
        <div className="field">
          <label htmlFor="col-provincia">Provincia</label>
          <input id="col-provincia" name="provincia" autoComplete="address-level1" maxLength={60} required {...a11y('provincia')} />
          <FieldError k="provincia" msg={errores.provincia} />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="col-email">Correo profesional</label>
          <input id="col-email" name="email" type="email" autoComplete="email" maxLength={254} required {...a11y('email')} />
          <FieldError k="email" msg={errores.email} />
        </div>
        <div className="field">
          <label htmlFor="col-volumen">Alquileres que gestionáis al año, aproximadamente</label>
          <select id="col-volumen" name="volumen" required defaultValue="" {...a11y('volumen')}>
            <option value="">Elige una opción</option>
            {VOLUMENES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
          <FieldError k="volumen" msg={errores.volumen} />
        </div>
      </div>
      <div>
        <label className="check">
          <input type="checkbox" id="col-privacidad" name="privacidad" required {...a11y('privacidad')} />
          <span>
            He leído y acepto la <Link href="/politica-de-privacidad/">política de privacidad</Link>.
          </span>
        </label>
        <FieldError k="privacidad" msg={errores.privacidad} />
      </div>
      <p>
        <button className="btn btn--red" type="submit" disabled={enviando}>
          {enviando ? 'Enviando…' : 'Quiero colaborar con Praetoria'}
        </button>
      </p>
      {estado === 'error' && (
        <p className="field-error" role="alert">
          No hemos podido enviar la solicitud. Inténtalo de nuevo en unos minutos.
        </p>
      )}
    </form>
  );
}
