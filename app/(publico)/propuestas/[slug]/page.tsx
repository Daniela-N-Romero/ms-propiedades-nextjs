import { PropuestasService } from "@/features/propuestas/services/propuesta.service";
import { PropuestaDetalleView } from "@/features/propuestas";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PropuestaDinamicaPage({ params }: Props) {
  const { slug } = await params;

  // Consulta desacoplada a través del servicio
  const propuesta = await PropuestasService.obtenerPorSlug(slug);

  return <PropuestaDetalleView propuesta={propuesta} />;
}