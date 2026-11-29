import { TestBed } from '@angular/core/testing';

import { DniConfirmComponent } from './dni-confirm.component';

describe('DniConfirmComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DniConfirmComponent],
    }).compileComponents();
  });

  function crear(datos: {
    dni: string;
    nombres: string;
    apellido_paterno: string;
    apellido_materno: string | null;
  }): HTMLElement {
    const fixture = TestBed.createComponent(DniConfirmComponent);
    fixture.componentRef.setInput('datos', datos);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el DNI y une los apellidos', () => {
    const elemento = crear({
      dni: '12345678',
      nombres: 'Ana',
      apellido_paterno: 'Pérez',
      apellido_materno: 'Gómez',
    });

    expect(elemento.textContent).toContain('12345678');
    expect(elemento.textContent).toContain('Ana');
    expect(elemento.textContent).toContain('Pérez Gómez');
  });

  it('omite el apellido materno cuando no existe', () => {
    const elemento = crear({
      dni: '12345678',
      nombres: 'Ana',
      apellido_paterno: 'Pérez',
      apellido_materno: null,
    });

    expect(elemento.textContent).toContain('Pérez');
    expect(elemento.textContent).not.toContain('null');
  });

  it('emite confirmar y cambiar al pulsar los botones', () => {
    const fixture = TestBed.createComponent(DniConfirmComponent);
    fixture.componentRef.setInput('datos', {
      dni: '12345678',
      nombres: 'Ana',
      apellido_paterno: 'Pérez',
      apellido_materno: null,
    });
    fixture.detectChanges();

    const confirmar = vi.fn();
    const cambiar = vi.fn();
    fixture.componentInstance.confirmar.subscribe(confirmar);
    fixture.componentInstance.cambiar.subscribe(cambiar);

    const botones = fixture.nativeElement.querySelectorAll('button');
    botones[0].click();
    botones[1].click();

    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(cambiar).toHaveBeenCalledTimes(1);
  });
});
