// Alta en «Defensa al Propietario»: valida los datos, guarda la contratación y devuelve la URL de Stripe Checkout.
// Con el cobro apagado (web publicada hasta su aprobación) responde 404: no hay contratación online.
import { pareceAutomatico } from '@/lib/consulta';
import { iniciarContratacion } from '@/lib/pagos/alta';
import { modoCobro } from '@/lib/pagos/cobro';
import { validarAlta } from '@/lib/pagos/contratacion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const json = (status: number, datos: unknown) =>
  new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function POST(req: Request) {
  if (modoCobro() === 'apagado') return json(404, { ok: false });
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return json(415, { ok: false });
  const crudo = await req.text();
  if (Buffer.byteLength(crudo) > 4000) return json(413, { ok: false, error: 'tamano' });
  let raw: Record<string, unknown>;
  try {
    const v: unknown = JSON.parse(crudo);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return json(400, { ok: false });
    raw = v as Record<string, unknown>;
  } catch {
    return json(400, { ok: false });
  }
  if (pareceAutomatico(raw)) return json(422, { ok: false, errores: { envio: 'Vuelve a intentarlo en unos segundos.' } });
  const { datos, errores } = validarAlta(raw);
  if (Object.keys(errores).length) return json(422, { ok: false, errores });
  try {
    return json(200, { ok: true, url: await iniciarContratacion(datos) });
  } catch (e) {
    console.error(`contratar: no se pudo abrir el pago: ${(e as Error).message.slice(0, 160)}`);
    return json(502, { ok: false, error: 'pago' });
  }
}
