'use client';
// Alta en «Defensa al Propietario». Solo datos imprescindibles; la documentación se sube después del alta en el área
// de clientes. Mismas reglas que el servidor (src/lib/pagos/contratacion.ts). Un solo envío a la vez; si el servidor
// devuelve la URL de Stripe Checkout, se abre. El alta solo se activa cuando Stripe confirma el pago.
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiUrl } from '@/lib/api';
import { DEFENSA, ENLACE_DEUDA_PREVIA, PRECIO, TEXTO_DEUDA_PREVIA } from '@/lib/defensa-propietario';
import { medir } from '@/lib/medicion';
import { SITUACIONES, validarAlta, type ErroresAlta } from '@/lib/pagos/contratacion';

type Estado = 'editando' | 'enviando' | 'redirigiendo' | 'error';

const ORDEN: (keyof ErroresAlta)[] = ['nombre', 'email', 'telefono', 'localidad', 'situacion', 'deuda', 'condiciones', 'privacidad', 'version'];
const ETIQUETA: Record<keyof ErroresAlta, string> = {
  nombre: 'Nombre', email: 'Correo', telefono: 'Teléfono', localidad: 'Localidad', situacion: 'Vivienda', deuda: 'Rentas pendientes',
  condiciones: 'Condiciones', privacidad: 'Privacidad', inicioInmediato: 'Inicio inmediato', version: 'Condiciones',
};

function FieldError({ k, msg }: { k: keyof ErroresAlta; msg?: string }) {
  return msg ? (
    <p className="field-error" id={`err-${k}`}>
      {msg}
    </p>
  ) : null;
}

export function ContratarForm() {
  const [estado, setEstado] = useState<Estado>('editando');
  const [errores, setErrores] = useState<ErroresAlta>({});
  const [situacion, setSituacion] = useState('');
  const [deuda, setDeuda] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const resumenRef = useRef<HTMLDivElement>(null);
  const cargado = useRef(0);
  const enCurso = useRef(false);
  const empezado = useRef(false);

  useEffect(() => {
    cargado.current = Date.now();
  }, []);

  const fallo = (e: ErroresAlta, tipo: string) => {
    medir('form_error', { servicio: DEFENSA.servicio, campo: Object.keys(e).sort().join('-'), tipo });
    setErrores(e);
    setEstado('editando');
    requestAnimationFrame(() => resumenRef.current?.focus());
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (enCurso.current) return;
    const fd = new FormData(formRef.current!);
    const raw = {
      ...Object.fromEntries(fd.entries()),
      condiciones: fd.get('condiciones') === 'on',
      privacidad: fd.get('privacidad') === 'on',
      inicioInmediato: fd.get('inicioInmediato') === 'on',
      t: cargado.current,
    };
    const v = validarAlta(raw);
    if (Object.keys(v.errores).length) return fallo(v.errores, 'validacion');
    setErrores({});
    setEstado('enviando');
    enCurso.current = true;
    try {
      const res = await fetch(apiUrl('/api/contratar/defensa-al-propietario'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raw),
        signal: AbortSignal.timeout(25_000),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok && typeof body.url === 'string' && body.url.startsWith('https://')) {
        medir('begin_checkout', { servicio: DEFENSA.servicio });
        setEstado('redirigiendo');
        window.location.assign(body.url);
        return;
      }
      if (res.status === 422 && body.errores) return fallo(body.errores, 'servidor');
      throw new Error(`Respuesta ${res.status}`);
    } catch {
      medir('form_error', { servicio: DEFENSA.servicio, campo: 'envio', tipo: 'envio' });
      setEstado('error');
    } finally {
      enCurso.current = false;
    }
  };

  const err = (k: keyof ErroresAlta) => errores[k];
  const a11y = (k: keyof ErroresAlta) => (err(k) ? { 'aria-invalid': true as const, 'aria-describedby': `err-${k}` } : {});
  const lista = ORDEN.filter((k) => err(k));
  const ocupado = estado === 'enviando' || estado === 'redirigiendo';

  return (
    <form
      ref={formRef}
      className="form form--contratar"
      noValidate
      onSubmit={onSubmit}
      aria-busy={ocupado}
      onFocus={() => {
        if (empezado.current) return;
        empezado.current = true;
        medir('form_start', { servicio: DEFENSA.servicio, tipo: 'contratacion' });
      }}
    >
      <div ref={resumenRef} tabIndex={-1} className="form-errors" hidden={!lista.length} role="alert">
        <p>Revisa {lista.length === 1 ? 'este campo' : `estos ${lista.length} campos`} antes de continuar:</p>
        <ul>
          {lista.map((k) => (
            <li key={k}>
              <a href={`#ct-${k}`}>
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
      <input type="hidden" name="version" value={DEFENSA.condicionesVersion} />

      <div className="row">
        <div className="field">
          <label htmlFor="ct-nombre">Nombre y apellidos</label>
          <input id="ct-nombre" name="nombre" autoComplete="name" maxLength={120} required {...a11y('nombre')} />
          <FieldError k="nombre" msg={errores.nombre} />
        </div>
        <div className="field">
          <label htmlFor="ct-email">Correo electrónico</label>
          <input id="ct-email" name="email" type="email" autoComplete="email" maxLength={254} required {...a11y('email')} />
          <FieldError k="email" msg={errores.email} />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="ct-telefono">
            Teléfono <span className="muted">(opcional, para llamarte al empezar)</span>
          </label>
          <input id="ct-telefono" name="telefono" type="tel" autoComplete="tel" maxLength={20} {...a11y('telefono')} />
          <FieldError k="telefono" msg={errores.telefono} />
        </div>
        <div className="field">
          <label htmlFor="ct-localidad">Localidad de la vivienda</label>
          <input id="ct-localidad" name="localidad" autoComplete="address-level2" maxLength={120} required {...a11y('localidad')} />
          <FieldError k="localidad" msg={errores.localidad} />
        </div>
      </div>

      <fieldset className="field" {...(err('situacion') ? { 'aria-describedby': 'err-situacion' } : {})}>
        <legend>La vivienda</legend>
        <div className="radios radios--col">
          {SITUACIONES.map((s, i) => (
            <label key={s.id}>
              <input type="radio" id={i === 0 ? 'ct-situacion' : undefined} name="situacion" value={s.id} checked={situacion === s.id} onChange={() => setSituacion(s.id)} />{' '}
              {s.label}
            </label>
          ))}
        </div>
        <FieldError k="situacion" msg={errores.situacion} />
      </fieldset>

      {situacion === 'alquilada' && (
        <fieldset className="field" {...(err('deuda') ? { 'aria-describedby': 'err-deuda' } : {})}>
          <legend>¿El inquilino te debe ya alguna renta?</legend>
          <div className="radios">
            <label>
              <input type="radio" id="ct-deuda" name="deuda" value="no" checked={deuda === 'no'} onChange={() => setDeuda('no')} /> No
            </label>
            <label>
              <input type="radio" name="deuda" value="si" checked={deuda === 'si'} onChange={() => setDeuda('si')} /> Sí
            </label>
          </div>
          {deuda === 'si' && (
            <p className="aviso-pendiente" role="note">
              Este plan es para los impagos que empiecen después del alta. Para una deuda que ya existe te ayudamos con un encargo aparte:{' '}
              <Link href={ENLACE_DEUDA_PREVIA}>{TEXTO_DEUDA_PREVIA}</Link>.
            </p>
          )}
          <FieldError k="deuda" msg={errores.deuda} />
        </fieldset>
      )}

      <p className="small muted">
        No adjuntes aquí el contrato ni otros documentos: después del alta te daremos acceso al área de clientes para subirlos de forma segura.
      </p>

      <div className="contratar-casillas">
        <div>
          <label className="check">
            <input type="checkbox" id="ct-condiciones" name="condiciones" required {...a11y('condiciones')} />
            <span>
              He leído y acepto las <Link href={DEFENSA.rutas.condiciones} target="_blank">condiciones del plan</Link> (versión {DEFENSA.condicionesVersion}),
              incluido el compromiso de {DEFENSA.meses} cuotas mensuales.
            </span>
          </label>
          <FieldError k="condiciones" msg={errores.condiciones} />
        </div>
        <div>
          <label className="check">
            <input type="checkbox" id="ct-privacidad" name="privacidad" required {...a11y('privacidad')} />
            <span>
              He leído la <Link href="/politica-de-privacidad/" target="_blank">política de privacidad</Link>.
            </span>
          </label>
          <FieldError k="privacidad" msg={errores.privacidad} />
        </div>
        <div>
          <label className="check">
            <input type="checkbox" id="ct-inicioInmediato" name="inicioInmediato" />
            <span>
              <strong>Opcional.</strong> Pido que empecéis a trabajar en mi contrato antes de que terminen los 14 días de desistimiento. Sé que, si
              después desisto, pagaré solo la parte proporcional del servicio prestado hasta entonces.
            </span>
          </label>
        </div>
        <FieldError k="version" msg={errores.version} />
      </div>

      <div className="contratar-final">
        <p className="contratar-final__importe">
          Total: <strong>{PRECIO.mensual} al mes</strong>, IVA incluido, durante {DEFENSA.meses} meses ({PRECIO.anual} el primer año).
        </p>
        <button className="btn btn--red" type="submit" disabled={ocupado}>
          {estado === 'enviando' ? 'Preparando el pago…' : estado === 'redirigiendo' ? 'Abriendo la pasarela de pago…' : 'Contratar con obligación de pago'}
        </button>
        <p className="small muted">El pago se hace en la pasarela segura de Stripe. Tu alta se activa cuando Stripe nos confirma el pago.</p>
        {estado === 'error' && (
          <p className="field-error" role="alert">
            No hemos podido abrir el pago. No se ha cobrado nada. Inténtalo de nuevo en unos minutos o escríbenos.
          </p>
        )}
      </div>
    </form>
  );
}
