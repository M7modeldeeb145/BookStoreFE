import { Injectable, computed, effect, signal } from '@angular/core';
import { BookDto } from '../models/book.model';
import { CartItem, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../models/cart.model';

const CART_KEY = 'bs_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>(this.load());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().reduce((sum, i) => sum + i.quantity, 0));
  readonly isEmpty = computed(() => this._items().length === 0);
  readonly subtotal = computed(() => round2(this._items().reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)));
  readonly shipping = computed(() => (this.isEmpty() || this.subtotal() >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE));
  readonly total = computed(() => round2(this.subtotal() + this.shipping()));
  /** Amount left to unlock free shipping (0 when already free). */
  readonly freeShippingRemaining = computed(() => Math.max(0, round2(FREE_SHIPPING_THRESHOLD - this.subtotal())));

  constructor() {
    effect(() => {
      localStorage.setItem(CART_KEY, JSON.stringify(this._items()));
    });
    // Keep multiple tabs in sync.
    window.addEventListener('storage', e => {
      if (e.key === CART_KEY) this._items.set(this.load());
    });
  }

  quantityOf(bookId: number): number {
    return this._items().find(i => i.bookId === bookId)?.quantity ?? 0;
  }

  /**
   * Adds a book to the cart. Returns the quantity actually added
   * (may be less than requested when stock is limited).
   */
  add(book: BookDto, quantity = 1): number {
    if (book.stockQuantity <= 0 || quantity <= 0) return 0;
    const existing = this._items().find(i => i.bookId === book.id);
    const current = existing?.quantity ?? 0;
    const newQty = Math.min(book.stockQuantity, current + quantity);
    const added = newQty - current;
    if (added <= 0) return 0;

    const snapshot: CartItem = {
      bookId: book.id,
      title: book.title,
      titleAr: book.titleAr ?? null,
      author: book.author,
      authorAr: book.authorAr ?? null,
      coverImageUrl: book.coverImageUrl,
      unitPrice: book.finalPrice,
      stockQuantity: book.stockQuantity,
      quantity: newQty
    };
    this._items.update(items =>
      existing ? items.map(i => (i.bookId === book.id ? snapshot : i)) : [...items, snapshot]
    );
    return added;
  }

  updateQuantity(bookId: number, quantity: number): void {
    this._items.update(items =>
      items.map(i =>
        i.bookId === bookId ? { ...i, quantity: Math.max(1, Math.min(i.stockQuantity, Math.floor(quantity))) } : i
      )
    );
  }

  remove(bookId: number): void {
    this._items.update(items => items.filter(i => i.bookId !== bookId));
  }

  clear(): void {
    this._items.set([]);
  }

  private load(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
      return Array.isArray(parsed)
        ? parsed.filter(i => i && typeof i.bookId === 'number' && i.quantity > 0)
        : [];
    } catch {
      return [];
    }
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
