import { buildMetadata, ogDe } from '@/lib/seo';
import { enlaceConsulta, servicioPorId } from '@/lib/servicios';
import { ServicePage } from '@/components/ServicePage';
import { PaeCirce } from '@/components/PaeCirce';

const servicio = servicioPorId('mercantil-constitucion')!;

export const metadata = buildMetadata({
  title: servicio.seo!.title,
  description: servicio.seo!.description,
  path: servicio.pagina!,
  image: ogDe(servicio.imagen),
});

export default function CrearEmpresaPage() {
  return (
    <ServicePage servicio={servicio}>
      <PaeCirce consulta={enlaceConsulta(servicio)} />
    </ServicePage>
  );
}
