import { NextResponse } from 'next/server';
import { prisma } from '@/backend/db';
import { sendLeadNotificationEmail } from '@/backend/services/email.service';
import { getContactLinks } from '@/backend/services/config.service';

export function validarPayloadLead(body: Record<string, any>) {
  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim() : '';
  const telefono = typeof body?.telefono === 'string' ? body.telefono.trim() : '';
  const apellido = typeof body?.apellido === 'string' ? body.apellido.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';

  if (!nombre || !telefono) {
    return {
      valid: false as const,
      error: 'Los campos Nombre y Teléfono / WhatsApp son obligatorios.',
    };
  }

  return {
    valid: true as const,
    data: {
      nombre,
      apellido: apellido || null,
      email: email || 'sin-email@mspropiedades.com.ar',
      telefono,
      mensaje: typeof body?.mensaje === 'string' ? body.mensaje.trim() : '',
      propiedadId: body?.propiedadId ? Number(body.propiedadId) : null,
      propiedadCodigo: body?.propiedadCodigo || '',
      propiedadTitulo: body?.propiedadTitulo || '',
    },
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = validarPayloadLead(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const { data } = validation;

    const newLead = await prisma.lead.create({
      data: {
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
        telefono: data.telefono,
        mensaje: data.mensaje,
        propiedadId: data.propiedadId,
        origen: data.propiedadId ? 'ficha_propiedad' : 'contacto_general',
      },
    });

   // 3. Definir destinatario del correo
    const links = await getContactLinks();
    const toEmail = links?.email || 'mspropiedadesindustrial@gmail.com';

    /* 
      ========================================================================
      LÓGICA DESACTIVADA TEMPORALMENTE (ENVÍO POR AGENTE):
      Descomentar cuando los agentes tengan casillas corporativas operativas.
      ========================================================================

      if (propiedadId) {
        const prop = await prisma.propiedad.findUnique({
          where: { id: Number(propiedadId) },
          select: { agente: { select: { email: true } } },
        });

        if (prop?.agente?.email) {
          // Opción A: Enviar solo al agente
          // toEmail = prop.agente.email;

          // Opción B: Enviar al agente Y al correo general centralizado
          // toEmail = `${prop.agente.email}, ${toEmail}`;
        }
      }
    */

    try {
      await sendLeadNotificationEmail({
        leadNombre: data.nombre,
        leadApellido: data.apellido || '',
        leadEmail: data.email,
        leadTelefono: data.telefono,
        mensaje: data.mensaje,
        propiedadCodigo: data.propiedadCodigo,
        propiedadTitulo: data.propiedadTitulo,
        toEmail,
      });
    } catch (err) {
      console.error('❌ Error al enviar email:', err);
    }

    return NextResponse.json(
      { success: true, message: 'Consulta enviada con éxito.', leadId: newLead.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('❌ Error al procesar Lead:', error);
    return NextResponse.json(
      { error: 'Ocurrió un error interno al guardar la consulta.' },
      { status: 500 }
    );
  }
}