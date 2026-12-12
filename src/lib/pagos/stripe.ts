// Cliente mínimo de Stripe para Checkout y verificación de los avisos (webhooks). Sin SDK: dos llamadas HTTP y la
// comprobación de firma documentada por Stripe (HMAC-SHA256 de «t.cuerpo» con el secreto del endpoint).
// Sin dependencias del marco: lo usan la API, el webhook y las pruebas con Node.
//
// STRIPE_API_BASE permite apuntar a un Stripe simulado en las pruebas; en la web nunca se fija.
import { createHmac, timingSafeEqual } from 'node:crypto';

export type SesionCheckout = { id: string; url: string };

export type DatosSesion = {
  contratacion: string;
  producto: string;
  nombreProducto: string;
  importeMensualCent: number;
  email: string;
  urlExito: string;
  urlCancelar: string;
  textoBoton: string;
};

const base = (e: Record<string, string | undefined>) => (e.STRIPE_API_BASE || 'https://api.stripe.com').replace(/\/$/, '');

/** Crea la sesión de Checkout (suscripción mensual en euros). La misma contratación nunca abre dos sesiones. */
export async function crearSesionCheckout(d: DatosSesion, e: Record<string, string | undefined> = process.env): Promise<SesionCheckout> {
  const p = new URLSearchParams({
    mode: 'subscription',
    locale: 'es',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(d.importeMensualCent),
    'line_items[0][price_data][recurring][interval]': 'month',
    'line_items[0][price_data][product_data][name]': d.nombreProducto,
    customer_email: d.email,
    client_reference_id: d.contratacion,
    'metadata[contratacion]': d.contratacion,
    'metadata[producto]': d.producto,
    'subscription_data[metadata][contratacion]': d.contratacion,
    'subscription_data[metadata][producto]': d.producto,
    'custom_text[submit][message]': d.textoBoton,
    success_url: d.urlExito,
    cancel_url: d.urlCancelar,
    // 30 minutos (el mínimo que admite Stripe): una sesión abandonada caduca pronto y se cierra con su aviso
    expires_at: String(Math.floor(Date.now() / 1000) + 31 * 60),
  });
  const r = await fetch(`${base(e)}/v1/checkout/sessions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${e.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': `checkout-${d.contratacion}`,
      'Stripe-Version': '2024-06-20',
    },
    body: p,
    signal: AbortSignal.timeout(15_000),
  });
  const j = (await r.json().catch(() => ({}))) as { id?: string; url?: string; error?: { message?: string } };
  if (!r.ok || !j.id || !j.url) throw new Error(`Stripe respondió ${r.status}${j.error?.message ? `: ${j.error.message.slice(0, 120)}` : ''}`);
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(j.id) || !/^https:\/\//.test(j.url)) throw new Error('Respuesta de Stripe inesperada');
  return { id: j.id, url: j.url };
}

/** Firma un cuerpo como lo haría Stripe (solo para pruebas). */
export function firmar(cuerpo: string, secreto: string, t = Math.floor(Date.now() / 1000)): string {
  return `t=${t},v1=${createHmac('sha256', secreto).update(`${t}.${cuerpo}`).digest('hex')}`;
}

/** true si la cabecera Stripe-Signature corresponde al cuerpo exacto recibido y no es antigua (5 minutos por defecto). */
export function firmaValida(cuerpo: string, cabecera: string | null, secreto: string, tolerancia = 300, ahora = Math.floor(Date.now() / 1000)): boolean {
  if (!cabecera || !secreto) return false;
  const partes = cabecera.split(',').map((x) => x.trim().split('='));
  const t = Number(partes.find(([k]) => k === 't')?.[1]);
  const firmas = partes.filter(([k, v]) => k === 'v1' && /^[0-9a-f]{64}$/.test(v ?? '')).map(([, v]) => Buffer.from(v!, 'hex'));
  if (!Number.isInteger(t) || !firmas.length || Math.abs(ahora - t) > tolerancia) return false;
  const esperada = createHmac('sha256', secreto).update(`${t}.${cuerpo}`).digest();
  return firmas.some((f) => f.length === esperada.length && timingSafeEqual(f, esperada));
}

/** Lo que interesa de un evento de Checkout. Todo lo demás del evento se ignora. */
export type EventoCheckout = {
  id: string;
  tipo: string;
  sesion: string;
  pagado: boolean;
  importeCent: number | null;
  cliente: string;
  suscripcion: string;
  contratacion: string;
  modoPruebas: boolean;
};

export function leerEvento(cuerpo: string): EventoCheckout | null {
  let ev: {
    id?: unknown; type?: unknown; livemode?: unknown;
    data?: { object?: { id?: unknown; payment_status?: unknown; amount_total?: unknown; customer?: unknown; subscription?: unknown; client_reference_id?: unknown; metadata?: { contratacion?: unknown } } };
  };
  try { ev = JSON.parse(cuerpo); } catch { return null; }
  const o = ev?.data?.object;
  if (typeof ev?.id !== 'string' || typeof ev.type !== 'string' || !o || typeof o.id !== 'string') return null;
  const txt = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    id: ev.id,
    tipo: ev.type,
    sesion: o.id,
    pagado: o.payment_status === 'paid',
    importeCent: typeof o.amount_total === 'number' ? o.amount_total : null,
    cliente: txt(o.customer),
    suscripcion: txt(o.subscription),
    contratacion: txt(o.metadata?.contratacion) || txt(o.client_reference_id),
    modoPruebas: ev.livemode !== true,
  };
}
