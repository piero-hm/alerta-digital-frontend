import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import {
  PreferenciasService,
  TamañoFuente,
} from '../services/preferencias.service';

interface OpcionFuente {
  valor: TamañoFuente;
  etiqueta: string;
}

@Component({
  selector: 'app-font-scale',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="font-scale" role="group" aria-label="Tamaño de letra">
      @for (opcion of opciones; track opcion.valor) {
        <button
          type="button"
          class="font-scale__btn"
          [class.is-active]="prefs.fuente() === opcion.valor"
          [attr.aria-pressed]="prefs.fuente() === opcion.valor"
          (click)="prefs.establecerFuente(opcion.valor)"
        >
          {{ opcion.etiqueta }}
        </button>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
      }

      .font-scale {
        display: inline-flex;
        align-items: stretch;
        min-height: 44px;
        border: 1px solid var(--border);
        border-radius: 12px;
        overflow: hidden;
        background: var(--surface-2);
      }

      .font-scale__btn {
        min-width: 40px;
        padding: 0 0.625rem;
        border: 0;
        background: transparent;
        color: var(--text-secondary);
        font-family: inherit;
        font-size: 0.9375rem;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        transition:
          background-color 150ms ease,
          color 150ms ease;
      }

      .font-scale__btn:hover:not(.is-active) {
        background: var(--surface-3);
        color: var(--text-primary);
      }

      .font-scale__btn.is-active {
        background: var(--accent-soft);
        color: var(--accent);
      }

      @media (prefers-reduced-motion: reduce) {
        .font-scale__btn {
          transition: none;
        }
      }
    `,
  ],
})
export class FontScaleComponent {
  protected readonly prefs = inject(PreferenciasService);

  protected readonly opciones: readonly OpcionFuente[] = [
    { valor: 'a', etiqueta: 'A' },
    { valor: 'a-plus', etiqueta: 'A+' },
    { valor: 'a-plus-plus', etiqueta: 'A++' },
  ];
}
