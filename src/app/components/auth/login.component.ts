import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, minLength, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { NotificacionService } from '../../services/notificacion.service';
import { mensajeErrorApi, mensajeErrorSupabase } from '../../core/utils/errores';
import {
  MENSAJE_CORREO_INVALIDO,
  MENSAJE_CORREO_REQUERIDO,
  validarCorreo,
} from '../../shared/utils/email';
import { PASSWORD_MIN_LENGTH } from '../../shared/utils/password';
import { ButtonComponent } from '../../shared/ui/button.component';
import { FormFieldComponent } from '../../shared/ui/form-field.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { StatusMessageComponent } from '../../shared/ui/status-message.component';

interface LoginFormModel {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ButtonComponent,
    FormFieldComponent,
    IconComponent,
    StatusMessageComponent,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificacion = inject(NotificacionService);

  readonly modelo = signal<LoginFormModel>({ email: '', password: '' });
  readonly mostrarPassword = signal(false);

  readonly form = form(
    this.modelo,
    (path) => {
      required(path.email, { message: MENSAJE_CORREO_REQUERIDO });
      validate(path.email, ({ value }) => {
        const correo = value();

        if (correo && !validarCorreo(correo)) {
          return { kind: 'correo', message: MENSAJE_CORREO_INVALIDO };
        }

        return null;
      });

      required(path.password, { message: 'Escribe tu contraseña.' });
      minLength(path.password, PASSWORD_MIN_LENGTH, {
        message: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
      });
    },
    {
      submission: {
        action: async (field) => {
          const datos = field().value();

          try {
            await this.auth.login(datos.email.trim(), datos.password);

            if (!this.auth.perfilCompleto()) {
              this.notificacion.mostrar('Debes completar tu perfil para continuar.', 'info');
              await this.router.navigate(['/auth/completar-perfil']);
              return null;
            }

            this.notificacion.mostrar('Bienvenido de vuelta.', 'success');
            await this.router.navigate(['/']);
            return null;
          } catch (error) {
            field().markAsTouched();
            return {
              kind: 'autenticacion',
              message:
                error instanceof HttpErrorResponse
                  ? mensajeErrorApi(error)
                  : mensajeErrorSupabase(error),
            };
          }
        },
        onInvalid: (field) => {
          field().markAsTouched();
          field().errorSummary()[0]?.fieldTree().focusBoundControl();
        },
      },
    },
  );

  readonly emailError = computed(() => {
    const campo = this.form.email();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly passwordError = computed(() => {
    const campo = this.form.password();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }
}
