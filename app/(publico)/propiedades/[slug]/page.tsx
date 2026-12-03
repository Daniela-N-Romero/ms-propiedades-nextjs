import { notFound } from 'next/navigation';
import { getPropiedadBySlug, getPropiedadesSimilares } from '@/backend/services/property.service';
import { buildPropertyMetadata } from '@/backend/services/seo.service';
import { PropertyFullData } from '@/types/server-data';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/utils-auth';
import { PropiedadDetalleView } from '@/features/propiedades';

interface PageProps {
  params: Promise<{ slug: string }>;
}


// 1. METADATA (Llama al helper externo)
export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;

  try {
    const slug = decodeURIComponent(resolvedParams.slug);
    const propiedad = await getPropiedadBySlug(slug);

    if (propiedad) {
      return buildPropertyMetadata(propiedad as any);
    }
  } catch (error) {
    console.error('Error cargando metadata:', error);
  }
}

// 2. VISTA (Solo renderizado)
export default async function PropertyDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  
  // 2. 🔒 Forzamos la decodificación limpia del slug para limpiar %C3%B1, espacios o acentos
  const slug = decodeURIComponent(resolvedParams.slug);

  // 3. Llamamos a tu servicio original de Prisma con el string purificado
  const propiedadRaw = await getPropiedadBySlug(slug);

  if (!propiedadRaw) {
    // Si sigue dando 404, revisa en tu BD si 'isPublished' está en true para ese registro
    notFound();
  }
  const propiedad = propiedadRaw as unknown as PropertyFullData;

  // Obtenemos hasta 3 propiedades similares
  const similares = await getPropiedadesSimilares(
    propiedad.id,
    propiedad.tipoInmuebleId,
    propiedad.zonaId,
    3
  );

  const cookieStore = await cookies()
  const token = cookieStore.get('admin_token')?.value

  // 2. Verificamos si hay una sesión válida
  const session = token ? await verifySession(token) : null
  const isAdmin = !!session // Será true si el token es válido

 return (
    <PropiedadDetalleView
      propiedad={propiedad}
      similares={similares as unknown as PropertyFullData[]}
      isAdmin={isAdmin}
    />
  );
}