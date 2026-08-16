import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs';
import { Book, CreateBookDto, UpdateBookDto } from '../models/book.model';

@Injectable({
  providedIn: 'root'
})
export class BookService {
  private apiUrl = 'https://localhost:7161/api/Books';

  constructor(private http: HttpClient) {}

  getBooks(): Observable<Book[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => response.data || [])
    );
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }

  createBook(book: CreateBookDto): Observable<any> {
    return this.http.post<any>(this.apiUrl, book);
  }

  updateBook(book: UpdateBookDto): Observable<any> {
    return this.http.put<any>(this.apiUrl, book);
  }

  deleteBook(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  reserveBook(bookId: number, customerId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${bookId}/reserve?customer=${customerId}`, {});
  }

  returnBook(bookId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${bookId}/return`, {});
  }
}
