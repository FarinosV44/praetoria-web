// node --test src/lib/pagos/pagos.test.mts
// Oferta, modo de cobro, firma de Stripe, validación del alta y de la colaboración. Sin red ni base de datos
// (la sesión de Checkout se prueba contra un Stripe simulado en local).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { APARTE, DEFENSA, DESISTIMIENTO, FAQS_DEFENSA, INCLUYE, NEGOCIACION_PREVIA, NO_ES, PASOS, PRECIO, RENOVACION_BAJA, pendientes, precioAnualCent } from '../defensa-propietario.ts';
import { faltaParaCobrar, modoCobro } from './cobro.ts';
import { crearSesionCheckout, firmaValida, firmar, leerEvento } from './stripe.ts';
import { validarAlta } from './contratacion.ts';
import { validarColaboracion } from '../colaboracion.ts';

test('precio: 9,90 € al mes y 118,80 € el primer año, siempre juntos', () => {
  assert.equal(DEFENSA.precioMensualCent, 990);
  assert.equal(precioAnualCent(), 11880);
  assert.equal(PRECIO.mensual, '9,90 €');
  assert.equal(PRECIO.anual, '118,80 €');
  assert.match(PRECIO.linea, /9,90 €.*118,80 €/);
});

test('la tarifa de la demanda no se inventa: sin importe mientras no esté aprobada', () => {
  assert.equal(DEFENSA.tarifaDemandaCent, null);
  assert.ok(pendientes().includes('tarifaDemanda'));
});

test('ningún texto del plan habla de seguro, póliza, prima o cobertura ni promete resultados', () => {
  const textos = [
    NO_ES, ...INCLUYE.flatMap((i) => [i.titulo, i.texto]), ...APARTE, ...PASOS.flatMap((p) => [p.titulo, p.texto]),
    ...NEGOCIACION_PREVIA.texto, ...NEGOCIACION_PREVIA.incluye, ...FAQS_DEFENSA('guía').flatMap((f) => [f.q, f.a]),
    ...RENOVACION_BAJA.propuesta, RENOVACION_BAJA.publicable, ...DESISTIMIENTO,
  ].join('\n');
  for (const prohibida of [/\bseguros?\b/i, /p[oó]liza/i, /\bprimas?\b/i, /cobertura/i, /\bcubre\b/i, /garantizamos/i, /te aseguramos/i])
    assert.doesNotMatch(textos, prohibida, String(prohibida));
  assert.match(NO_ES, /no te paga ni te adelanta las rentas/);
  assert.match(NO_ES, /Praetoria reclama/);
});

test('la sección del área civil muestra los dos importes vigentes', () => {
  const area = readFileSync(new URL('../areas-content.ts', import.meta.url), 'utf8');
  const seccion = area.slice(area.indexOf("id: 'defensa-al-propietario'"), area.indexOf("id: 'defensa-al-propietario'") + 600);
  assert.ok(seccion.includes(PRECIO.mensual) && seccion.includes(PRECIO.anual));
});

test('modo de cobro: apagado sin claves, pruebas solo fuera de producción, real solo con todo aprobado', () => {
  const pruebas = { STRIPE_SECRET_KEY: 'sk_test_abc', STRIPE_WEBHOOK_SECRET: 'whsec_abc', DEFENSA_COBRO: 'pruebas', SITE_INDEXABLE: 'false' };
  assert.equal(modoCobro({}), 'apagado');
  assert.equal(modoCobro(pruebas), 'pruebas');
  assert.equal(modoCobro({ ...pruebas, SITE_INDEXABLE: 'true' }), 'apagado', 'nunca pruebas en la web indexable');
  assert.equal(modoCobro({ ...pruebas, DEFENSA_COBRO: undefined }), 'apagado');
  assert.equal(modoCobro({ ...pruebas, STRIPE_WEBHOOK_SECRET: '' }), 'apagado', 'sin secreto del webhook no se cobra');
  const real = { STRIPE_SECRET_KEY: 'sk_live_abc', STRIPE_WEBHOOK_SECRET: 'whsec_abc', DEFENSA_COBRO: 'activo', SITE_INDEXABLE: 'true' };
  assert.equal(modoCobro(real), 'apagado', 'con aprobaciones pendientes no se cobra de verdad');
  assert.ok(faltaParaCobrar(real).some((f) => f.includes('tarifaDemanda')));
});

test('firma de Stripe: válida, alterada, antigua o ausente', () => {
  const cuerpo = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed' });
  const ahora = 1_800_000_000;
  const cab = firmar(cuerpo, 'whsec_x', ahora);
  assert.equal(firmaValida(cuerpo, cab, 'whsec_x', 300, ahora), true);
  assert.equal(firmaValida(cuerpo + ' ', cab, 'whsec_x', 300, ahora), false, 'cuerpo alterado');
  assert.equal(firmaValida(cuerpo, cab, 'whsec_y', 300, ahora), false, 'otro secreto');
  assert.equal(firmaValida(cuerpo, cab, 'whsec_x', 300, ahora + 301), false, 'demasiado antigua');
  assert.equal(firmaValida(cuerpo, null, 'whsec_x', 300, ahora), false);
  assert.equal(firmaValida(cuerpo, `t=${ahora},v0=abc`, 'whsec_x', 300, ahora), false);
});

test('evento de Checkout: solo lo necesario, y el modo pruebas se detecta', () => {
  const ev = leerEvento(JSON.stringify({
    id: 'evt_9', type: 'checkout.session.completed', livemode: false,
    data: { object: { id: 'cs_test_1', payment_status: 'paid', amount_total: 990, customer: 'cus_1', subscription: 'sub_1', customer_details: { email: 'x@y.z' }, metadata: { contratacion: 'abc' } } },
  }));
  assert.deepEqual(ev, { id: 'evt_9', tipo: 'checkout.session.completed', sesion: 'cs_test_1', pagado: true, importeCent: 990, cliente: 'cus_1', suscripcion: 'sub_1', contratacion: 'abc', modoPruebas: true });
  assert.equal(leerEvento('no es json'), null);
  assert.equal(leerEvento(JSON.stringify({ id: 'evt_1' })), null);
});

test('sesión de Checkout: suscripción mensual en euros, importe del plan e idempotencia por contratación', async () => {
  let recibido: { cabeceras: Record<string, string | string[] | undefined>; cuerpo: URLSearchParams } | null = null;
  const srv = createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      recibido = { cabeceras: req.headers, cuerpo: new URLSearchParams(b) };
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ id: 'cs_test_abc123', url: 'https://checkout.stripe.com/c/pay/cs_test_abc123' }));
    });
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address() as { port: number };
  try {
    const s = await crearSesionCheckout(
      { contratacion: 'c-1', producto: 'defensa-propietario', nombreProducto: 'Plan', importeMensualCent: 990, email: 'a@b.es', urlExito: 'https://x/ok?s={CHECKOUT_SESSION_ID}', urlCancelar: 'https://x/no', textoBoton: 'Te comprometes…' },
      { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_API_BASE: `http://127.0.0.1:${port}` },
    );
    assert.equal(s.id, 'cs_test_abc123');
    const r = recibido!;
    assert.equal(r.cabeceras['idempotency-key'], 'checkout-c-1');
    assert.equal(r.cabeceras.authorization, 'Bearer sk_test_x');
    assert.equal(r.cuerpo.get('mode'), 'subscription');
    assert.equal(r.cuerpo.get('line_items[0][price_data][currency]'), 'eur');
    assert.equal(r.cuerpo.get('line_items[0][price_data][unit_amount]'), '990');
    assert.equal(r.cuerpo.get('line_items[0][price_data][recurring][interval]'), 'month');
    assert.equal(r.cuerpo.get('metadata[contratacion]'), 'c-1');
    assert.equal(r.cuerpo.get('customer_email'), 'a@b.es');
  } finally {
    srv.close();
  }
});

const altaValida = { nombre: 'Ana Prueba', email: 'ana@ejemplo.test', telefono: '', localidad: 'Valencia', situacion: 'por_alquilar', condiciones: true, privacidad: true, version: DEFENSA.condicionesVersion };

test('alta: datos mínimos, casillas obligatorias y la de inicio inmediato opcional y sin marcar', () => {
  assert.deepEqual(validarAlta(altaValida).errores, {});
  assert.equal(validarAlta(altaValida).datos.inicioInmediato, false);
  const e = validarAlta({ ...altaValida, nombre: '', email: 'x', condiciones: false, privacidad: false }).errores;
  assert.deepEqual(Object.keys(e).sort(), ['condiciones', 'email', 'nombre', 'privacidad']);
  assert.ok(validarAlta({ ...altaValida, version: 'antigua' }).errores.version, 'las condiciones aceptadas deben ser las vigentes');
});

test('alta: una deuda anterior al alta no entra en el plan y se deriva a encargo aparte', () => {
  const alquilada = { ...altaValida, situacion: 'alquilada' };
  assert.ok(validarAlta(alquilada).errores.deuda, 'hay que contestar si ya debe rentas');
  assert.match(validarAlta({ ...alquilada, deuda: 'si' }).errores.deuda ?? '', /encargo aparte/);
  assert.deepEqual(validarAlta({ ...alquilada, deuda: 'no' }).errores, {});
});

test('colaboración: datos breves, correo profesional y privacidad', () => {
  const ok = { nombre: 'Luis', agencia: 'Fincas Turia', tipo: 'administrador', provincia: 'Valencia', email: 'luis@fincasturia.es', volumen: '11-50', privacidad: true };
  assert.equal(validarColaboracion(ok).ok, true);
  const gratis = validarColaboracion({ ...ok, email: 'luis@gmail.com' });
  assert.ok(!gratis.ok && gratis.errores.email);
  const mal = validarColaboracion({ privacidad: false });
  assert.ok(!mal.ok && Object.keys(mal.errores).length === 7);
});
