// Recorrido completo de «Defensa al Propietario» en MODO PRUEBAS, contra la app real (Next + Postgres + SMTP local)
// y un Stripe simulado (API de Checkout y avisos firmados con el mismo algoritmo que Stripe).
//
// Preparación (ver docs/DEFENSA-PROPIETARIO.md):
//   STRIPE_SECRET_KEY=sk_test_local STRIPE_WEBHOOK_SECRET=whsec_local DEFENSA_COBRO=pruebas SITE_INDEXABLE=false \
//   STRIPE_API_BASE=http://127.0.0.1:4243 npm run build && (mismas variables) npx next start -p 3100
//   npx tsx portal/scripts/smtp-dev.ts   (SMTP_HOST=127.0.0.1 SMTP_PORT=2525 en el servidor)
//   CHROMIUM_PATH=… npx playwright test -c portal/playwright.config.ts defensa-pago
import { expect, test, type Page } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import { mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';
import { firmar } from '../../../src/lib/pagos/stripe.ts';

const SECRETO = process.env.STRIPE_WEBHOOK_SECRET ?? 'whsec_local';
const CORREOS = join(import.meta.dirname, '..', '..', '.dev', 'correo');
const db = new pg.Client({ connectionString: process.env.DATABASE_URL_ADMIN });
type Sesion = { id: string; exito: string; cancelar: string; email: string; importe: number; contratacion: string };
const sesiones: Sesion[] = [];
let stripe: Server;

test.beforeAll(async () => {
  await db.connect();
  rmSync(CORREOS, { recursive: true, force: true });
  mkdirSync(CORREOS, { recursive: true });
  // Stripe simulado: crea sesiones de Checkout y guarda lo que recibe
  stripe = createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      const p = new URLSearchParams(b);
      const id = `cs_test_${Date.now()}${sesiones.length}`;
      sesiones.push({ id, exito: p.get('success_url')!.replace('{CHECKOUT_SESSION_ID}', id), cancelar: p.get('cancel_url')!, email: p.get('customer_email')!,
        importe: Number(p.get('line_items[0][price_data][unit_amount]')), contratacion: p.get('metadata[contratacion]')! });
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify({ id, url: `https://checkout.stripe.test/c/pay/${id}` }));
    });
  });
  await new Promise<void>((r) => stripe.listen(4243, '127.0.0.1', r));
});
test.afterAll(async () => {
  stripe.close();
  await db.end();
});

/** Aviso de Stripe firmado. Devuelve el estado HTTP y el cuerpo de la respuesta. */
async function aviso(page: Page, tipo: string, s: Sesion, idEvento: string, secreto = SECRETO) {
  const cuerpo = JSON.stringify({
    id: idEvento, type: tipo, livemode: false,
    data: { object: { id: s.id, payment_status: tipo === 'checkout.session.completed' ? 'paid' : 'unpaid', amount_total: s.importe, customer: 'cus_test1', subscription: 'sub_test1', metadata: { contratacion: s.contratacion } } },
  });
  const r = await page.request.post('/api/pagos/stripe/', { data: cuerpo, headers: { 'content-type': 'application/json', 'stripe-signature': firmar(cuerpo, secreto) } });
  return { status: r.status(), json: await r.json().catch(() => ({})) };
}

async function rellenarYPagar(page: Page, email: string) {
  await page.route('https://checkout.stripe.test/**', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>Stripe Checkout (simulado)</h1>' }));
  await page.goto('/defensa-al-propietario/');
  await page.locator('.page-head').getByRole('link', { name: 'Contratar Defensa al Propietario' }).click();
  await expect(page).toHaveURL(/\/defensa-al-propietario\/contratar\/$/);
  await page.getByLabel('Nombre y apellidos').fill('Persona Ficticia');
  await page.getByLabel('Correo electrónico').fill(email);
  await page.getByLabel('Localidad de la vivienda').fill('Valencia');
  await page.getByRole('radio', { name: /Voy a alquilarla/ }).check();
  await page.getByLabel(/condiciones del plan/).check();
  await page.getByLabel(/política de privacidad/).check();
  await page.waitForTimeout(3100);
  await page.getByRole('button', { name: 'Contratar con obligación de pago' }).click();
  await expect(page.getByRole('heading', { name: 'Stripe Checkout (simulado)' })).toBeVisible();
  return sesiones.at(-1)!;
}

test('resumen previo: precio, periodicidad, duración, renovación, gastos aparte, desistimiento y casilla de inicio sin marcar', async ({ page }) => {
  await page.goto('/defensa-al-propietario/contratar/');
  const resumen = page.locator('.contratar-resumen');
  for (const t of ['9,90 € al mes por vivienda, IVA incluido', '118,80 €', 'Cobro mensual', '12 meses', 'Qué va aparte', 'Renovación y baja', 'Propuesta pendiente de aprobación', '14 días naturales'])
    await expect(resumen).toContainText(t);
  await expect(page.getByLabel(/Pido que empecéis a trabajar/)).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Contratar con obligación de pago' })).toBeVisible();
  await expect(page.locator('.contratar-final')).toContainText('118,80 € el primer año');
  // Una deuda previa no se puede contratar: se deriva al encargo puntual
  await page.getByRole('radio', { name: /Ya está alquilada/ }).check();
  await page.getByRole('radio', { name: 'Sí' }).check();
  await expect(page.getByRole('link', { name: 'Mi inquilino ya me debe rentas' }).first()).toHaveAttribute('href', '/contacto/?servicio=civil-desahucio-impago');
});

test('pago correcto: el alta solo se activa con el aviso firmado; un aviso repetido no duplica nada', async ({ page }) => {
  const email = `pago.${Date.now()}@ejemplo.test`;
  const s = await rellenarYPagar(page, email);
  expect(s.importe).toBe(990);
  expect(s.email).toBe(email);

  // Volver de Stripe antes del aviso no da de alta a nadie
  await page.goto(s.exito);
  await expect(page.getByRole('heading', { name: 'Estamos confirmando el pago' })).toBeVisible();

  // Firma falsa: rechazado
  expect((await aviso(page, 'checkout.session.completed', s, `evt_falso${Date.now()}`, 'whsec_otro')).status).toBe(400);

  const evento = `evt_ok${Date.now()}`;
  const primero = await aviso(page, 'checkout.session.completed', s, evento);
  expect(primero).toEqual({ status: 200, json: { ok: true } });
  const repetido = await aviso(page, 'checkout.session.completed', s, evento);
  expect(repetido).toEqual({ status: 200, json: { ok: true, duplicado: true } });
  // Otro evento distinto para la misma sesión (p. ej. reintento con otro id) tampoco duplica el alta
  expect((await aviso(page, 'checkout.session.completed', s, `evt_otro${Date.now()}`)).status).toBe(200);

  await expect(page.getByRole('heading', { name: 'Alta confirmada' })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('main')).toContainText('Prueba: no se ha cobrado nada');

  const c = (await db.query('select estado, inicio_inmediato, solicitud_id from portal.contrataciones where email = $1', [email])).rows;
  expect(c).toHaveLength(1);
  expect(c[0].estado).toBe('confirmada');
  expect(c[0].inicio_inmediato).toBe(false);
  const sol = (await db.query('select count(*)::int n from portal.solicitudes s join identidad."user" u on u.id = s.cliente_id where u.email = $1', [email])).rows[0].n;
  expect(sol).toBe(1);

  // Correos: uno al cliente (condiciones, importe, siguiente paso e invitación) y uno al despacho, una sola vez
  await expect.poll(() => readdirSync(CORREOS).length, { timeout: 10_000 }).toBeGreaterThanOrEqual(2);
  const correos = readdirSync(CORREOS).map((f) => JSON.parse(readFileSync(join(CORREOS, f), 'utf8')) as { to: string; subject: string; text: string });
  const cliente = correos.filter((m) => m.to.includes(email));
  expect(cliente).toHaveLength(1);
  expect(cliente[0]!.subject).toMatch(/^\[PRUEBA\] Alta confirmada en Defensa al Propietario/);
  for (const t of ['9,90 € al mes', '118,80 €', 'Condiciones aceptadas: versión', '/invitacion/?token=', 'Sube el contrato de alquiler', 'desistir'])
    expect(cliente[0]!.text).toContain(t);
  const despacho = correos.filter((m) => m.subject.includes('Nueva alta en Defensa al Propietario'));
  expect(despacho).toHaveLength(1);
  expect(despacho[0]!.text).toMatch(/SIN RESPONSABLE|Responsable:/);
  expect(despacho[0]!.text).not.toContain(email);
});

test('cancelación: no se cobra ni se da de alta, y la sesión caducada queda cerrada', async ({ page }) => {
  const email = `cancela.${Date.now()}@ejemplo.test`;
  const s = await rellenarYPagar(page, email);
  await page.goto(s.cancelar);
  await expect(page.locator('main')).toContainText('Has cancelado el pago y no se ha cobrado nada');
  expect((await aviso(page, 'checkout.session.expired', s, `evt_exp${Date.now()}`)).status).toBe(200);
  await page.goto(s.exito);
  await expect(page.getByRole('heading', { name: 'El pago no se completó' })).toBeVisible();
  const c = (await db.query('select estado, solicitud_id from portal.contrataciones where email = $1', [email])).rows[0];
  expect(c.estado).toBe('caducada');
  expect(c.solicitud_id).toBeNull();
});
