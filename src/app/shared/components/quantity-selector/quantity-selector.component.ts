import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-quantity-selector',
  standalone: true,
  templateUrl: './quantity-selector.component.html',
  styleUrl: './quantity-selector.component.css'
})
export class QuantitySelectorComponent {
  readonly i18n = inject(I18nService);

  @Input() value = 1;
  @Input() min = 1;
  @Input() max = 99;
  @Input() disabled = false;
  @Input() size: 'sm' | 'md' = 'md';
  @Output() valueChange = new EventEmitter<number>();

  update(next: number): void {
    const clamped = Math.max(this.min, Math.min(this.max, Math.floor(next)));
    if (clamped !== this.value) {
      this.value = clamped;
      this.valueChange.emit(clamped);
    }
  }

  onInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    const next = Number.isFinite(raw) ? raw : this.min;
    const clamped = Math.max(this.min, Math.min(this.max, Math.floor(next)));
    (event.target as HTMLInputElement).value = String(clamped);
    if (clamped !== this.value) {
      this.value = clamped;
      this.valueChange.emit(clamped);
    }
  }
}
