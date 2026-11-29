import { HttpErrorResponse } from '@angular/common/http';

import {
  mensajeErrorDni,
  mensajeErrorPerfil,
  mensajeErrorRegistro,
  mensajeErrorSupabase,
} from './errores';

function errorHttp(status: number, code?: string): HttpErrorResponse {
  return new HttpErrorResponse({
    status,
    error: code ? { code, detail: 'detalle técnico' } : null,
  });
}

describe('traducción de errores', () => {
  it('traduce el DNI no encontrado', () => {
    const mensaje = mensajeErrorDni(errorHttp(404, 'DNI_NO_ENCONTRADO'));

    expect(mensaje).toContain('No encontramos ese DNI');
  });

  it('traduce el DNI inválido', () => {
    const mensaje = mensajeErrorDni(errorHttp(422, 'DNI_INVALIDO'));

    expect(mensaje).toContain('8 números');
  });

  it('traduce el servicio externo no disponible', () => {
    const mensaje = mensajeErrorDni(errorHttp(503, 'SERVICIO_EXTERNO_NO_DISPONIBLE'));

    expect(mensaje).toContain('no está disponible');
  });

  it('traduce el conflicto al crear el perfil', () => {
    const mensaje = mensajeErrorPerfil(errorHttp(409, 'CONFLICTO'));

    expect(mensaje).toContain('ya está asociado');
  });

  it('traduce credenciales inválidas de Supabase', () => {
    const mensaje = mensajeErrorSupabase(new Error('Invalid login credentials'));

    expect(mensaje).toContain('Correo o contraseña incorrectos');
  });

  it('traduce el límite de correos de Supabase', () => {
    const mensaje = mensajeErrorSupabase({
      message: 'Email rate limit exceeded',
    });

    expect(mensaje).toContain('demasiados correos');
  });

  it('delega el error HTTP de registro al mensaje de perfil', () => {
    const mensaje = mensajeErrorRegistro(errorHttp(409, 'CONFLICTO'));

    expect(mensaje).toContain('ya está asociado');
  });

  it('usa un mensaje genérico para errores desconocidos', () => {
    expect(mensajeErrorSupabase(null)).toContain('No pudimos completar');
  });
});
