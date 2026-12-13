import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FREE_SHIPPING_THRESHOLD } from '../../core/models/cart.model';
import { CartService } from '../../core/services/cart.service';
import { I18nService } from '../../core/services/i18n.service';
import { NotificationService } from '../../core/services/notification.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { QuantitySelectorComponent } from '../../shared/components/quantity-selector/quantity-selector.component';
import { ImageUrlPipe } from '../../shared/pipes/image-url.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [EgpPipe, RouterLink, ImageUrlPipe, TranslatePipe, QuantitySelectorComponent, EmptyStateComponent],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  readonly cart = inject(CartService);
  readonly i18n = inject(I18nService);
  private readonly notify = inject(NotificationService);
  readonly freeThreshold = FREE_SHIPPING_THRESHOLD;

  async clearCart(): Promise<void> {
    const ok = await this.notify.confirm({
      title: this.i18n.t('cart.clearConfirmTitle'),
      text: this.i18n.t('cart.clearConfirmText'),
      confirmText: this.i18n.t('cart.clear'),
      danger: true
    });
    if (ok) {
      this.cart.clear();
      this.notify.info(this.i18n.t('cart.cleared'));
    }
  }
}
