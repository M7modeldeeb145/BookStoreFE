import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, switchMap } from 'rxjs';
import { BookDto } from '../../../core/models/book.model';
import { ReviewDto } from '../../../core/models/review.model';
import { AuthService } from '../../../core/services/auth.service';
import { BookService } from '../../../core/services/book.service';
import { CartService } from '../../../core/services/cart.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ReviewService } from '../../../core/services/review.service';
import { BookCardComponent } from '../../../shared/components/book-card/book-card.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { QuantitySelectorComponent } from '../../../shared/components/quantity-selector/quantity-selector.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-book-details',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    DatePipe,
    ReactiveFormsModule,
    ImageUrlPipe,
    TranslatePipe,
    StarRatingComponent,
    QuantitySelectorComponent,
    BookCardComponent,
    LoaderComponent,
    EmptyStateComponent
  ],
  templateUrl: './book-details.component.html',
  styleUrl: './book-details.component.css'
})
export class BookDetailsComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly i18n = inject(I18nService);
  private readonly bookService = inject(BookService);
  private readonly reviewService = inject(ReviewService);
  private readonly notify = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly Math = Math;
  readonly loading = signal(true);
  readonly book = signal<BookDto | null>(null);
  readonly reviews = signal<ReviewDto[]>([]);
  readonly related = signal<BookDto[]>([]);
  readonly quantity = signal(1);
  readonly submittingReview = signal(false);
  readonly activeImage = signal<string>('');

  readonly galleryImages = computed(() => {
    const b = this.book();
    if (!b) return [] as string[];
    const list: string[] = [];
    if (b.coverImageUrl) list.push(b.coverImageUrl);
    for (const u of b.imageUrls ?? []) {
      if (u && !list.includes(u)) list.push(u);
    }
    return list;
  });

  readonly reviewForm = this.fb.nonNullable.group({
    reviewerName: ['', [Validators.maxLength(150)]],
    reviewerPhone: ['', [Validators.maxLength(30)]],
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['']
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(params => {
          const id = Number(params.get('id'));
          this.loading.set(true);
          this.quantity.set(1);
          return forkJoin({
            book: this.bookService.getBook(id),
            reviews: this.reviewService.getForBook(id)
          });
        })
      )
      .subscribe({
        next: ({ book, reviews }) => {
          this.book.set(book);
          this.activeImage.set(book.coverImageUrl || book.imageUrls?.[0] || '');
          this.reviews.set(reviews);
          this.loading.set(false);
          this.bookService
            .getRelated(book, 4)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(items => this.related.set(items));
        },
        error: () => {
          this.book.set(null);
          this.loading.set(false);
        }
      });
  }

  discountPercent(book: BookDto): number {
    if (!book.price) return 0;
    return Math.round(((book.price - book.finalPrice) / book.price) * 100);
  }

  addToCart(book: BookDto): void {
    const requested = this.quantity();
    const added = this.cart.add(book, requested);
    const title = this.i18n.pick(book.title, book.titleAr);
    if (added > 0) {
      const msg =
        added < requested
          ? this.i18n.t('book.addedPartialStock', { qty: added })
          : this.i18n.t('book.addedQtyToCart', { qty: added, title });
      this.notify.success(msg);
    } else {
      this.notify.info(this.i18n.t('book.maxStockInCart'));
    }
  }

  canDeleteReview(review: ReviewDto): boolean {
    const user = this.auth.currentUser();
    if (!user) return false;
    return user.role === 'Admin' || user.id === review.userId;
  }

  submitReview(bookId: number): void {
    const { reviewerName, reviewerPhone, rating, comment } = this.reviewForm.getRawValue();
    if (!this.auth.isLoggedIn()) {
      if (!reviewerName.trim()) {
        this.notify.warning(this.i18n.t('reviews.nameRequired'));
        return;
      }
      if (!reviewerPhone.trim()) {
        this.notify.warning(this.i18n.t('reviews.phoneRequired'));
        return;
      }
    }
    if (this.reviewForm.invalid) return;

    this.submittingReview.set(true);
    this.reviewService
      .create(bookId, {
        rating,
        comment: comment.trim() || undefined,
        reviewerName: this.auth.isLoggedIn() ? undefined : reviewerName.trim(),
        reviewerPhone: this.auth.isLoggedIn() ? undefined : reviewerPhone.trim()
      })
      .subscribe({
        next: created => {
          this.reviews.update(list => [created, ...list]);
          this.reviewForm.reset({ reviewerName: '', reviewerPhone: '', rating: 5, comment: '' });
          this.submittingReview.set(false);
          this.notify.success(this.i18n.t('reviews.thanks'));
          this.refreshBook(bookId);
        },
        error: () => this.submittingReview.set(false)
      });
  }

  async deleteReview(bookId: number, review: ReviewDto): Promise<void> {
    const ok = await this.notify.confirmDelete(this.i18n.t('reviews.thisReview'));
    if (!ok) return;
    this.reviewService.delete(bookId, review.id).subscribe({
      next: () => {
        this.reviews.update(list => list.filter(r => r.id !== review.id));
        this.notify.success(this.i18n.t('reviews.deleted'));
        this.refreshBook(bookId);
      }
    });
  }

  private refreshBook(bookId: number): void {
    this.bookService.getBook(bookId).subscribe(b => this.book.set(b));
  }
}
