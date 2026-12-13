import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookDto } from '../../core/models/book.model';
import { CategoryDto } from '../../core/models/category.model';
import { BookService } from '../../core/services/book.service';
import { CategoryService } from '../../core/services/category.service';
import { I18nService } from '../../core/services/i18n.service';
import { BookCardComponent } from '../../shared/components/book-card/book-card.component';
import { LoaderComponent } from '../../shared/components/loader/loader.component';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, BookCardComponent, LoaderComponent, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private readonly bookService = inject(BookService);
  private readonly categoryService = inject(CategoryService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly categories = signal<CategoryDto[]>([]);
  readonly featured = signal<BookDto[]>([]);
  readonly newArrivals = signal<BookDto[]>([]);
  readonly bestsellers = signal<BookDto[]>([]);

  ngOnInit(): void {
    forkJoin({
      categories: this.categoryService.getAll(),
      featured: this.bookService.getBooks({ featured: true, page: 1, pageSize: 4 }),
      newArrivals: this.bookService.getBooks({ sortBy: 'newest', page: 1, pageSize: 4 }),
      bestsellers: this.bookService.getBooks({ sortBy: 'bestselling', page: 1, pageSize: 4 })
    }).subscribe({
      next: res => {
        this.categories.set(res.categories);
        this.featured.set(res.featured.items);
        this.newArrivals.set(res.newArrivals.items);
        this.bestsellers.set(res.bestsellers.items);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
