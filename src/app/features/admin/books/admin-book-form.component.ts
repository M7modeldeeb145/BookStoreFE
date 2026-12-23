import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookUpsertDto } from '../../../core/models/book.model';
import { CategoryDto } from '../../../core/models/category.model';
import { BookService } from '../../../core/services/book.service';
import { CategoryService } from '../../../core/services/category.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { MAX_MUSHAF_IMAGES, UploadService } from '../../../core/services/upload.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-book-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, ImageUrlPipe, LoaderComponent, TranslatePipe],
  templateUrl: './admin-book-form.component.html',
  styleUrl: './admin-book-form.component.css'
})
export class AdminBookFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bookService = inject(BookService);
  private readonly categoryService = inject(CategoryService);
  private readonly uploadService = inject(UploadService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly uploading = signal(false);
  readonly isEdit = signal(false);
  readonly categories = signal<CategoryDto[]>([]);
  readonly images = signal<string[]>([]);
  readonly maxImages = MAX_MUSHAF_IMAGES;
  private bookId: number | null = null;

  readonly form = this.fb.group({
    title: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(250)]),
    titleAr: this.fb.nonNullable.control('', [Validators.maxLength(250)]),
    author: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(200)]),
    authorAr: this.fb.nonNullable.control('', [Validators.maxLength(200)]),
    categoryId: this.fb.control<number | null>(null, [Validators.required]),
    isbn: this.fb.nonNullable.control(''),
    description: this.fb.nonNullable.control(''),
    descriptionAr: this.fb.nonNullable.control(''),
    price: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    discountPrice: this.fb.control<number | null>(null, [Validators.min(0)]),
    stockQuantity: this.fb.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    coverImageUrl: this.fb.nonNullable.control(''),
    publisher: this.fb.nonNullable.control(''),
    publishedDate: this.fb.nonNullable.control(''),
    pageCount: this.fb.control<number | null>(null, [Validators.min(1)]),
    language: this.fb.nonNullable.control('Arabic'),
    isFeatured: this.fb.nonNullable.control(false)
  });

  ngOnInit(): void {
    this.categoryService.getAll().subscribe(list => this.categories.set(list));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.bookId = Number(idParam);
      this.isEdit.set(true);
      this.loading.set(true);
      this.bookService.getBook(this.bookId).subscribe({
        next: b => {
          this.form.patchValue({
            title: b.title,
            titleAr: b.titleAr ?? '',
            author: b.author,
            authorAr: b.authorAr ?? '',
            categoryId: b.categoryId,
            isbn: b.isbn ?? '',
            description: b.description ?? '',
            descriptionAr: b.descriptionAr ?? '',
            price: b.price,
            discountPrice: b.discountPrice ?? null,
            stockQuantity: b.stockQuantity,
            coverImageUrl: '',
            publisher: b.publisher ?? '',
            publishedDate: b.publishedDate ? b.publishedDate.slice(0, 10) : '',
            pageCount: b.pageCount ?? null,
            language: b.language ?? '',
            isFeatured: b.isFeatured
          });
          const list: string[] = [];
          if (b.coverImageUrl) list.push(b.coverImageUrl);
          for (const u of b.imageUrls ?? []) {
            if (u && !list.includes(u)) list.push(u);
          }
          this.images.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    }
  }

  isInvalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selected = Array.from(input.files ?? []);
    if (selected.length === 0) return;

    const remaining = this.maxImages - this.images().length;
    if (remaining <= 0) {
      this.notify.warning(this.i18n.t('admin.maxImagesReached'));
      input.value = '';
      return;
    }

    const toUpload = selected.slice(0, remaining);
    if (selected.length > remaining) {
      this.notify.warning(this.i18n.t('admin.maxImagesReached'));
    }

    for (const file of toUpload) {
      const validationError = this.uploadService.validateImage(file);
      if (validationError) {
        this.notify.error(validationError);
        input.value = '';
        return;
      }
    }

    this.uploading.set(true);
    this.uploadService.uploadImages(toUpload).subscribe({
      next: urls => {
        this.images.update(list => {
          const merged = [...list];
          for (const url of urls) {
            if (url && !merged.includes(url)) merged.push(url);
          }
          return merged.slice(0, this.maxImages);
        });
        this.uploading.set(false);
        this.notify.success(this.i18n.t('admin.imagesUploaded', { count: urls.length }));
        input.value = '';
      },
      error: () => {
        this.uploading.set(false);
        input.value = '';
      }
    });
  }

  addImageUrl(): void {
    const raw = this.form.controls.coverImageUrl.value.trim();
    if (!raw) return;
    if (this.images().length >= this.maxImages) {
      this.notify.warning(this.i18n.t('admin.maxImagesReached'));
      return;
    }
    this.images.update(list => (list.includes(raw) ? list : [...list, raw]));
    this.form.controls.coverImageUrl.setValue('');
  }

  setAsCover(index: number): void {
    this.images.update(list => {
      if (index <= 0 || index >= list.length) return list;
      const copy = [...list];
      const [chosen] = copy.splice(index, 1);
      copy.unshift(chosen);
      return copy;
    });
  }

  removeImage(index: number): void {
    this.images.update(list => list.filter((_, i) => i !== index));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.warning(this.i18n.t('common.missingRequiredFields'));
      return;
    }
    const v = this.form.getRawValue();
    if (v.discountPrice !== null && v.discountPrice >= v.price) {
      this.notify.warning(this.i18n.t('admin.discountWarning'));
      return;
    }

    // Include any typed URL not yet clicked into the gallery
    const pendingUrl = v.coverImageUrl.trim();
    const gallery = [...this.images()];
    if (pendingUrl && !gallery.includes(pendingUrl) && gallery.length < this.maxImages) {
      gallery.push(pendingUrl);
    }

    const dto: BookUpsertDto = {
      title: v.title.trim(),
      titleAr: v.titleAr.trim() || null,
      author: v.author.trim(),
      authorAr: v.authorAr.trim() || null,
      categoryId: Number(v.categoryId),
      isbn: v.isbn.trim() || undefined,
      description: v.description.trim() || undefined,
      descriptionAr: v.descriptionAr.trim() || null,
      price: Number(v.price),
      discountPrice: v.discountPrice !== null && String(v.discountPrice) !== '' ? Number(v.discountPrice) : null,
      stockQuantity: Math.floor(Number(v.stockQuantity)),
      coverImageUrl: gallery[0] || undefined,
      imageUrls: gallery,
      publisher: v.publisher.trim() || undefined,
      publishedDate: v.publishedDate ? v.publishedDate : null,
      pageCount: v.pageCount !== null && String(v.pageCount) !== '' ? Math.floor(Number(v.pageCount)) : null,
      language: v.language.trim() || undefined,
      isFeatured: v.isFeatured
    };

    this.saving.set(true);
    const req$ = this.bookId ? this.bookService.update(this.bookId, dto) : this.bookService.create(dto);
    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(this.i18n.t(this.bookId ? 'admin.bookUpdated' : 'admin.bookCreated'));
        this.router.navigate(['/admin/books']);
      },
      error: () => this.saving.set(false)
    });
  }
}
