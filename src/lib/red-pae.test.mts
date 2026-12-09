// node --test src/lib/red-pae.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RED_PAE, redPaeVista } from './red-pae.ts';

const base = { activo: true, fichaUrl: 'https://example.org/ficha', titular: '', comprobado: '2027-01-15' };

test('apagado por defecto: sin distintivo ni mención PAE en la web', () => {
  assert.equal(RED_PAE.activo, false);
  assert.equal(redPaeVista(), null);
});

test('activo sin ficha oficial: sigue oculto', () => {
  assert.equal(redPaeVista({ ...base, fichaUrl: '' }), null);
});

test('activo: sello, gratuidad del DUE y enlace a la ficha', () => {
  const v = redPaeVista(base)!;
  assert.equal(v.sello, 'Punto de Atención al Emprendimiento · Tramitación vía CIRCE');
  assert.match(v.gratuidad, /DUE\) por CIRCE es gratuita/);
  assert.match(v.gratuidad, /se presupuestan por separado/);
  assert.deepEqual(v.enlace, { label: 'Consultar en la Red PAE', href: 'https://example.org/ficha' });
  assert.equal(v.titular, null);
});

test('titular del despacho: se identifica expresamente (con o sin tildes)', () => {
  assert.equal(redPaeVista({ ...base, titular: 'JUAN JOSE FARINOS IBAÑEZ' })!.titular, 'Titular del punto: Juan José Farinós Ibáñez, abogado del despacho.');
});

test('otro titular: se muestra tal como figura', () => {
  assert.equal(redPaeVista({ ...base, titular: 'Otra Entidad' })!.titular, 'Titular del punto: Otra Entidad.');
});
