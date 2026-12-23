import { EgpPipe } from '../../shared/pipes/egp.pipe';
import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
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

/** Validates Egyptian mobile numbers (010/011/012/015 + 8 digits, with optional +20/0020/20 prefix). */
function egyptianPhoneValidator(control: AbstractControl): ValidationErrors | null {
  const raw = String(control.value ?? '').trim();
  if (!raw) return null; // handled by Validators.required
  const cleaned = raw.replace(/[\s\-()]/g, '');
  const valid = /^(?:\+?20|0020)?0?1[0125]\d{8}$/.test(cleaned);
  return valid ? null : { egyptianPhone: true };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [EgpPipe, RouterLink, ReactiveFormsModule, ImageUrlPipe, TranslatePipe, EmptyStateComponent],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {
  @ViewChild('phoneInput') phoneInput?: ElementRef<HTMLInputElement>;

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
    phoneNumber: ['', [Validators.required, egyptianPhoneValidator, Validators.maxLength(40)]],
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

  async placeOrder(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const fieldLabels = [
        { key: 'fullName', labelKey: 'checkout.fullName' },
        { key: 'phoneNumber', labelKey: 'checkout.phone' },
        { key: 'customerEmail', labelKey: 'checkout.emailOptional' },
        { key: 'addressLine', labelKey: 'checkout.street' },
        { key: 'city', labelKey: 'checkout.city' },
        { key: 'country', labelKey: 'checkout.country' }
      ] as const;
      const invalidLabels = fieldLabels
        .filter(f => this.form.controls[f.key].invalid)
        .map(f => this.i18n.t(f.labelKey));
      const sep = this.i18n.isRtl() ? '، ' : ', ';
      const message = invalidLabels.length
        ? this.i18n.t('common.missingRequiredFieldsList', { fields: invalidLabels.join(sep) })
        : this.i18n.t('common.missingRequiredFields');
      this.notify.warning(message);
      setTimeout(() => {
        const firstInvalid = document.querySelector<HTMLElement>('.checkout-forms .is-invalid');
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid?.focus();
      });
      return;
    }
    if (this.cart.isEmpty()) return;

    const v = this.form.getRawValue();
    const phone = v.phoneNumber.trim();
    const totalNum = this.cart.total().toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    const formattedTotal = this.i18n.lang() === 'ar' ? `${totalNum} ج.م` : `${totalNum} EGP`;

    const confirmed = await this.notify.confirm({
      title: this.i18n.t('checkout.confirmWhatsappTitle'),
      text: this.i18n.t('checkout.confirmWhatsappText', { phone, total: formattedTotal }),
      confirmText: this.i18n.t('checkout.confirmAndOrder'),
      cancelText: this.i18n.t('checkout.editNumber')
    });

    if (!confirmed) {
      setTimeout(() => {
        this.phoneInput?.nativeElement.focus();
        this.phoneInput?.nativeElement.select();
      });
      return;
    }

    this.submitting.set(true);
    const payload: CreateOrderDto = {
      items: this.cart.items().map(i => ({ bookId: i.bookId, quantity: i.quantity })),
      shippingAddress: {
        fullName: v.fullName.trim(),
        phoneNumber: phone,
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
