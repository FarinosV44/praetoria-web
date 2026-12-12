// Contratación online (migración 0019) con el rol real portal_app: solo el proceso de pagos, alta idempotente,
// importe comprobado, solicitud con su documentación, responsable configurado e invitación al área de clientes.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

const admin = new pg.Client({ connectionString: process.env.DATABASE_URL_ADMIN });
const app = new pg.Pool({ connectionString: process.env.DATABASE_URL_APP, max: 4 });
const sufijo = randomUUID().slice(0, 8);
let L = '';

async function pagos<T>(fn: (c: pg.PoolClient) => Promise<T>, proceso = 'pagos'): Promise<T> {
  const c = await app.connect();
  try {
    await c.query('begin');
    if (proceso) await c.query("select set_config('app.proceso', $1, true)", [proceso]);
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
const datos = (email: string) => ({
  producto: 'defensa-propietario', modo: 'pruebas', nombre: 'Ana Prueba', email, telefono: '600000000', localidad: 'Valencia',
  situacion: 'alquilada', mensual: 990, anual: 11880, meses: 12, version: '2026-12-borrador-1', inicio_inmediato: true,
});
let n = 0;
async function iniciar(email: string) {
  const sesion = `cs_test_${sufijo}${++n}`;
  await pagos(async (c) => {
    const id = (await c.query('select id from portal.contratacion_iniciar($1)', [JSON.stringify(datos(email))])).rows[0].id;
    await c.query('select portal.contratacion_sesion($1, $2)', [id, sesion]);
  });
  return sesion;
}
const confirmar = (sesion: string, importe = 990, sha = randomBytes(32).toString('hex')) =>
  pagos(async (c) => (await c.query('select * from portal.contratacion_confirmar($1, $2, $3, $4, $5)', [sesion, 'cus_1', 'sub_1', importe, sha])).rows[0]);

before(async () => {
  await admin.connect();
  L = (await admin.query(`insert into identidad."user" (name, email, "emailVerified") values ('Letrada', $1, true) returning id`, [`letrada.${sufijo}@ejemplo.test`])).rows[0].id;
  await admin.query(`insert into portal.personal (user_id, rol, nombre_visible) values ($1, 'abogado', 'Letrada Ficticia')`, [L]);
});
after(async () => {
  await admin.query(`delete from portal.ajustes where clave = 'defensa_propietario.responsable'`);
  await app.end();
  await admin.end();
});

test('solo el proceso de pagos puede iniciar o confirmar contrataciones', async () => {
  await assert.rejects(pagos((c) => c.query('select portal.contratacion_iniciar($1)', [JSON.stringify(datos(`x.${sufijo}@ejemplo.test`))]), ''), /Sin permiso/);
  await assert.rejects(pagos((c) => c.query('select * from portal.contratacion_confirmar($1, $2, $3, $4, $5)', ['cs_test_x', '', '', 990, null]), 'notificador'), /Sin permiso/);
});

test('un evento repetido de Stripe se procesa una sola vez', async () => {
  const id = `evt_${sufijo}dup`;
  const r = await pagos(async (c) => [
    (await c.query('select portal.pago_evento_nuevo($1, $2) n', [id, 'checkout.session.completed'])).rows[0].n,
    (await c.query('select portal.pago_evento_nuevo($1, $2) n', [id, 'checkout.session.completed'])).rows[0].n,
  ]);
  assert.deepEqual(r, [true, false]);
});

test('el alta crea el cliente, la solicitud enviada con su documentación y la invitación; repetirla no duplica nada', async () => {
  const email = `ana.${sufijo}@ejemplo.test`;
  const sesion = await iniciar(email);
  const a = await confirmar(sesion);
  assert.equal(a.nueva, true);
  assert.equal(a.invitacion, true);
  const b = await confirmar(sesion);
  assert.equal(b.nueva, false, 'el reintento devuelve la misma alta');
  assert.equal(b.solicitud, a.solicitud);
  const s = (await admin.query('select estado, tipo_asunto_id, responsable_id from portal.solicitudes where id = $1', [a.solicitud])).rows[0];
  assert.deepEqual([s.estado, s.tipo_asunto_id, s.responsable_id], ['enviada', 'defensa-propietario', null]);
  const req = (await admin.query('select count(*)::int n from portal.requisitos where solicitud_id = $1', [a.solicitud])).rows[0].n;
  assert.ok(req >= 3, 'lista de documentación del portal');
  const usuarios = (await admin.query('select count(*)::int n from identidad."user" where email = $1', [email])).rows[0].n;
  assert.equal(usuarios, 1);
  const inv = (await admin.query('select count(*)::int n from portal.invitaciones i join identidad."user" u on u.id = i.user_id where u.email = $1', [email])).rows[0].n;
  assert.equal(inv, 1, 'el reintento no crea otra invitación');
  const aviso = (await admin.query(`select count(*)::int n from portal.notificaciones where solicitud_id = $1 and destino = 'despacho'`, [a.solicitud])).rows[0].n;
  assert.equal(aviso, 1, 'aviso al despacho');
  const estado = await pagos(async (c) => (await c.query('select * from portal.contratacion_estado($1)', [sesion])).rows[0]);
  assert.equal(estado.estado, 'confirmada');
});

test('si el importe cobrado no coincide con la cuota, no se da de alta', async () => {
  const sesion = await iniciar(`importe.${sufijo}@ejemplo.test`);
  await assert.rejects(confirmar(sesion, 100), /importe/);
  const estado = await pagos(async (c) => (await c.query('select estado from portal.contratacion_estado($1)', [sesion])).rows[0].estado);
  assert.equal(estado, 'iniciada');
});

test('con responsable configurado, la solicitud queda asignada y con el siguiente paso visible para el cliente', async () => {
  await admin.query(`insert into portal.ajustes (clave, valor) values ('defensa_propietario.responsable', $1) on conflict (clave) do update set valor = excluded.valor`, [L]);
  const sesion = await iniciar(`resp.${sufijo}@ejemplo.test`);
  const a = await confirmar(sesion);
  assert.equal(a.responsable, 'Letrada Ficticia');
  const s = (await admin.query('select responsable_id, estado_visible from portal.solicitudes where id = $1', [a.solicitud])).rows[0];
  assert.equal(s.responsable_id, L);
  assert.match(s.estado_visible, /Sube tu contrato/);
  const aviso = (await admin.query(`select count(*)::int n from portal.notificaciones where solicitud_id = $1 and destinatario_id = $2`, [a.solicitud, L])).rows[0].n;
  assert.equal(aviso, 1, 'aviso a la responsable');
});

test('un cliente que ya tiene contraseña no recibe invitación: entra con su cuenta', async () => {
  const email = `existe.${sufijo}@ejemplo.test`;
  const u = (await admin.query(`insert into identidad."user" (name, email, "emailVerified") values ('Cliente', $1, true) returning id`, [email])).rows[0].id;
  await admin.query(`insert into identidad."account" ("accountId", "providerId", "userId", password, "updatedAt") values ($1::text, 'credential', $2::uuid, 'hash', now())`, [u, u]);
  const a = await confirmar(await iniciar(email));
  assert.equal(a.nueva, true);
  assert.equal(a.invitacion, false);
});

test('una sesión caducada se cierra sin alta; una confirmada no se puede caducar', async () => {
  const s1 = await iniciar(`cad.${sufijo}@ejemplo.test`);
  await pagos((c) => c.query('select portal.contratacion_caducar($1)', [s1]));
  assert.equal((await pagos(async (c) => (await c.query('select estado from portal.contratacion_estado($1)', [s1])).rows[0])).estado, 'caducada');
  const s2 = await iniciar(`conf.${sufijo}@ejemplo.test`);
  await confirmar(s2);
  await pagos((c) => c.query('select portal.contratacion_caducar($1)', [s2]));
  assert.equal((await pagos(async (c) => (await c.query('select estado from portal.contratacion_estado($1)', [s2])).rows[0])).estado, 'confirmada');
});
