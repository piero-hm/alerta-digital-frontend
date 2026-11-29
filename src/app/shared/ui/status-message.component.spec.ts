import { TestBed } from '@angular/core/testing';

import { StatusMessageComponent } from './status-message.component';

describe('StatusMessageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusMessageComponent],
    }).compileComponents();
  });

  it('anuncia los errores con role alert', () => {
    const fixture = TestBed.createComponent(StatusMessageComponent);
    fixture.componentRef.setInput('tipo', 'error');
    fixture.componentRef.setInput('mensaje', 'No pudimos guardar los datos.');
    fixture.detectChanges();

    const contenedor = fixture.nativeElement.querySelector('.status');

    expect(contenedor.getAttribute('role')).toBe('alert');
    expect(fixture.nativeElement.textContent).toContain('No pudimos guardar los datos.');
  });

  it('usa role status para mensajes informativos', () => {
    const fixture = TestBed.createComponent(StatusMessageComponent);
    fixture.componentRef.setInput('tipo', 'info');
    fixture.componentRef.setInput('mensaje', 'Revisa tu correo.');
    fixture.detectChanges();

    const contenedor = fixture.nativeElement.querySelector('.status');

    expect(contenedor.getAttribute('role')).toBe('status');
  });
});
