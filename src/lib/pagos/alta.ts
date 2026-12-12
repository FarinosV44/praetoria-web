// Contratación online de «Defensa al Propietario» en el servidor: guardar la contratación, abrir Stripe Checkout,
// procesar el aviso firmado de Stripe y enviar las confirmaciones. Solo servidor.
//
// Garantías:
//  - El alta solo se activa con el aviso de Stripe verificado (firma) y el pago confirmado. Volver de Checkout a la
//    página de confirmación NO da de alta a nadie: esa página solo consulta el estado.
//  - Un reintento del mismo evento no duplica nada: el evento se registra en la misma transacción que el alta; si el
//    alta falla, no queda registrado y Stripe lo reintenta.
//  - Los correos se envían después de confirmar la transacción, y solo la primera vez.
import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { poolApp, type Tx } from '@/portal/lib/db';
import { enviarCorreo } from '@/portal/lib/email';
import { env } from '@/portal/lib/env';
import { site } from '@/lib/site';
import { APARTE, DEFENSA, DESISTIMIENTO, INCLUYE, NO_ES, PRECIO, precioAnualCent } from '@/lib/defensa-propietario';
import { modoCobro } from './cobro';
import type { DatosAlta } from './contratacion';
import { crearSesionCheckout, firmaValida, leerEvento } from './stripe';

async function comoPagos<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  const c = await poolApp().connect();
  try {
    await c.query('begin');
    await c.query("select set_config('app.proceso', 'pagos', true)");
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/** Guarda la contratación y devuelve la URL de Stripe Checkout. Lanza si el cobro está apagado. */
export async function iniciarContratacion(d: DatosAlta): Promise<string> {
  const modo = modoCobro();
  if (modo === 'apagado') throw new Error('cobro apagado');
  const { id } = await comoPagos(async (tx) =>
    (await tx.query('select * from portal.contratacion_iniciar($1)', [JSON.stringify({
      producto: DEFENSA.producto, modo: modo === 'real' ? 'real' : 'pruebas',
      nombre: d.nombre, email: d.email, telefono: d.telefono || null, localidad: d.localidad, situacion: d.situacion,
      mensual: DEFENSA.precioMensualCent, anual: precioAnualCent(), meses: DEFENSA.meses,
      version: DEFENSA.condicionesVersion, inicio_inmediato: d.inicioInmediato,
    })])).rows[0] as { id: string });
  const origen = env.origin.replace(/\/$/, '');
  const sesion = await crearSesionCheckout({
    contratacion: id,
    producto: DEFENSA.producto,
    nombreProducto: `${DEFENSA.nombre}: plan anual de servicios jurídicos (12 cuotas mensuales)`,
    importeMensualCent: DEFENSA.precioMensualCent,
    email: d.email,
    urlExito: `${origen}${DEFENSA.rutas.confirmacion}?sesion={CHECKOUT_SESSION_ID}`,
    urlCancelar: `${origen}${DEFENSA.rutas.contratar}?cancelado=1`,
    textoBoton: `Te comprometes a ${DEFENSA.meses} cuotas mensuales de ${PRECIO.mensual} (IVA incluido): ${PRECIO.anual} el primer año.`,
  });
  await comoPagos((tx) => tx.query('select portal.contratacion_sesion($1, $2)', [id, sesion.id]));
  return sesion.url;
}

export type EstadoContratacion = { estado: 'iniciada' | 'confirmada' | 'caducada'; referencia: string; modo: 'pruebas' | 'real' } | null;

/** Estado para la página de confirmación (sin datos personales). */
export async function estadoContratacion(sesion: string): Promise<EstadoContratacion> {
  if (!/^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(sesion)) return null;
  return comoPagos(async (tx) => ((await tx.query('select * from portal.contratacion_estado($1)', [sesion])).rows[0] as EstadoContratacion) ?? null);
}

type Alta = { contratacion: string; referencia: string; solicitud: string; solicitud_ref: string; email: string; nombre: string; nueva: boolean; invitacion: boolean; responsable: string | null };

export type ResultadoWebhook = { status: number; cuerpo: Record<string, unknown> };

/** Procesa un aviso de Stripe. `cuerpo` debe ser el texto EXACTO recibido (la firma se calcula sobre él). */
export async function procesarWebhook(cuerpo: string, firma: string | null): Promise<ResultadoWebhook> {
  const modo = modoCobro();
  if (modo === 'apagado') return { status: 404, cuerpo: { ok: false } };
  if (!firmaValida(cuerpo, firma, process.env.STRIPE_WEBHOOK_SECRET ?? '')) return { status: 400, cuerpo: { ok: false, error: 'firma' } };
  const ev = leerEvento(cuerpo);
  if (!ev) return { status: 400, cuerpo: { ok: false, error: 'evento' } };
  // Un evento de pruebas nunca da de alta en modo real, ni al revés
  if (ev.modoPruebas !== (modo === 'pruebas')) return { status: 200, cuerpo: { ok: true, ignorado: 'modo' } };

  const confirma = (ev.tipo === 'checkout.session.completed' && ev.pagado) || ev.tipo === 'checkout.session.async_payment_succeeded';
  const caduca = ev.tipo === 'checkout.session.expired';
  const token = randomBytes(32).toString('base64url');
  const sha = createHash('sha256').update(token).digest('hex');

  const r = await comoPagos(async (tx) => {
    const nuevo = (await tx.query('select portal.pago_evento_nuevo($1, $2) n', [ev.id, ev.tipo])).rows[0].n as boolean;
    if (!nuevo) return { duplicado: true as const };
    if (caduca) await tx.query('select portal.contratacion_caducar($1)', [ev.sesion]);
    if (!confirma) return { duplicado: false as const };
    const alta = (await tx.query('select * from portal.contratacion_confirmar($1, $2, $3, $4, $5)',
      [ev.sesion, ev.cliente, ev.suscripcion, ev.importeCent, sha])).rows[0] as Alta;
    return { duplicado: false as const, alta };
  });

  if (r.duplicado) return { status: 200, cuerpo: { ok: true, duplicado: true } };
  if (r.alta?.nueva) {
    const enlace = r.alta.invitacion ? `${env.origin.replace(/\/$/, '')}/invitacion/?token=${token}` : null;
    await enviarConfirmaciones(r.alta, enlace, modo === 'pruebas');
  }
  return { status: 200, cuerpo: { ok: true } };
}

const fecha = () =>
  new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(',', '');

export function correoCliente(a: Pick<Alta, 'nombre' | 'referencia'>, enlace: string | null, pruebas: boolean) {
  const origen = site.url;
  const acceso = enlace
    ? `Para subir la documentación, activa tu acceso al área de clientes con este enlace (caduca en 7 días y solo sirve una vez):\n\n${enlace}`
    : `Para subir la documentación, entra en el área de clientes con tu correo y tu contraseña: ${origen}/entrar/`;
  const texto = [
    `Hola, ${a.nombre}:`,
    '',
    `${pruebas ? '[PRUEBA: no se ha cobrado nada] ' : ''}Hemos recibido el pago y tu alta en ${DEFENSA.nombre} ya está activa. Tu referencia es ${a.referencia}.`,
    '',
    'Lo que has contratado',
    `- Plan anual de servicios jurídicos: ${PRECIO.mensual} al mes por vivienda, IVA incluido, durante ${DEFENSA.meses} meses (${PRECIO.anual} el primer año).`,
    ...INCLUYE.map((i) => `- ${i.titulo}. ${i.texto}`),
    '',
    'Lo que va aparte, siempre con presupuesto previo',
    ...APARTE.map((x) => `- ${x}`),
    '',
    NO_ES,
    '',
    `Condiciones aceptadas: versión ${DEFENSA.condicionesVersion}, el ${fecha()}. Puedes consultarlas en ${origen}${DEFENSA.rutas.condiciones}`,
    '',
    'Tu derecho a desistir',
    ...DESISTIMIENTO.map((x) => `- ${x}`),
    '',
    'Siguiente paso',
    `Sube el contrato de alquiler (o el borrador, si aún no lo has firmado), la escritura o nota simple de la vivienda y tu DNI. No los envíes por correo.`,
    '',
    acceso,
    '',
    `Cuando recibamos la documentación te llamaremos para empezar. Si tienes cualquier duda, escríbenos a ${site.email} o llama al ${site.phone}.`,
    '',
    'Un saludo,',
    `${site.name}`,
    `${site.legalName} · CIF ${site.cif}`,
  ].join('\n');
  return { asunto: `${pruebas ? '[PRUEBA] ' : ''}Alta confirmada en ${DEFENSA.nombre} (${a.referencia})`, texto };
}

export function correoDespacho(a: Alta, pruebas: boolean) {
  const origen = env.origin.replace(/\/$/, '');
  const quien = a.responsable
    ? `Responsable: ${a.responsable}. Le toca llamar al cliente cuando suba la documentación (o antes, si hay que preparar el contrato desde cero).`
    : 'SIN RESPONSABLE: la solicitud está en la bandeja común. Asígnala en el panel para que quede claro quién llama al cliente.';
  return {
    asunto: `${pruebas ? '[PRUEBA] ' : ''}Nueva alta en ${DEFENSA.nombre} · ${a.solicitud_ref}`,
    texto: [
      `Alta confirmada por Stripe${pruebas ? ' en MODO PRUEBAS (sin cobro real)' : ''}.`,
      `Contratación: ${a.referencia}. Solicitud: ${a.solicitud_ref}.`,
      quien,
      '',
      `Ficha en el panel: ${origen}/admin/solicitudes/${a.solicitud}/`,
      'La documentación la sube el cliente en el área de clientes; cada documento recibido queda fechado en la solicitud.',
    ].join('\n'),
  };
}

async function enviarConfirmaciones(a: Alta, enlace: string | null, pruebas: boolean) {
  const cli = correoCliente(a, enlace, pruebas);
  const des = correoDespacho(a, pruebas);
  for (const [para, m] of [[a.email, cli], [site.email, des]] as const) {
    try { await enviarCorreo(para, m.asunto, m.texto); }
    catch (e) { console.error(`pagos: no se pudo enviar el correo (${m.asunto.slice(0, 40)}): ${(e as Error).message}`); }
  }
}
