import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookDto } from '../../../core/models/book.model';
import { CategoryDto } from '../../../core/models/category.model';
import { BookService } from '../../../core/services/book.service';
import { CategoryService } from '../../../core/services/category.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-books',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    FormsModule,
    ImageUrlPipe,
    TranslatePipe,
    LoaderComponent,
    EmptyStateComponent,
    PaginationComponent
  ],
  templateUrl: './admin-books.component.html',
  styleUrl: './admin-books.component.css'
})
export class AdminBooksComponent implements OnInit {
  private readonly bookService = inject(BookService);
  private readonly categoryService = inject(CategoryService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  readonly pageSize = 15;
  readonly loading = signal(true);
  readonly books = signal<BookDto[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);
  readonly categories = signal<CategoryDto[]>([]);

  search = '';
  categoryId: number | null = null;

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(list => this.categories.set(list));
    this.load(1);
  }

  load(nextPage: number): void {
    this.loading.set(true);
    this.page.set(nextPage);
    this.bookService
      .getBooks({
        search: this.search.trim() || null,
        categoryId: this.categoryId,
        sortBy: 'newest',
        page: nextPage,
        pageSize: this.pageSize
      })
      .subscribe({
        next: res => {
          this.books.set(res.items);
          this.totalCount.set(res.totalCount);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  reset(): void {
    this.search = '';
    this.categoryId = null;
    this.load(1);
  }

  async deleteBook(book: BookDto): Promise<void> {
    const title = this.i18n.pick(book.title, book.titleAr);
    const ok = await this.notify.confirmDelete(`"${title}"`);
    if (!ok) return;
    this.bookService.delete(book.id).subscribe({
      next: () => {
        this.notify.success(this.i18n.t('admin.bookDeleted'));
        this.load(this.page());
      }
    });
  }
}
