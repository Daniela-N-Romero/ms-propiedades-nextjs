import { prisma } from '@/backend/db';
import { sanearParqueIndustrial } from '@/lib/sanitizers';

export async function getAgentes() {
  return prisma.agente.findMany({ orderBy: { nombre: 'asc' } });
}

export async function getPropietarios() {
  return prisma.propietario.findMany({ orderBy: { nombre: 'asc' } });
}

export async function getColegas() {
  return prisma.colega.findMany({ orderBy: { inmobiliaria: 'asc' } });
}

export async function getParques() {
  const parques = await prisma.parqueIndustrial.findMany({
    orderBy: { nombre: 'asc' },
    include: { zona: { include: { padre: true, }, }, },
  });

  return parques.map((p) => sanearParqueIndustrial(p));
}
