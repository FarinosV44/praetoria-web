// Avisos de Stripe (webhook). La firma se comprueba sobre el cuerpo exacto recibido. Ver src/lib/pagos/alta.ts.
import { procesarWebhook } from '@/lib/pagos/alta';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const cuerpo = await req.text();
  if (Buffer.byteLength(cuerpo) > 256_000) return new Response('{}', { status: 413 });
  try {
    const r = await procesarWebhook(cuerpo, req.headers.get('stripe-signature'));
    return new Response(JSON.stringify(r.cuerpo), { status: r.status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch (e) {
    // 500: Stripe reintenta. El evento no queda registrado si el alta no se completó.
    console.error(`pagos: error al procesar el aviso de Stripe: ${(e as Error).message.slice(0, 160)}`);
    return new Response('{"ok":false}', { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
