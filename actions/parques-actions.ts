'use server';

import { prisma } from '@/backend/db';
import { revalidatePath } from 'next/cache';
import { slugify } from '@/lib/utils-formatting'
import { z } from 'zod';
import { sanearParqueIndustrial } from '@/lib/sanitizers';


const parqueSchema = z.object({
  id: z.number().optional(),
  nombre: z.string().min(2, 'El nombre del parque es obligatorio.'),
  zonaId: z.number({ message: 'Seleccioná Región, Partido y Localidad.' }).min(1, 'La localidad del parque es obligatoria.'),
  direccionAcceso: z.string().min(3, 'La dirección de acceso es obligatoria.'),
  conectividad: z.string().min(3, 'Agregá una referencia básica de conectividad o accesos.'),
  latitud: z.number({ message: 'Marcá la ubicación del parque en el mapa.' }),
  longitud: z.number({ message: 'Marcá la ubicación del parque en el mapa.' }),
  alquilerM2Referencial: z.number().nullable().optional(),
  precioTierraM2Ref: z.number().nullable().optional(),
  esPreventa: z.boolean().optional(),
  fechaEstimadaEntrega: z.string().optional().or(z.literal('')).nullable(),
});

export type ParqueFormInput = z.infer<typeof parqueSchema>;

export async function saveParqueIndustrialAction(data: ParqueFormInput, id?: number) {
  try {
    const validated = parqueSchema.parse(data);
    const targetId = id ?? validated.id;
    const baseSlug = slugify(validated.nombre);

    const payload = {
      nombre: validated.nombre.trim(),
      direccionAcceso: validated.direccionAcceso?.trim() || null,
      conectividad: validated.conectividad?.trim() || null,
      alquilerM2Referencial: validated.alquilerM2Referencial ?? null,
      precioTierraM2Ref: validated.precioTierraM2Ref ?? null,
      latitud: validated.latitud ?? null,
      longitud: validated.longitud ?? null,
      zonaId: validated.zonaId && validated.zonaId > 0 ? validated.zonaId : null,
      esPreventa: Boolean(validated.esPreventa),
      fechaEstimadaEntrega: validated.fechaEstimadaEntrega
        ? new Date(validated.fechaEstimadaEntrega)
        : null,
    };

    const parque = targetId
      ? await prisma.parqueIndustrial.update({
          where: { id: targetId },
          data: payload,
          include: {
            zona: {  include: { padre: true, }, },
          },
        })
      : await prisma.parqueIndustrial.create({
          data: {
            ...payload,
            slug: `${baseSlug}-${Date.now().toString().slice(-4)}`,
          },
          include: {
            zona: { include: { padre: true, }, },
          },
        });

    revalidatePath('/admin', 'layout');

    return {
      success: true,
      parque: sanearParqueIndustrial(parque) // Serializamos Decimal a number para que cruce limpio de Server Action a Client Component
    };
  } catch (error: unknown) {
    console.error('Error guardando parque industrial:', error);
    const message =
      error instanceof z.ZodError
        ? error.issues[0]?.message
        : 'No se pudo guardar el parque industrial.';
    return { success: false, error: message };
  }
}