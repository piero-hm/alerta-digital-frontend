import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { Dni } from '../../interfaces/auth.interface';
import { ButtonComponent } from './button.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-dni-confirm',
  standalone: true,
  imports: [ButtonComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dni-confirm">
      <div class="dni-confirm__head">
        <span class="dni-confirm__icon" aria-hidden="true">
          <app-icon name="exito" [size]="26" />
        </span>
        <div>
          <p class="dni-confirm__status">DNI encontrado</p>
          <h2 class="dni-confirm__title">¿Estos son tus datos?</h2>
          <p class="dni-confirm__sub">
            Revisa que el nombre coincida con tu documento de identidad.
          </p>
        </div>
      </div>

      <dl class="dni-confirm__list">
        <div>
          <dt>DNI</dt>
          <dd>{{ datos.dni }}</dd>
        </div>
        <div>
          <dt>Nombres</dt>
          <dd>{{ datos.nombres }}</dd>
        </div>
        <div>
          <dt>Apellidos</dt>
          <dd>{{ apellidos }}</dd>
        </div>
      </dl>

      <div class="dni-confirm__actions">
        <app-button
          type="button"
          variant="primary"
          size="lg"
          [fullWidth]="true"
          (click)="confirmar.emit()"
        >
          Sí, soy yo
        </app-button>
        <app-button
          type="button"
          variant="secondary"
          size="lg"
          [fullWidth]="true"
          (click)="cambiar.emit()"
        >
          No, cambiar DNI
        </app-button>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .dni-confirm {
        display: flex;
        flex-direction: column;
        gap: 20px;
        margin-top: 24px;
        padding: 24px;
        background: var(--surface-2);
        border: 1px solid var(--border);
        border-radius: 16px;
      }
      .dni-confirm__head {
        display: flex;
        align-items: flex-start;
        gap: 14px;
      }
      .dni-confirm__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        border-radius: 12px;
        background: var(--success-soft);
        color: var(--success);
        border: 1px solid var(--success);
      }
      .dni-confirm__status {
        margin: 0 0 2px;
        font-size: 0.875rem;
        line-height: 1.3;
        font-weight: 600;
        color: var(--success);
      }
      .dni-confirm__title {
        margin: 0 0 4px;
        font-size: clamp(1.125rem, 1.5vw, 1.375rem);
        line-height: 1.3;
        font-weight: 700;
        color: var(--text-primary);
      }
      .dni-confirm__sub {
        margin: 0;
        font-size: 0.9375rem;
        line-height: 1.45;
        color: var(--text-secondary);
      }
      .dni-confirm__list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
      }
      .dni-confirm__list div {
        display: grid;
        grid-template-columns: 110px 1fr;
        gap: 12px;
        font-size: 1.0625rem;
        line-height: 1.5rem;
      }
      .dni-confirm__list dt {
        color: var(--text-muted);
        font-weight: 600;
      }
      .dni-confirm__list dd {
        margin: 0;
        color: var(--text-primary);
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .dni-confirm__actions {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      @media (max-width: 480px) {
        .dni-confirm__list div {
          grid-template-columns: 1fr;
          gap: 2px;
        }
      }
    `,
  ],
})
export class DniConfirmComponent {
  @Input({ required: true }) datos!: Dni;
  @Output() confirmar = new EventEmitter<void>();
  @Output() cambiar = new EventEmitter<void>();

  get apellidos(): string {
    return [this.datos.apellido_paterno, this.datos.apellido_materno]
      .filter((parte): parte is string => Boolean(parte))
      .join(' ');
  }
}
