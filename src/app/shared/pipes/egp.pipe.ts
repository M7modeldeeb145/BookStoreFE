import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

/** Formats a numeric amount in Egyptian Pounds (`195.00 EGP` in EN, `195.00 ج.م` in AR). */
@Pipe({ name: 'egp', standalone: true, pure: false })
export class EgpPipe implements PipeTransform {
  private readonly i18n = inject(I18nService);

  transform(value: number | null | undefined): string {
    if (value == null || Number.isNaN(value)) return '';
    const formatted = value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return this.i18n.lang() === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
  }
}
