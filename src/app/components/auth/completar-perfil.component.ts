import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormField, FormRoot, form, pattern, required, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { Dni } from '../../interfaces/auth.interface';
import { AuthService } from '../../services/auth.service';
import { DniService } from '../../services/dni.service';
import { NotificacionService } from '../../services/notificacion.service';
import { mensajeErrorDni, mensajeErrorPerfil, obtenerApiError } from '../../core/utils/errores';
import { ButtonComponent } from '../../shared/ui/button.component';
import { DniConfirmComponent } from '../../shared/ui/dni-confirm.component';
import { FormFieldComponent } from '../../shared/ui/form-field.component';
import { StatusMessageComponent } from '../../shared/ui/status-message.component';
import { StepperComponent } from '../../shared/ui/stepper.component';

type PasoPerfil = 'dni' | 'confirmar' | 'perfil';

interface DniFormModel {
  dni: string;
}

interface PerfilFormModel {
  acepto_datos: boolean;
}

@Component({
  selector: 'app-completar-perfil',
  imports: [
    FormField,
    FormRoot,
    RouterLink,
    ButtonComponent,
    DniConfirmComponent,
    FormFieldComponent,
    StatusMessageComponent,
    StepperComponent,
  ],
  templateUrl: './completar-perfil.component.html',
  styleUrl: './completar-perfil.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompletarPerfilComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly dniService = inject(DniService);
  private readonly router = inject(Router);
  private readonly notificacion = inject(NotificacionService);

  private readonly tituloPaso = viewChild<ElementRef<HTMLHeadingElement>>('tituloPaso');

  readonly pasos = ['Valida tu DNI', 'Revisa tus datos', 'Acepta y termina'];

  readonly paso = signal<PasoPerfil>('dni');
  readonly datosDni = signal<Dni | null>(null);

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
  readonly perfilModelo = signal<PerfilFormModel>({ acepto_datos: false });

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

  readonly perfilForm = form(
    this.perfilModelo,
    (path) => {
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
          const persona = this.datosDni();

          if (!persona) {
            this.paso.set('dni');
            this.enfocarTitulo();
            return { kind: 'dni', message: 'Primero valida tu DNI.' };
          }

          try {
            await this.auth.crearPerfil(persona.dni, field().value().acepto_datos);
            this.notificacion.mostrar('Tu perfil fue creado correctamente.', 'success');
            await this.router.navigate(['/']);
            return null;
          } catch (error) {
            field().markAsTouched();
            return {
              kind: 'perfil',
              message: mensajeErrorPerfil(error),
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

  readonly aceptoError = computed(() => {
    const campo = this.perfilForm.acepto_datos();
    return campo.touched() && campo.invalid() ? campo.errors()[0]?.message : undefined;
  });

  ngOnInit(): void {
    if (this.auth.perfilCompleto()) {
      void this.router.navigate(['/']);
    }
  }

  confirmarDatos(): void {
    this.paso.set('perfil');
    this.enfocarTitulo();
  }

  cambiarDni(): void {
    this.datosDni.set(null);
    this.dniForm().reset();
    this.dniModelo.set({ dni: '' });
    this.perfilForm().reset();
    this.perfilModelo.set({ acepto_datos: false });
    this.paso.set('dni');
    this.enfocarTitulo();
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
