import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BookService } from '../../../core/services/book.service';
import { Book } from '../../../core/models/book.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './book-list.component.html',
  styleUrls: ['./book-list.component.css']
})
export class BookListComponent implements OnInit {
  books: Book[] = [];
  loading = false;
  error = '';

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getBooks().subscribe({
      next: (data) => {
        this.books = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load books. Please try again.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  deleteBook(id: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this book?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Deleting...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });
        this.bookService.deleteBook(id).subscribe({
          next: () => {
            this.books = this.books.filter(b => b.id !== id);
            Swal.fire('Deleted!', 'Book has been deleted.', 'success');
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Error', 'Failed to delete book.', 'error');
          }
        });
      }
    });
  }

  reserveBook(bookId: number): void {
    Swal.fire({
      title: 'Reserve Book',
      input: 'number',
      inputLabel: 'Enter Customer ID',
      inputPlaceholder: 'e.g. 123',
      showCancelButton: true,
      confirmButtonText: 'Reserve',
      preConfirm: (customerId) => {
        if (!customerId) {
          Swal.showValidationMessage('Customer ID is required');
          return false;
        }
        if (Number(customerId) < 0) {
          Swal.showValidationMessage('Customer ID cannot be negative');
          return false;
        }
        return customerId;
      }
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Reserving...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });
        this.bookService.reserveBook(bookId, Number(result.value)).subscribe({
          next: () => {
            Swal.fire('Success!', 'Book reserved or added to waiting list.', 'success');
            this.loadBooks();
          },
          error: (err) => {
            console.error(err);
            const msg = err.error?.message || err.error || 'Failed to reserve book.';
            Swal.fire('Error', typeof msg === 'string' ? msg : JSON.stringify(msg), 'error');
          }
        });
      }
    });
  }

  returnBook(bookId: number): void {
    const book = this.books.find(b => b.id === bookId);
    if (book && book.availableCopies === book.totalCopies) {
      Swal.fire('Info', 'All copies are already available', 'info');
      return;
    }

    Swal.fire({
      title: 'Return Book',
      text: 'Are you sure you want to return this book?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, return it!'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Returning...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });
        this.bookService.returnBook(bookId).subscribe({
          next: () => {
            Swal.fire('Returned!', 'Book returned successfully.', 'success');
            this.loadBooks();
          },
          error: (err) => {
            console.error(err);
            const msg = err.error?.message || err.error || 'Failed to return book.';
            Swal.fire('Error', typeof msg === 'string' ? msg : JSON.stringify(msg), 'error');
          }
        });
      }
    });
  }
}
