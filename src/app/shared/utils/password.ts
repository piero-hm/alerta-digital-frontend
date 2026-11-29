export const PASSWORD_MIN_LENGTH = 6;

export type FortalezaPassword = 'vacia' | 'debil' | 'media' | 'fuerte';

export interface RequisitoPassword {
  etiqueta: string;
  cumple: boolean;
}

export function requisitosPassword(valor: string): RequisitoPassword[] {
  return [
    {
      etiqueta: `Al menos ${PASSWORD_MIN_LENGTH} caracteres`,
      cumple: valor.length >= PASSWORD_MIN_LENGTH,
    },
    {
      etiqueta: 'Una letra mayúscula',
      cumple: /[A-ZÁÉÍÓÚÜÑ]/.test(valor),
    },
    {
      etiqueta: 'Una letra minúscula',
      cumple: /[a-záéíóúüñ]/.test(valor),
    },
    {
      etiqueta: 'Un número',
      cumple: /\d/.test(valor),
    },
  ];
}

export function evaluarFortaleza(valor: string): FortalezaPassword {
  if (!valor) {
    return 'vacia';
  }

  const cumplidos = requisitosPassword(valor).filter((requisito) => requisito.cumple).length;

  if (valor.length < PASSWORD_MIN_LENGTH || cumplidos <= 1) {
    return 'debil';
  }

  if (cumplidos >= 4 && valor.length >= 10) {
    return 'fuerte';
  }

  if (cumplidos >= 3) {
    return 'media';
  }

  return 'debil';
}

export function porcentajeFortaleza(valor: string): number {
  switch (evaluarFortaleza(valor)) {
    case 'fuerte':
      return 100;
    case 'media':
      return 66;
    case 'debil':
      return 33;
    default:
      return 0;
  }
}

export function etiquetaFortaleza(valor: string): string {
  switch (evaluarFortaleza(valor)) {
    case 'fuerte':
      return 'Contraseña fuerte';
    case 'media':
      return 'Contraseña aceptable';
    case 'debil':
      return 'Contraseña débil';
    default:
      return 'Escribe una contraseña';
  }
}
