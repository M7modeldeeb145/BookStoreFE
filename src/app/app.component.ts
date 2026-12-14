import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { I18nService } from './core/services/i18n.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  // Eagerly instantiate I18nService & ThemeService so document dir/lang/theme sync immediately.
  private readonly _i18n = inject(I18nService);
  private readonly _theme = inject(ThemeService);
}
