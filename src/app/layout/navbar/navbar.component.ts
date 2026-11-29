import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../services/auth.service';
import { LayoutService } from '../../shared/services/layout.service';
import { FontScaleComponent } from '../../shared/ui/font-scale.component';
import { IconComponent } from '../../shared/ui/icon.component';

const MIGAS: Record<string, string[]> = {
  '/': ['Inicio'],
  '/aprender': ['Inicio', 'Aprender'],
  '/practicar': ['Inicio', 'Practicar'],
  '/verificar-enlace': ['Inicio', 'Verificar enlace'],
  '/alertas': ['Inicio', 'Alertas públicas'],
  '/reportar': ['Inicio', 'Reportar'],
  '/mis-reportes': ['Inicio', 'Mis reportes'],
  '/moderacion': ['Inicio', 'Moderación'],
  '/admin/temas': ['Inicio', 'Administración', 'Contenido'],
  '/auth/login': ['Inicio', 'Iniciar sesión'],
  '/auth/registro': ['Inicio', 'Crear cuenta'],
  '/auth/completar-perfil': ['Inicio', 'Completar perfil'],
  '/perfil': ['Inicio', 'Mi perfil'],
  '/guia-de-estilo': ['Inicio', 'Guía de estilo'],
};

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, IconComponent, FontScaleComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly layout = inject(LayoutService);
  private readonly router = inject(Router);

  readonly migas = signal<string[]>(['Inicio']);
  readonly menuUsuario = signal(false);
  readonly enAuth = signal(false);
  readonly esLogin = signal(false);
  readonly hoy = this.formatearFecha(new Date());

  constructor() {
    this.actualizarSeccion(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .pipe(takeUntilDestroyed())
      .subscribe((e) => {
        this.actualizarSeccion(e.urlAfterRedirects);
        this.menuUsuario.set(false);
        this.layout.cerrarMovil();
      });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.menuUsuario.set(false);
  }

  private actualizarSeccion(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    const base = path.split('/').slice(0, 2).join('/') || '/';

    this.migas.set(MIGAS[path] ?? MIGAS[base] ?? ['Inicio']);
    this.enAuth.set(path.startsWith('/auth/'));
    this.esLogin.set(path === '/auth/login');
  }

  private formatearFecha(fecha: Date): string {
    const txt = fecha.toLocaleDateString('es-PE', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return txt.charAt(0).toUpperCase() + txt.slice(1);
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    this.menuUsuario.set(false);
    this.layout.cerrarMovil();
  }
}
