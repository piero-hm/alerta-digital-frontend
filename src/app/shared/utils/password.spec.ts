import {
  PASSWORD_MIN_LENGTH,
  etiquetaFortaleza,
  evaluarFortaleza,
  porcentajeFortaleza,
  requisitosPassword,
} from './password';

describe('utilidades de contraseña', () => {
  it('usa un mínimo de 6 caracteres', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(6);
  });

  it('marca el largo mínimo como requisito cumplido', () => {
    const corta = requisitosPassword('abc12').find((requisito) => requisito.etiqueta.includes('6'));
    const larga = requisitosPassword('abc123').find((requisito) =>
      requisito.etiqueta.includes('6'),
    );

    expect(corta?.cumple).toBe(false);
    expect(larga?.cumple).toBe(true);
  });

  it('clasifica la fortaleza de la contraseña', () => {
    expect(evaluarFortaleza('')).toBe('vacia');
    expect(evaluarFortaleza('abc')).toBe('debil');
    expect(evaluarFortaleza('Abc123')).toBe('media');
    expect(evaluarFortaleza('Abcdef1234')).toBe('fuerte');
  });

  it('devuelve porcentaje y etiqueta coherentes', () => {
    expect(porcentajeFortaleza('')).toBe(0);
    expect(porcentajeFortaleza('abc')).toBe(33);
    expect(porcentajeFortaleza('Abcdef1234')).toBe(100);
    expect(etiquetaFortaleza('abc')).toBe('Contraseña débil');
    expect(etiquetaFortaleza('Abcdef1234')).toBe('Contraseña fuerte');
  });
});
