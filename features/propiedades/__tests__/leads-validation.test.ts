import { describe, it, expect } from 'vitest';
import { validarPayloadLead } from '@/app/api/leads/route';

describe('validarPayloadLead', () => {
  it('acepta leads rápidos solo con nombre y teléfono (sin apellido ni email)', () => {
    const res = validarPayloadLead({
      nombre: 'Dani MS',
      telefono: '1136444421',
      propiedadId: 12,
    });

    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.data.nombre).toBe('Dani MS');
      expect(res.data.apellido).toBeNull();
      expect(res.data.email).toBe('sin-email@mspropiedades.com.ar');
      expect(res.data.propiedadId).toBe(12);
    }
  });

  it('rechaza si falta nombre o teléfono', () => {
    const resSinTel = validarPayloadLead({ nombre: 'Dani MS', telefono: '' });
    expect(resSinTel.valid).toBe(false);

    const resSinNombre = validarPayloadLead({ nombre: '', telefono: '1136444421' });
    expect(resSinNombre.valid).toBe(false);
  });
});