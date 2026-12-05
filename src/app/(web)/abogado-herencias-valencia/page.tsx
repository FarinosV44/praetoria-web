import { buildMetadata, ogDe } from '@/lib/seo';
import { servicioPorId } from '@/lib/servicios';
import { ServicePage } from '@/components/ServicePage';

const servicio = servicioPorId('civil-herencias')!;

export const metadata = buildMetadata({
  title: servicio.seo!.title,
  description: servicio.seo!.description,
  path: servicio.pagina!,
  image: ogDe(servicio.imagen),
});

export default function HerenciasPage() {
  return <ServicePage servicio={servicio} />;
}
