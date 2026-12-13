import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CreateOrderDto } from '../../core/models/order.model';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { I18nService } from '../../core/services/i18n.service';
import { NotificationService } from '../../core/services/notification.service';
import { OrderService } from '../../core/services/order.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ImageUrlPipe } from '../../shared/pipes/image-url.pipe';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [EgpPipe, RouterLink, ReactiveFormsModule, ImageUrlPipe, TranslatePipe, EmptyStateComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  readonly cart = inject(CartService);
  readonly i18n = inject(I18nService);
  private readonly auth = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    phoneNumber: ['', [Validators.required, Validators.maxLength(40)]],
    customerEmail: ['', [Validators.email, Validators.maxLength(256)]],
    addressLine: ['', [Validators.required, Validators.maxLength(250)]],
    city: ['', [Validators.required, Validators.maxLength(100)]],
    country: ['Egypt', [Validators.required, Validators.maxLength(100)]],
    postalCode: [''],
    notes: ['']
  });

  ngOnInit(): void {
    const user = this.auth.currentUser();
    if (user) {
      this.form.patchValue({
        fullName: user.fullName ?? '',
        phoneNumber: user.phoneNumber ?? '',
        customerEmail: user.email ?? ''
      });
    }
  }

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[controlName];
    return c.invalid && (c.touched || c.dirty);
  }

  placeOrder(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.cart.isEmpty()) return;

    this.submitting.set(true);
    const v = this.form.getRawValue();
    const payload: CreateOrderDto = {
      items: this.cart.items().map(i => ({ bookId: i.bookId, quantity: i.quantity })),
      shippingAddress: {
        fullName: v.fullName.trim(),
        phoneNumber: v.phoneNumber.trim(),
        addressLine: v.addressLine.trim(),
        city: v.city.trim(),
        country: v.country.trim(),
        postalCode: v.postalCode.trim() || undefined
      },
      customerEmail: v.customerEmail.trim() || undefined,
      paymentMethod: 'CashOnDelivery',
      notes: v.notes.trim() || undefined
    };

    this.orderService.create(payload).subscribe({
      next: order => {
        this.cart.clear();
        this.submitting.set(false);
        this.notify.success(this.i18n.t('checkout.orderPlaced', { orderNumber: order.orderNumber }));
        this.router.navigate(['/order-success', order.orderNumber], { state: { order } });
      },
      error: () => this.submitting.set(false)
    });
  }
}
