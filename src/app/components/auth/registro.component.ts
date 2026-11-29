import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Dni } from '../../interfaces/auth.interface';
import { AuthService } from '../../services/auth.service';
import { DniService } from '../../services/dni.service';
import { NotificacionService } from '../../services/notificacion.service';
import { mensajeErrorDni, mensajeErrorRegistro, obtenerApiError } from '../../core/utils/errores';
import {
  MENSAJE_CORREO_INVALIDO,
  MENSAJE_CORREO_REQUERIDO,
  validarCorreo,
} from '../../shared/utils/email';
import {
  PASSWORD_MIN_LENGTH,
  etiquetaFortaleza,
  evaluarFortaleza,
  porcentajeFortaleza,
  requisitosPassword,
} from '../../shared/utils/password';
import { ButtonComponent } from '../../shared/ui/button.component';
import { DniConfirmComponent } from '../../shared/ui/dni-confirm.component';
import { FormFieldComponent } from '../../shared/ui/form-field.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { IconTileComponent } from '../../shared/ui/icon-tile.component';
import { StatusMessageComponent } from '../../shared/ui/status-message.component';
import { StepperComponent } from '../../shared/ui/stepper.component';

type PasoRegistro = 'dni' | 'confirmar' | 'cuenta' | 'confirmar-correo';

interface DniFormModel {
  dni: string;
}

interface RegistroFormModel {
  email: string;
  password: string;
  confirmar: string;
  acepto_datos: boolean;
}

@Component({
  selector: 'app-registro',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ButtonComponent,
    DniConfirmComponent,
    FormFieldComponent,
    IconComponent,
    IconTileComponent,
    StatusMessageComponent,
    StepperComponent,
  ],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistroComponent {
  private readonly auth = inject(AuthService);
  private readonly dniService = inject(DniService);
  private readonly router = inject(Router);
  private readonly notificacion = inject(NotificacionService);

  private readonly tituloPaso = viewChild<ElementRef<HTMLHeadingElement>>('tituloPaso');

  readonly pasos = ['Valida tu DNI', 'Revisa tus datos', 'Crea tu cuenta'];

  readonly paso = signal<PasoRegistro>('dni');
  readonly datosDni = signal<Dni | null>(null);
  readonly mostrarPassword = signal(false);
  readonly mostrarConfirmar = signal(false);

  readonly indicePaso = computed(() => {
    switch (this.paso()) {
      case 'dni':
        return 0;
      case 'confirmar':
        return 1;
      default:
        return 2;
    }
  });

  readonly dniModelo = signal<DniFormModel>({ dni: '' });
  readonly registroModelo = signal<RegistroFormModel>({
    email: '',
    password: '',
    confirmar: '',
    acepto_datos: false,
  });

  readonly dniForm = form(
    this.dniModelo,
    (path) => {
      required(path.dni, { message: 'Escribe tu número de DNI.' });
      pattern(path.dni, /^\d{8}$/, {
        message: 'El DNI debe tener exactamente 8 números.',
      });
    },
    {
      submission: {
        action: async (field) => {
          const dni = field().value().dni.trim();

          try {
            const datos = await firstValueFrom(this.dniService.consultar(dni));
            this.datosDni.set(datos);
            this.paso.set('confirmar');
            this.enfocarTitulo();
            return null;
          } catch (error) {
            const mensaje = mensajeErrorDni(error);

            if (this.esErrorDeCampoDni(error)) {
              field.dni().markAsTouched();
              return {
                kind: 'dni',
                message: mensaje,
                fieldTree: field.dni,
              };
            }

            return { kind: 'dni', message: mensaje };
          }
        },
        onInvalid: (field) => {
          field().markAsTouched();
          field().errorSummary()[0]?.fieldTree().focusBoundControl();
        },
      },
    },
  );

  readonly dniError = computed(() => {
    const campo = this.dniForm.dni();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly registroForm = form(
    this.registroModelo,
    (path) => {
      required(path.email, { message: MENSAJE_CORREO_REQUERIDO });
      validate(path.email, ({ value }) => {
        const correo = value();

        if (correo && !validarCorreo(correo)) {
          return { kind: 'correo', message: MENSAJE_CORREO_INVALIDO };
        }

        return null;
      });

      required(path.password, { message: 'Crea una contraseña.' });
      minLength(path.password, PASSWORD_MIN_LENGTH, {
        message: `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`,
      });

      required(path.confirmar, { message: 'Repite tu contraseña.' });
      validate(path.confirmar, ({ value, valueOf }) => {
        if (value() !== valueOf(path.password)) {
          return {
            kind: 'confirmacion',
            message: 'Las contraseñas no coinciden.',
          };
        }

        return null;
      });

      validate(path.acepto_datos, ({ value }) => {
        if (!value()) {
          return {
            kind: 'aceptoDatos',
            message: 'Marca la casilla para aceptar el tratamiento de tus datos.',
          };
        }

        return null;
      });
    },
    {
      submission: {
        action: async (field) => {
          const datos = field().value();
          const persona = this.datosDni();

          if (!persona) {
            this.paso.set('dni');
            this.enfocarTitulo();
            return { kind: 'dni', message: 'Primero valida tu DNI.' };
          }

          try {
            const resultado = await this.auth.registrar(datos.email.trim(), datos.password);

            if (resultado.requiereConfirmacion) {
              this.paso.set('confirmar-correo');
              this.enfocarTitulo();
              return null;
            }

            await this.auth.crearPerfil(persona.dni, datos.acepto_datos);
            this.notificacion.mostrar('Tu cuenta fue creada correctamente.', 'success');
            await this.router.navigate(['/']);
            return null;
          } catch (error) {
            field().markAsTouched();
            return {
              kind: 'registro',
              message: mensajeErrorRegistro(error),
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
    const campo = this.registroForm.email();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly passwordError = computed(() => {
    const campo = this.registroForm.password();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly confirmarError = computed(() => {
    const campo = this.registroForm.confirmar();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly aceptoError = computed(() => {
    const campo = this.registroForm.acepto_datos();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  readonly fortalezaPassword = computed(() => evaluarFortaleza(this.registroModelo().password));
  readonly porcentajePassword = computed(() => porcentajeFortaleza(this.registroModelo().password));
  readonly etiquetaPassword = computed(() => etiquetaFortaleza(this.registroModelo().password));
  readonly requisitosPwd = computed(() => requisitosPassword(this.registroModelo().password));

  confirmarDatos(): void {
    this.paso.set('cuenta');
    this.enfocarTitulo();
  }

  cambiarDni(): void {
    this.datosDni.set(null);
    this.dniForm().reset();
    this.dniModelo.set({ dni: '' });
    this.registroForm().reset();
    this.registroModelo.set({
      email: '',
      password: '',
      confirmar: '',
      acepto_datos: false,
    });
    this.mostrarPassword.set(false);
    this.mostrarConfirmar.set(false);
    this.paso.set('dni');
    this.enfocarTitulo();
  }

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }

  alternarConfirmar(): void {
    this.mostrarConfirmar.update((visible) => !visible);
  }

  private esErrorDeCampoDni(error: unknown): boolean {
    if (!(error instanceof HttpErrorResponse)) {
      return false;
    }

    const apiError = obtenerApiError(error);

    return (
      error.status === 404 ||
      error.status === 422 ||
      apiError?.code === 'DNI_NO_ENCONTRADO' ||
      apiError?.code === 'DNI_INVALIDO'
    );
  }

  private enfocarTitulo(): void {
    setTimeout(() => this.tituloPaso()?.nativeElement.focus(), 0);
  }
}
