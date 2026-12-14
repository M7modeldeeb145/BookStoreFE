import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { I18nService } from '../../core/services/i18n.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-store-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, TranslatePipe],
  templateUrl: './store-layout.component.html',
  styleUrl: './store-layout.component.css'
})
export class StoreLayoutComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  searchQuery = '';
  readonly mobileOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly year = new Date().getFullYear();

  get userInitial(): string {
    return (this.auth.currentUser()?.fullName?.trim()?.[0] ?? 'U').toUpperCase();
  }

  onSearch(): void {
    const q = this.searchQuery.trim();
    this.mobileOpen.set(false);
    this.router.navigate(['/books'], { queryParams: q ? { search: q } : {} });
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update(v => !v);
  }

  closeMenus(): void {
    this.mobileOpen.set(false);
    this.userMenuOpen.set(false);
  }

  logout(): void {
    this.closeMenus();
    this.auth.logout(true);
  }
}
