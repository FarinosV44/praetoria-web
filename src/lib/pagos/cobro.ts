// ¿Se puede cobrar online y en qué modo? Una sola decisión para la página, la API y el webhook.
//
//  - 'apagado': no hay contratación online. Los botones «Contratar» llevan al formulario de contacto y las rutas de
//    contratación responden 404. Es el estado de la web publicada hasta que el despacho apruebe y configure el cobro.
//  - 'pruebas': Stripe en modo de pruebas (claves sk_test_ / rk_test_). Solo en un sitio NO indexable (vista previa o
//    local), con DEFENSA_COBRO=pruebas. Ningún pago es real.
//  - 'real': claves de producción, DEFENSA_COBRO=activo y TODAS las aprobaciones de src/lib/defensa-propietario.ts.
//
// Sin dependencias del marco: lo usan las pruebas con Node.
import { pendientes } from '../defensa-propietario.ts';

export type ModoCobro = 'apagado' | 'pruebas' | 'real';

type Entorno = Record<string, string | undefined>;

export function modoCobro(e: Entorno = process.env): ModoCobro {
  const clave = e.STRIPE_SECRET_KEY ?? '';
  const firma = e.STRIPE_WEBHOOK_SECRET ?? '';
  if (!clave || !/^whsec_[A-Za-z0-9]+$/.test(firma)) return 'apagado';
  const prueba = /^(sk|rk)_test_[A-Za-z0-9]+$/.test(clave);
  const real = /^(sk|rk)_live_[A-Za-z0-9]+$/.test(clave);
  if (prueba && e.DEFENSA_COBRO === 'pruebas' && e.SITE_INDEXABLE !== 'true') return 'pruebas';
  if (real && e.DEFENSA_COBRO === 'activo' && pendientes().length === 0) return 'real';
  return 'apagado';
}

/** Qué falta para poder cobrar de verdad (para la documentación y la previsualización) */
export function faltaParaCobrar(e: Entorno = process.env): string[] {
  const falta: string[] = pendientes().map((p) => `aprobación: ${p}`);
  if (!/^(sk|rk)_live_/.test(e.STRIPE_SECRET_KEY ?? '')) falta.push('STRIPE_SECRET_KEY de producción (sk_live_ o clave restringida rk_live_)');
  if (!/^whsec_/.test(e.STRIPE_WEBHOOK_SECRET ?? '')) falta.push('STRIPE_WEBHOOK_SECRET del endpoint /api/pagos/stripe/ en modo real');
  if (e.DEFENSA_COBRO !== 'activo') falta.push('DEFENSA_COBRO=activo');
  return falta;
}
