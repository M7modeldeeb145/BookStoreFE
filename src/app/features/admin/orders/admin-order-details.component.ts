import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ORDER_STATUSES, OrderDto, OrderStatus } from '../../../core/models/order.model';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { buildOrderWhatsAppUrl } from '../../../core/utils/whatsapp.utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-order-details',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    FormsModule,
    DatePipe,
    ImageUrlPipe,
    TranslatePipe,
    LoaderComponent,
    EmptyStateComponent,
    StatusBadgeClassPipe
  ],
  templateUrl: './admin-order-details.component.html',
  styleUrl: './admin-order-details.component.css'
})
export class AdminOrderDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  readonly i18n = inject(I18nService);

  readonly statuses = ORDER_STATUSES;
  readonly loading = signal(true);
  readonly updating = signal(false);
  readonly order = signal<OrderDto | null>(null);

  selectedStatus: OrderStatus = 'Pending';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.loading.set(false);
      return;
    }
    this.orderService.getById(id).subscribe({
      next: o => {
        this.order.set(o);
        this.selectedStatus = o.status;
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  whatsappUrl(order: OrderDto): string {
    return buildOrderWhatsAppUrl(order, this.i18n.lang(), order.shippingAddress.phoneNumber, false);
  }

  async updateStatus(order: OrderDto): Promise<void> {
    if (this.selectedStatus === 'Cancelled') {
      const ok = await this.notify.confirm({
        title: this.i18n.t('account.cancelConfirmTitle', { orderNumber: order.orderNumber }),
        text: this.i18n.t('admin.cancelOrderAdminText'),
        confirmText: this.i18n.t('account.cancelOrder'),
        danger: true
      });
      if (!ok) {
        this.selectedStatus = order.status;
        return;
      }
    }

    this.updating.set(true);
    this.orderService.updateStatus(order.id, this.selectedStatus).subscribe({
      next: updated => {
        this.order.set(updated);
        this.selectedStatus = updated.status;
        this.updating.set(false);
        this.notify.success(
          this.i18n.t('admin.statusUpdated', { status: this.i18n.orderStatus(updated.status) })
        );
      },
      error: () => this.updating.set(false)
    });
  }
}
