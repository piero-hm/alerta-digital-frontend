import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-form-field',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="form-field" [class.form-field--error]="error" [class.form-field--success]="exito">
      @if (label) {
        <label class="form-field-label" [attr.for]="inputId ?? null">
          {{ label }}
          @if (required) {
            <span class="form-field-required" aria-hidden="true">*</span>
          }
        </label>
      }
      <div class="form-field-control">
        @if (icon) {
          <span class="form-field-icon" aria-hidden="true">
            <app-icon [name]="icon" [size]="24" />
          </span>
        }
        <ng-content />
        @if (counter) {
          <span class="form-field-counter" aria-hidden="true">{{ counter }}</span>
        }
      </div>
      @if (help && !error && !exito) {
        <p class="form-field-help" [attr.id]="inputId ? inputId + '-help' : null">
          {{ help }}
        </p>
      }
      @if (exito && !error) {
        <p
          class="form-field-success"
          [attr.id]="inputId ? inputId + '-success' : null"
          role="status"
        >
          <app-icon name="exito" [size]="16" />
          {{ exito }}
        </p>
      }
      @if (error) {
        <p class="form-field-error" [attr.id]="inputId ? inputId + '-error' : null" aria-live="polite">
          <app-icon name="error" [size]="16" />
          <span>{{ error }}</span>
        </p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .form-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .form-field-label {
        font-size: 1rem;
        line-height: 1.5rem;
        font-weight: 600;
        color: var(--text-primary);
      }
      .form-field-required {
        color: var(--danger);
        margin-left: 2px;
      }
      .form-field-control {
        position: relative;
        display: flex;
        align-items: center;
      }
      .form-field-control ::ng-deep input,
      .form-field-control ::ng-deep textarea,
      .form-field-control ::ng-deep select {
        width: 100%;
        min-height: 3rem;
        padding: 0 1rem 0 3rem;
        background: var(--surface-2);
        border: 1px solid var(--border-input, var(--border));
        border-radius: 12px;
        color: var(--text-primary);
        font-size: 1rem;
        line-height: 1.5;
      }
      .form-field-control ::ng-deep input::placeholder,
      .form-field-control ::ng-deep textarea::placeholder {
        color: var(--text-muted);
      }
      .form-field-control ::ng-deep input:focus,
      .form-field-control ::ng-deep textarea:focus,
      .form-field-control ::ng-deep select:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 4px rgba(182, 242, 60, 0.2);
      }
      .form-field--error .form-field-control ::ng-deep input,
      .form-field--error .form-field-control ::ng-deep textarea,
      .form-field--error .form-field-control ::ng-deep select {
        border-color: var(--danger);
      }
      .form-field--success .form-field-control ::ng-deep input {
        border-color: var(--success);
      }
      .form-field-icon {
        position: absolute;
        left: 14px;
        top: 50%;
        transform: translateY(-50%);
        color: var(--text-muted);
        pointer-events: none;
        z-index: 1;
      }
      .form-field-control:has(input:focus) .form-field-icon,
      .form-field-control:has(textarea:focus) .form-field-icon {
        color: var(--accent);
      }

      .form-field-counter {
        position: absolute;
        right: 14px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 0.9375rem;
        color: var(--text-muted);
        pointer-events: none;
      }

      .form-field-help,
      .form-field-error,
      .form-field-success {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        font-size: 0.9375rem;
        line-height: 1.45;
        margin: 0;
      }
      .form-field-help {
        color: var(--text-secondary);
      }
      .form-field-error {
        color: var(--danger);
      }
      .form-field-success {
        color: var(--success);
      }
    `,
  ],
})
export class FormFieldComponent {
  @Input() inputId?: string;
  @Input() label?: string;
  @Input() help?: string;
  @Input() error?: string;
  @Input() exito?: string;
  @Input() icon?: string;
  @Input() required: boolean = false;
  @Input() counter?: string;
}
