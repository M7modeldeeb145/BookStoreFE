import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './book-form.component.html',
  styleUrls: ['./book-form.component.css']
})
export class BookFormComponent implements OnInit {
  bookForm: FormGroup;
  isEditMode = false;
  bookId: number | null = null;
  loading = false;
  submitting = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private bookService: BookService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.bookForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(255)]],
      totalCopies: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.bookId = +idParam;
      this.loadBook(this.bookId);
    }
  }

  loadBook(id: number): void {
    this.loading = true;
    this.bookService.getBook(id).subscribe({
      next: (book) => {
        this.bookForm.patchValue({
          title: book.title,
          totalCopies: book.totalCopies
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load book details.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onSubmit(): void {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.bookForm.value;

    if (this.isEditMode && this.bookId) {
      this.bookService.updateBook({
        id: this.bookId,
        title: formValue.title,
        totalCopies: formValue.totalCopies
      }).subscribe({
        next: () => this.navigateBack(),
        error: (err) => this.handleError(err)
      });
    } else {
      this.bookService.createBook({
        title: formValue.title,
        totalCopies: formValue.totalCopies
      }).subscribe({
        next: () => this.navigateBack(),
        error: (err) => this.handleError(err)
      });
    }
  }

  private navigateBack(): void {
    this.submitting = false;
    this.router.navigate(['/books']);
  }

  private handleError(err: any): void {
    this.error = 'Failed to save book. Please try again.';
    this.submitting = false;
    console.error(err);
  }
}
