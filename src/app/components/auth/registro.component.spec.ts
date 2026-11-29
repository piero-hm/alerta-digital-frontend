import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { DniService } from '../../services/dni.service';
import { RegistroComponent } from './registro.component';

describe('RegistroComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistroComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { registrar: vi.fn(), crearPerfil: vi.fn() },
        },
        { provide: DniService, useValue: { consultar: vi.fn() } },
      ],
    }).compileComponents();
  });

  it('empieza pidiendo el DNI', () => {
    const fixture = TestBed.createComponent(RegistroComponent);
    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent as string;

    expect(texto).toContain('Valida tu DNI');
    expect(texto).toContain('Consultar DNI');
  });

  it('muestra los requisitos y la fortaleza de la contraseña', () => {
    const fixture = TestBed.createComponent(RegistroComponent);
    const component = fixture.componentInstance;

    component.datosDni.set({
      dni: '12345678',
      nombres: 'Ana',
      apellido_paterno: 'Pérez',
      apellido_materno: null,
    });
    component.paso.set('cuenta');
    component.registroModelo.set({
      email: '',
      password: 'abc',
      confirmar: '',
      acepto_datos: false,
    });

    fixture.detectChanges();

    const texto = fixture.nativeElement.textContent as string;

    expect(texto).toContain('Al menos 6 caracteres');
    expect(texto).toContain('Contraseña débil');
    expect(texto).toContain('Ana Pérez');
  });
});
