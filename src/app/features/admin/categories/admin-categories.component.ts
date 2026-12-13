import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CategoryDto } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [FormsModule, LoaderComponent, EmptyStateComponent, TranslatePipe],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.css'
})
export class AdminCategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly creating = signal(false);
  readonly savingId = signal<number | null>(null);
  readonly editingId = signal<number | null>(null);
  readonly categories = signal<CategoryDto[]>([]);

  newName = '';
  newNameAr = '';
  newDescription = '';
  newDescriptionAr = '';

  editName = '';
  editNameAr = '';
  editDescription = '';
  editDescriptionAr = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.categoryService.getAll(true).subscribe({
      next: list => {
        this.categories.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  create(): void {
    const name = this.newName.trim();
    if (!name) return;
    this.creating.set(true);
    this.categoryService
      .create({
        name,
        nameAr: this.newNameAr.trim() || null,
        description: this.newDescription.trim() || undefined,
        descriptionAr: this.newDescriptionAr.trim() || null
      })
      .subscribe({
        next: created => {
          this.categories.update(list => [...list, created]);
          this.newName = '';
          this.newNameAr = '';
          this.newDescription = '';
          this.newDescriptionAr = '';
          this.creating.set(false);
          this.notify.success(
            this.i18n.t('admin.categoryCreated', { name: this.i18n.pick(created.name, created.nameAr) })
          );
        },
        error: () => this.creating.set(false)
      });
  }

  startEdit(cat: CategoryDto): void {
    this.editingId.set(cat.id);
    this.editName = cat.name;
    this.editNameAr = cat.nameAr ?? '';
    this.editDescription = cat.description ?? '';
    this.editDescriptionAr = cat.descriptionAr ?? '';
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }

  saveEdit(id: number): void {
    const name = this.editName.trim();
    if (!name) return;
    this.savingId.set(id);
    this.categoryService
      .update(id, {
        name,
        nameAr: this.editNameAr.trim() || null,
        description: this.editDescription.trim() || undefined,
        descriptionAr: this.editDescriptionAr.trim() || null
      })
      .subscribe({
        next: updated => {
          this.categories.update(list => list.map(c => (c.id === id ? updated : c)));
          this.editingId.set(null);
          this.savingId.set(null);
          this.notify.success(this.i18n.t('admin.categoryUpdated'));
        },
        error: () => this.savingId.set(null)
      });
  }

  async remove(cat: CategoryDto): Promise<void> {
    const label = this.i18n.t('admin.categoryTarget', { name: this.i18n.pick(cat.name, cat.nameAr) });
    const ok = await this.notify.confirmDelete(label);
    if (!ok) return;
    this.categoryService.delete(cat.id).subscribe({
      next: () => {
        this.categories.update(list => list.filter(c => c.id !== cat.id));
        this.notify.success(this.i18n.t('admin.categoryDeleted'));
      }
    });
  }
}
