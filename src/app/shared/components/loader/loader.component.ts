import { Component, Input, inject } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-loader',
  standalone: true,
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.css'
})
export class LoaderComponent {
  private readonly i18n = inject(I18nService);

  @Input() message?: string;
  @Input() size = 32;
  @Input() compact = false;

  get displayMessage(): string {
    return this.message !== undefined ? this.message : this.i18n.t('common.loading');
  }
}
