'use client';
// Piezas de cliente de la confirmación del alta: la espera hasta que llega el aviso de Stripe y la medición del alta.
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DEFENSA } from '@/lib/defensa-propietario';
import { medir } from '@/lib/medicion';

/** Cuenta el alta UNA vez por contratación. Solo un marcador local, sin datos personales ni la referencia en Analytics. */
export function MedirAlta({ referencia }: { referencia: string }) {
  useEffect(() => {
    const clave = `alta-medida-${referencia}`;
    try {
      if (sessionStorage.getItem(clave)) return;
      sessionStorage.setItem(clave, '1');
    } catch {
      /* sin almacenamiento: se mide igualmente */
    }
    medir('alta_confirmada', { servicio: DEFENSA.servicio });
  }, [referencia]);
  return null;
}

/** Mientras Stripe no confirma, vuelve a consultar cada 4 segundos durante dos minutos. */
export function EsperaConfirmacion() {
  const router = useRouter();
  const [intentos, setIntentos] = useState(0);
  useEffect(() => {
    if (intentos >= 30) return;
    const t = window.setTimeout(() => {
      setIntentos((n) => n + 1);
      router.refresh();
    }, 4000);
    return () => window.clearTimeout(t);
  }, [intentos, router]);
  return (
    <div role="status" aria-live="polite">
      <h1>Estamos confirmando el pago</h1>
      <p className="lede">
        {intentos < 30
          ? 'Stripe nos está enviando la confirmación. Esta página se actualizará sola en unos segundos.'
          : 'La confirmación está tardando más de lo normal. Si el pago se completó, recibirás un correo de confirmación en unos minutos.'}
      </p>
    </div>
  );
}
