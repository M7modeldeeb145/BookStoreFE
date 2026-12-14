import { EgpPipe } from '../../pipes/egp.pipe';
import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookDto } from '../../../core/models/book.model';
import { CartService } from '../../../core/services/cart.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ImageUrlPipe } from '../../pipes/image-url.pipe';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [EgpPipe, RouterLink, ImageUrlPipe, StarRatingComponent, TranslatePipe],
  templateUrl: './book-card.component.html',
  styleUrl: './book-card.component.css'
})
export class BookCardComponent {
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  @Input({ required: true }) book!: BookDto;
  @Input() layout: 'grid' | 'list' = 'grid';

  get displayTitle(): string {
    return this.i18n.pick(this.book.title, this.book.titleAr);
  }

  get displayAuthor(): string {
    return this.i18n.pick(this.book.author, this.book.authorAr);
  }

  get displayCategory(): string {
    return this.i18n.pick(this.book.categoryName, this.book.categoryNameAr);
  }

  get hasDiscount(): boolean {
    return this.book.discountPrice != null && this.book.discountPrice < this.book.price;
  }

  get discountPercent(): number {
    if (!this.hasDiscount || this.book.price <= 0) return 0;
    return Math.round(((this.book.price - this.book.finalPrice) / this.book.price) * 100);
  }

  addToCart(): void {
    const added = this.cart.add(this.book, 1);
    if (added > 0) {
      this.notify.success(this.i18n.t('book.addedToCart', { title: this.displayTitle }));
    } else {
      this.notify.info(this.i18n.t('book.maxStockInCart'));
    }
  }
}
