'use server';

import { prisma } from '@/backend/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const propietarioSchema = z.object({
  id: z.number().optional(),
  nombre: z.string().min(1, 'El nombre es obligatorio'),
  apellido: z.string().optional().or(z.literal('')).nullable(),
  telefono: z
  .string()
  .optional()
  .or(z.literal(''))
  .nullable()
  .refine(
    (val) => {
      if (!val || val.trim() === '') return true; // es opcional
      return /^\d{10,}$/.test(val.trim());
    },
    { message: 'El teléfono debe contener solo números y al menos 10 dígitos.' }
  ),
  email: z.string().email('Email inválido').optional().or(z.literal('')).nullable(),
  notasPrivadas: z.string().optional().or(z.literal('')).nullable(),
});

export type PropietarioFormInput = z.infer<typeof propietarioSchema>;

export async function savePropietarioAction(data: PropietarioFormInput, id?: number) {
  try {
    const validated = propietarioSchema.parse(data);
    const targetId = id ?? validated.id;

    // Sanitización limpia: si viene "" o espacios, se convierte en null
    const payload = {
      nombre: validated.nombre.trim(),
      apellido: validated.apellido?.trim() || null,
      telefono: validated.telefono?.trim() || null,
      email: validated.email?.trim() || null,
      notasPrivadas: validated.notasPrivadas?.trim() || null,
    };

    const propietario = targetId
      ? await prisma.propietario.update({ where: { id: targetId }, data: payload })
      : await prisma.propietario.create({ data: payload });

    revalidatePath('/admin', 'layout');

    return { success: true, propietario };
  } catch (error: any) {
    console.error('Error guardando propietario:', error);
    return {
      success: false,
      error: error?.errors?.[0]?.message || 'No se pudo guardar el propietario.',
    };
  }
}

export async function unassignPropietarioAction(propertyId: number) {
  try {
    await prisma.propiedad.update({
      where: { id: propertyId },
      data: { propietarioId: null },
    });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error desvinculando propietario:', error);
    return { success: false, error: 'Error al desvincular la propiedad.' };
  }
}

export async function assignPropietarioAction(propertyId: number, propietarioId: number) {
  try {
    await prisma.propiedad.update({
      where: { id: propertyId },
      data: {
        propietarioId,
        colegaId: null,
        origen: 'own',
      },
    });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error vinculando propietario:', error);
    return { success: false, error: 'Error al vincular la propiedad.' };
  }
}

export async function deletePropietarioAction(id: number) {
  try {
    await prisma.propietario.delete({ where: { id } });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar propietario:', error);
    return { success: false, error: 'No se pudo eliminar el propietario. Verifique que no tenga propiedades asociadas.' };
  }
}