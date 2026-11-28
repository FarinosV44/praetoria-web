// node --test src/lib/embudos/embudos.test.mts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decidir, UI } from './tipos.ts';
import { embudoEnvases } from './envases.ts';
import { EMBUDOS_ES } from './empresa.ts';
import { limpiarParametros } from '../medicion.ts';

const envases = embudoEnvases('es');
const base = { situacion: 'empiezo', establecimiento: 'ue', canal: 'marketplace', receptor: 'consumidor', distribuidor: 'no', tipo: 'domestico', volumen: 'hasta-1500kg', env: 'no', plazo: 'marketplace' };

test('envases: empresa de la UE sin número que vende por marketplace → alta con representante', () => {
  assert.equal(decidir(envases, base), 'alta');
});

test('envases: un requerimiento de la Administración manda sobre todo lo demás', () => {
  assert.equal(decidir(envases, { ...base, plazo: 'administracion', env: 'si' }), 'regularizacion');
});

test('envases: con distribuidor que compra y revende, probablemente declara otro operador', () => {
  assert.equal(decidir(envases, { ...base, canal: 'b2b', receptor: 'empresa', distribuidor: 'si' }), 'otro-operador');
});

test('envases: empresa establecida en España → se inscribe por sí misma', () => {
  assert.equal(decidir(envases, { ...base, establecimiento: 'espana' }), 'propia');
});

test('envases: ya registrados → gestión anual', () => {
  assert.equal(decidir(envases, { ...base, situacion: 'registrado', env: 'si' }), 'gestion');
});

test('envases: con muchas respuestas «no lo sé» el resultado es revisión manual', () => {
  const r = Object.fromEntries(Object.keys(base).map((k) => [k, 'no-se']));
  assert.equal(decidir(envases, r), 'manual');
  assert.equal(decidir(envases, {}), 'manual');
});

test('envases: los tres idiomas comparten preguntas, opciones y resultados', () => {
  const es = embudoEnvases('es');
  for (const lang of ['en', 'fr'] as const) {
    const e = embudoEnvases(lang);
    assert.deepEqual(e.preguntas.map((p) => [p.id, p.opciones.map((o) => o.id)]), es.preguntas.map((p) => [p.id, p.opciones.map((o) => o.id)]));
    assert.deepEqual(Object.keys(e.resultados).sort(), Object.keys(es.resultados).sort());
    for (const p of e.preguntas) for (const o of p.opciones) assert.ok(o.label, `${lang}: falta texto para ${p.id}/${o.id}`);
    assert.ok(UI[lang].revisar && UI[lang].presupuesto);
  }
});

test('todos los embudos: cada regla apunta a un resultado existente y a opciones válidas', () => {
  for (const e of [envases, ...Object.values(EMBUDOS_ES)]) {
    assert.ok(e.resultados.manual, `${e.id}: falta el resultado «manual»`);
    for (const r of e.reglas) {
      assert.ok(e.resultados[r.resultado], `${e.id}: resultado inexistente ${r.resultado}`);
      for (const [k, vs] of Object.entries(r.cuando)) {
        const p = e.preguntas.find((x) => x.id === k);
        assert.ok(p, `${e.id}: pregunta inexistente ${k}`);
        for (const v of vs) assert.ok(p!.opciones.some((o) => o.id === v), `${e.id}: opción inexistente ${k}=${v}`);
      }
    }
  }
});

test('analítica: los ids de embudo y de resultado pasan el filtro de parámetros seguros', () => {
  for (const e of [envases, embudoEnvases('en'), embudoEnvases('fr'), ...Object.values(EMBUDOS_ES)]) {
    for (const id of Object.keys(e.resultados)) {
      assert.deepEqual(limpiarParametros({ herramienta: e.id, tipo: id }), { herramienta: e.id, tipo: id });
    }
  }
});
