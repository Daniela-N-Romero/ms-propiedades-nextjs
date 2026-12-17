'use server';

import { prisma } from '@/backend/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const colegaSchema = z.object({
  id: z.number().optional(),
  nombre: z.string().optional().or(z.literal('')).nullable(),
  apellido: z.string().optional().or(z.literal('')).nullable(),
  inmobiliaria: z.string().min(1, 'El nombre de la inmobiliaria es obligatorio'),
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


export type ColegaFormValues = z.infer<typeof colegaSchema>;

export async function saveColegaAction(data: ColegaFormValues, id?: number) {
  try {
    const validated = colegaSchema.parse(data);
    const targetId = id ?? validated.id;

    const payload = {
      nombre: validated.nombre?.trim() || null,
      apellido: validated.apellido?.trim() || null,
      inmobiliaria: validated.inmobiliaria.trim(),
      telefono: validated.telefono?.trim() || null,
      email: validated.email?.trim() || null,
      notasPrivadas: validated.notasPrivadas?.trim() || null,
    };

    const colega = targetId
      ? await prisma.colega.update({ where: { id: targetId }, data: payload })
      : await prisma.colega.create({ data: payload });

    revalidatePath('/admin', 'layout');

    return { success: true, colega };
  } catch (error: any) {
    console.error('Error guardando colega:', error);
    return {
      success: false,
      error: error?.errors?.[0]?.message || 'Error al procesar el colega en la base de datos.',
    };
  }
}

export async function unassignColegaAction(propertyId: number) {
  try {
    await prisma.propiedad.update({
      where: { id: propertyId },
      data: { colegaId: null },
    });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error desvinculando colega:', error);
    return { success: false, error: 'Error al desvincular la propiedad.' };
  }
}

export async function assignColegaAction(propertyId: number, colegaId: number) {
  try {
    await prisma.propiedad.update({
      where: { id: propertyId },
      data: {
        colegaId,
        propietarioId: null,
        origen: 'fromColleague',
      },
    });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error vinculando colega:', error);
    return { success: false, error: 'Error al vincular la propiedad.' };
  }
}

export async function deleteColegaAction(id: number) {
  try {
    await prisma.colega.delete({ where: { id } });
    revalidatePath('/admin', 'layout');
    return { success: true };
  } catch (error) {
    console.error('Error al eliminar colega:', error);
    return {
      success: false,
      error: 'No se pudo eliminar el colega. Verifique que no tenga propiedades asociadas.',
    };
  }
}