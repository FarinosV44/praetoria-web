import { MAX_COLABORACION, atender, recibirColaboracion } from '@/lib/recepcion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = (req: Request) => atender(req, MAX_COLABORACION, recibirColaboracion);
