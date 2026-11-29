import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

/**
 * Servicio compartido del estado de la barra lateral.
 * Sincroniza navbar y sidebar, y mantiene el scroll bloqueado mientras
 * el panel móvil está abierto.
 */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  /** true = sidebar colapsado (solo íconos) */
  readonly sidebarColapsado = signal<boolean>(false);

  /** true = viewport móvil/tablet donde el sidebar es un panel deslizable */
  readonly esMovil = signal<boolean>(false);

  /** Estado visual: en móvil el panel siempre se muestra expandido */
  readonly sidebarColapsadoVisual = computed(
    () => this.sidebarColapsado() && !this.esMovil(),
  );

  /** true = sidebar abierto en móvil (panel deslizable) */
  readonly sidebarMovilAbierto = signal<boolean>(false);

  constructor() {
    afterNextRender(() => {
      const guardado = localStorage.getItem('ad-sidebar-colapsado');
      if (guardado === 'true') {
        this.sidebarColapsado.set(true);
      }

      if (isPlatformBrowser(this.platformId)) {
        const consulta = window.matchMedia('(max-width: 1023px)');
        const actualizar = (coincide: boolean): void => {
          this.esMovil.set(coincide);
          if (!coincide) {
            this.cerrarMovil();
          }
        };

        actualizar(consulta.matches);
        const alCambiar = (evento: MediaQueryListEvent): void =>
          actualizar(evento.matches);

        consulta.addEventListener('change', alCambiar);
        this.destroyRef.onDestroy(() =>
          consulta.removeEventListener('change', alCambiar),
        );
      }
    });

    effect(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      this.doc.body.style.overflow = this.sidebarMovilAbierto() ? 'hidden' : '';
    });
  }

  alternarColapsado(): void {
    const nuevo = !this.sidebarColapsado();
    this.sidebarColapsado.set(nuevo);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('ad-sidebar-colapsado', String(nuevo));
    }
  }

  cerrarMovil(): void {
    this.sidebarMovilAbierto.set(false);
  }

  alternarMovil(): void {
    this.sidebarMovilAbierto.update((abierto) => !abierto);
  }
}
