import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css'
})
export class EmptyStateComponent {
  readonly i18n = inject(I18nService);

  @Input() icon = '📖';
  @Input() title = '';
  @Input() description = '';
  @Input() actionLabel = '';
  @Input() actionLink: string | unknown[] | null = null;
}
