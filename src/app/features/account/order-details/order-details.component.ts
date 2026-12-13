import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderDto, OrderStatus } from '../../../core/models/order.model';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

const TIMELINE_STEPS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    DatePipe,
    ImageUrlPipe,
    TranslatePipe,
    LoaderComponent,
    EmptyStateComponent,
    StatusBadgeClassPipe
  ],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.css'
})
export class OrderDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  readonly steps = TIMELINE_STEPS;
  readonly loading = signal(true);
  readonly cancelling = signal(false);
  readonly order = signal<OrderDto | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading.set(false);
      return;
    }
    this.orderService.getById(id).subscribe({
      next: o => {
        this.order.set(o);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  stepIndex(status: OrderStatus): number {
    return this.steps.indexOf(status);
  }

  async cancelOrder(order: OrderDto): Promise<void> {
    const ok = await this.notify.confirm({
      title: this.i18n.t('account.cancelConfirmTitle', { orderNumber: order.orderNumber }),
      text: this.i18n.t('account.cancelConfirmText'),
      confirmText: this.i18n.t('account.cancelOrder'),
      danger: true
    });
    if (!ok) return;

    this.cancelling.set(true);
    this.orderService.cancel(order.id).subscribe({
      next: updated => {
        this.order.set(updated);
        this.cancelling.set(false);
        this.notify.success(this.i18n.t('account.orderCancelled'));
      },
      error: () => this.cancelling.set(false)
    });
  }
}
