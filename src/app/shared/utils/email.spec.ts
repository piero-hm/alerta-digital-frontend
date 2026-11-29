import { MENSAJE_CORREO_INVALIDO, MENSAJE_CORREO_REQUERIDO, validarCorreo } from './email';

describe('utilidades de correo', () => {
  it('acepta correos válidos', () => {
    expect(validarCorreo('nombre@correo.com')).toBe(true);
    expect(validarCorreo('  nombre.apellido@correo.pe  ')).toBe(true);
  });

  it('rechaza correos inválidos', () => {
    expect(validarCorreo('')).toBe(false);
    expect(validarCorreo('nombre@correo')).toBe(false);
    expect(validarCorreo('nombre correo.com')).toBe(false);
    expect(validarCorreo('@correo.com')).toBe(false);
  });

  it('ofrece mensajes amigables', () => {
    expect(MENSAJE_CORREO_REQUERIDO).toContain('correo');
    expect(MENSAJE_CORREO_INVALIDO).toContain('nombre@correo.com');
  });
});
