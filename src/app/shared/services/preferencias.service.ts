import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';

export type Tema = 'dark' | 'light';
export type TamañoFuente = 'a' | 'a-plus' | 'a-plus-plus';

const ESCALA_FUENTE: Record<TamañoFuente, string> = {
  a: '100%',
  'a-plus': '112.5%',
  'a-plus-plus': '125%',
};

const CLAVE_FUENTE = 'ad-fuente';
const CLAVE_TEMA = 'ad-tema';

function esTamañoFuente(valor: string | null): valor is TamañoFuente {
  return valor === 'a' || valor === 'a-plus' || valor === 'a-plus-plus';
}

@Injectable({ providedIn: 'root' })
export class PreferenciasService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  readonly tema = signal<Tema>('dark');
  readonly fuente = signal<TamañoFuente>('a');

  constructor() {
    afterNextRender(() => {
      this.cargarPreferencias();
    });
  }

  establecerFuente(tamaño: TamañoFuente): void {
    this.fuente.set(tamaño);
    this.aplicarTamañoFuente(tamaño);

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(CLAVE_FUENTE, tamaño);
      } catch {
        /* almacenamiento no disponible: la preferencia sigue en memoria */
      }
    }
  }

  private cargarPreferencias(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const tamañoGuardado = localStorage.getItem(CLAVE_FUENTE);

      if (esTamañoFuente(tamañoGuardado)) {
        this.fuente.set(tamañoGuardado);
      } else if (tamañoGuardado !== null) {
        localStorage.removeItem(CLAVE_FUENTE);
      }

      this.tema.set('dark');
      localStorage.setItem(CLAVE_TEMA, 'dark');
    } catch {
      /* almacenamiento no disponible: se mantienen los valores por defecto */
    }

    this.aplicarTema(this.tema());
    this.aplicarTamañoFuente(this.fuente());
  }

  private aplicarTema(tema: Tema): void {
    this.doc.documentElement.setAttribute('data-theme', tema);
  }

  private aplicarTamañoFuente(tamaño: TamañoFuente): void {
    this.doc.documentElement.style.fontSize = ESCALA_FUENTE[tamaño];
  }
}
