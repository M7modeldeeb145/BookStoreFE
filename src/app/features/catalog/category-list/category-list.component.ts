import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryDto } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { I18nService } from '../../../core/services/i18n.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [RouterLink, LoaderComponent, EmptyStateComponent, TranslatePipe],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css'
})
export class CategoryListComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly categories = signal<CategoryDto[]>([]);

  ngOnInit(): void {
    this.categoryService.getAll().subscribe({
      next: list => {
        this.categories.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
