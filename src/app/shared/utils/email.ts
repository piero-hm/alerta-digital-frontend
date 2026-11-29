export const MENSAJE_CORREO_REQUERIDO = 'Escribe tu correo electrónico.';

export const MENSAJE_CORREO_INVALIDO = 'Escribe un correo válido, por ejemplo nombre@correo.com.';

const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validarCorreo(valor: string): boolean {
  return PATRON_CORREO.test(valor.trim());
}
