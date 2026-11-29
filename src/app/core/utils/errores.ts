import { HttpErrorResponse } from '@angular/common/http';

import { ApiError } from '../../interfaces/api-error.interface';

export function obtenerApiError(error: unknown): ApiError | null {
  if (!(error instanceof HttpErrorResponse)) {
    return null;
  }

  const cuerpo: unknown = error.error;

  if (
    typeof cuerpo === 'object' &&
    cuerpo !== null &&
    'code' in cuerpo &&
    'detail' in cuerpo &&
    typeof (cuerpo as { code: unknown }).code === 'string' &&
    typeof (cuerpo as { detail: unknown }).detail === 'string'
  ) {
    return {
      code: (cuerpo as { code: string }).code,
      detail: (cuerpo as { detail: string }).detail,
    };
  }

  return null;
}

export function esFaltaPerfil(error: unknown): boolean {
  const apiError = obtenerApiError(error);

  return apiError?.code === 'SIN_PERMISO' && apiError.detail.toLowerCase().includes('perfil');
}

export function mensajeErrorApi(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No pudimos conectarnos con el servidor. Revisa tu conexión e intenta nuevamente.';
    }

    const apiError = obtenerApiError(error);

    if (apiError) {
      if (apiError.code === 'ERROR_INTERNO') {
        return 'Ocurrió un error en el servidor. Intenta nuevamente en unos minutos.';
      }

      if (apiError.code === 'NO_AUTENTICADO') {
        return 'Tu sesión expiró. Vuelve a iniciar sesión.';
      }

      if (apiError.code === 'SERVICIO_EXTERNO_NO_DISPONIBLE') {
        return 'El servicio no está disponible en este momento. Intenta más tarde.';
      }

      return apiError.detail;
    }

    if (error.status === 404) {
      return 'No encontramos la información que buscabas.';
    }

    if (error.status === 401) {
      return 'Tu sesión expiró. Vuelve a iniciar sesión.';
    }

    if (error.status === 403) {
      return 'No tienes permiso para realizar esta acción.';
    }

    if (error.status === 409) {
      return 'La información cambió mientras la revisabas. Actualiza e intenta de nuevo.';
    }

    if (error.status === 422) {
      return 'Revisa los datos ingresados e intenta nuevamente.';
    }

    if (error.status >= 500) {
      return 'Ocurrió un error en el servidor. Intenta nuevamente en unos minutos.';
    }
  }

  return 'No pudimos completar la acción. Intenta nuevamente.';
}

export function mensajeErrorDni(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiError = obtenerApiError(error);

    if (apiError) {
      if (apiError.code === 'DNI_INVALIDO') {
        return 'El DNI debe tener 8 números. Revísalo e intenta de nuevo.';
      }

      if (apiError.code === 'DNI_NO_ENCONTRADO') {
        return 'No encontramos ese DNI. Revisa que esté bien escrito.';
      }

      if (apiError.code === 'SERVICIO_EXTERNO_NO_DISPONIBLE') {
        return 'El servicio de consulta no está disponible en este momento. Intenta más tarde.';
      }

      if (apiError.code === 'ERROR_INTERNO') {
        return 'Ocurrió un error al consultar el DNI. Intenta nuevamente en unos minutos.';
      }
    }

    if (error.status === 404) {
      return 'No encontramos ese DNI. Revisa que esté bien escrito.';
    }

    if (error.status === 422) {
      return 'El DNI debe tener 8 números. Revísalo e intenta de nuevo.';
    }

    if (error.status === 503) {
      return 'El servicio de consulta no está disponible en este momento. Intenta más tarde.';
    }
  }

  return mensajeErrorApi(error);
}

export function mensajeErrorPerfil(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const apiError = obtenerApiError(error);

    if (apiError) {
      if (apiError.code === 'CONFLICTO') {
        return 'Ese DNI ya está asociado a otra cuenta. Si crees que es un error, contáctanos.';
      }

      if (apiError.code === 'DNI_NO_ENCONTRADO') {
        return 'No encontramos ese DNI. Revisa que esté bien escrito.';
      }

      if (apiError.code === 'DNI_INVALIDO') {
        return 'El DNI debe tener 8 números. Revísalo e intenta de nuevo.';
      }

      if (apiError.code === 'NO_AUTENTICADO') {
        return 'Tu sesión expiró. Vuelve a iniciar sesión.';
      }
    }

    if (error.status === 409) {
      return 'Ese DNI ya está asociado a otra cuenta. Si crees que es un error, contáctanos.';
    }
  }

  return mensajeErrorApi(error);
}

export function mensajeErrorRegistro(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    return mensajeErrorPerfil(error);
  }

  return mensajeErrorSupabase(error);
}

export function mensajeErrorSupabase(error: unknown): string {
  const mensaje =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';

  const normalizado = mensaje.toLowerCase();

  if (normalizado.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Revísalos e intenta de nuevo.';
  }

  if (normalizado.includes('user already registered')) {
    return 'Ya existe una cuenta con ese correo. Puedes iniciar sesión.';
  }

  if (normalizado.includes('email not confirmed')) {
    return 'Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.';
  }

  if (
    normalizado.includes('password should be at least') ||
    normalizado.includes('weak password')
  ) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }

  if (normalizado.includes('email address is invalid') || normalizado.includes('invalid email')) {
    return 'El correo no es válido. Revísalo e intenta de nuevo.';
  }

  if (normalizado.includes('signup is disabled')) {
    return 'El registro no está disponible en este momento. Intenta más tarde.';
  }

  if (normalizado.includes('email rate limit') || normalizado.includes('over email rate limit')) {
    return 'Enviamos demasiados correos seguidos. Espera unos minutos e intenta de nuevo.';
  }

  if (normalizado.includes('rate limit') || normalizado.includes('too many requests')) {
    return 'Demasiados intentos. Espera un momento e intenta de nuevo.';
  }

  if (normalizado.includes('user not found')) {
    return 'No existe una cuenta con ese correo.';
  }

  if (normalizado.includes('failed to fetch') || normalizado.includes('network error')) {
    return 'No pudimos conectarnos con el servidor. Revisa tu conexión e intenta nuevamente.';
  }

  if (normalizado.includes('invalid api key') || normalizado.includes('apikey')) {
    return 'La configuración de autenticación no es válida. Contacta al administrador.';
  }

  return 'No pudimos completar la operación de autenticación. Intenta nuevamente.';
}
