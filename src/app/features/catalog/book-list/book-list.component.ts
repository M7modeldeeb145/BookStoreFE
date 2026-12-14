import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { BOOK_SORT_OPTIONS, BookDto, BookQuery, BookSortBy } from '../../../core/models/book.model';
import { CategoryDto } from '../../../core/models/category.model';
import { BookService } from '../../../core/services/book.service';
import { CategoryService } from '../../../core/services/category.service';
import { I18nService } from '../../../core/services/i18n.service';
import { BookCardComponent } from '../../../shared/components/book-card/book-card.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [FormsModule, BookCardComponent, LoaderComponent, EmptyStateComponent, PaginationComponent, TranslatePipe],
  templateUrl: './book-list.component.html',
  styleUrl: './book-list.component.css'
})
export class BookListComponent implements OnInit {
  private readonly bookService = inject(BookService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly i18n = inject(I18nService);

  readonly sortOptions = BOOK_SORT_OPTIONS;
  readonly pageSize = 12;

  readonly loading = signal(true);
  readonly books = signal<BookDto[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);
  readonly categories = signal<CategoryDto[]>([]);
  readonly filtersOpen = signal(false);
  readonly viewMode = signal<'grid' | 'list'>(this.loadViewMode());

  search = '';
  categoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;
  inStock = false;
  featured = false;
  sortBy: BookSortBy = 'newest';

  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode.set(mode);
    try {
      localStorage.setItem('bookstore_catalog_view', mode);
    } catch {
      // Ignore storage errors
    }
  }

  private loadViewMode(): 'grid' | 'list' {
    try {
      const saved = localStorage.getItem('bookstore_catalog_view');
      if (saved === 'list' || saved === 'grid') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'grid';
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.search.trim() ||
      this.categoryId !== null ||
      this.minPrice !== null ||
      this.maxPrice !== null ||
      this.inStock ||
      this.featured
    );
  }

  ngOnInit(): void {
    this.categoryService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(list => this.categories.set(list));

    this.route.queryParamMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(params => {
          this.loading.set(true);
          this.search = params.get('search') ?? '';
          this.categoryId = this.parseNum(params.get('categoryId'));
          this.minPrice = this.parseNum(params.get('minPrice'));
          this.maxPrice = this.parseNum(params.get('maxPrice'));
          this.inStock = params.get('inStock') === 'true';
          this.featured = params.get('featured') === 'true';
          const sort = params.get('sortBy') as BookSortBy | null;
          this.sortBy = this.sortOptions.some(o => o.value === sort) ? (sort as BookSortBy) : 'newest';
          const page = Math.max(1, this.parseNum(params.get('page')) ?? 1);
          this.page.set(page);

          const query: BookQuery = {
            search: this.search.trim() || null,
            categoryId: this.categoryId,
            minPrice: this.minPrice,
            maxPrice: this.maxPrice,
            inStock: this.inStock ? true : null,
            featured: this.featured ? true : null,
            sortBy: this.sortBy,
            page,
            pageSize: this.pageSize
          };
          return this.bookService.getBooks(query);
        })
      )
      .subscribe({
        next: res => {
          this.books.set(res.items);
          this.totalCount.set(res.totalCount);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  applyFilters(): void {
    this.filtersOpen.set(false);
    this.updateQueryParams(1);
  }

  onSortChange(next: BookSortBy): void {
    this.sortBy = next;
    this.updateQueryParams(1);
  }

  onPageChange(nextPage: number): void {
    this.updateQueryParams(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearFilters(): void {
    this.search = '';
    this.categoryId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.inStock = false;
    this.featured = false;
    this.sortBy = 'newest';
    this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  private updateQueryParams(page: number): void {
    const queryParams: Params = {};
    if (this.search.trim()) queryParams['search'] = this.search.trim();
    if (this.categoryId !== null) queryParams['categoryId'] = this.categoryId;
    if (this.minPrice !== null && this.minPrice >= 0) queryParams['minPrice'] = this.minPrice;
    if (this.maxPrice !== null && this.maxPrice >= 0) queryParams['maxPrice'] = this.maxPrice;
    if (this.inStock) queryParams['inStock'] = true;
    if (this.featured) queryParams['featured'] = true;
    if (this.sortBy && this.sortBy !== 'newest') queryParams['sortBy'] = this.sortBy;
    if (page > 1) queryParams['page'] = page;

    this.router.navigate([], { relativeTo: this.route, queryParams });
  }

  private parseNum(value: string | null): number | null {
    if (value === null || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
}
