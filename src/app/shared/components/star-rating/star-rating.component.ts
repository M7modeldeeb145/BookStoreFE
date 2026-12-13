import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  templateUrl: './star-rating.component.html',
  styleUrl: './star-rating.component.css'
})
export class StarRatingComponent {
  readonly i18n = inject(I18nService);
  readonly stars = [1, 2, 3, 4, 5];
  readonly hovered = signal(0);

  @Input() rating = 0;
  @Input() count: number | null = null;
  @Input() showValue = false;
  @Input() interactive = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Output() ratingChange = new EventEmitter<number>();

  get roundedRating(): number {
    return Math.round(this.rating);
  }

  get activeValue(): number {
    return this.hovered() || this.rating;
  }

  select(value: number): void {
    this.rating = value;
    this.ratingChange.emit(value);
  }
}
