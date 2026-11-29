import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent } from './icon.component';

export type TipoMensaje = 'error' | 'exito' | 'info' | 'advertencia';

@Component({
  selector: 'app-status-message',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="status"
      [class]="'status status--' + tipo"
      [attr.role]="tipo === 'error' ? 'alert' : 'status'"
      [attr.aria-live]="tipo === 'error' ? 'assertive' : 'polite'"
    >
      <span class="status__icon" aria-hidden="true">
        <app-icon [name]="icono" [size]="20" />
      </span>
      <div class="status__body">
        @if (titulo) {
          <p class="status__titulo">{{ titulo }}</p>
        }
        <p class="status__texto">{{ mensaje }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .status {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 14px 16px;
        border: 1px solid;
        border-radius: 12px;
        font-size: 1rem;
        line-height: 1.5rem;
      }
      .status__icon {
        flex-shrink: 0;
        margin-top: 1px;
      }
      .status__body {
        min-width: 0;
      }
      .status__titulo {
        margin: 0 0 2px;
        font-weight: 700;
        color: var(--text-primary);
      }
      .status__texto {
        margin: 0;
        color: var(--text-primary);
      }
      .status--error {
        background: var(--danger-soft);
        border-color: var(--danger);
        color: var(--danger);
      }
      .status--exito {
        background: var(--success-soft);
        border-color: var(--success);
        color: var(--success);
      }
      .status--info {
        background: var(--info-soft);
        border-color: var(--info);
        color: var(--info);
      }
      .status--advertencia {
        background: var(--warn-soft);
        border-color: var(--warn);
        color: var(--warn);
      }
    `,
  ],
})
export class StatusMessageComponent {
  @Input({ required: true }) tipo: TipoMensaje = 'info';
  @Input({ required: true }) mensaje = '';
  @Input() titulo?: string;

  get icono(): string {
    switch (this.tipo) {
      case 'error':
        return 'error';
      case 'exito':
        return 'exito';
      case 'advertencia':
        return 'advertencia';
      default:
        return 'info';
    }
  }
}
