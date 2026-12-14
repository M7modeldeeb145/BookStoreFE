import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderDto } from '../../../core/models/order.model';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { environment } from '../../../../environments/environment';
import { OrderService } from '../../../core/services/order.service';
import { buildOrderWhatsAppUrl } from '../../../core/utils/whatsapp.utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [EgpPipe, RouterLink, DatePipe, LoaderComponent, EmptyStateComponent, StatusBadgeClassPipe, TranslatePipe],
  templateUrl: './order-success.component.html',
  styleUrl: './order-success.component.css'
})
export class OrderSuccessComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly order = signal<OrderDto | null>(null);

  ngOnInit(): void {
    const stateOrder = history.state?.order as OrderDto | undefined;
    if (stateOrder?.orderNumber) {
      this.order.set(stateOrder);
      this.loading.set(false);
      return;
    }

    const param = this.route.snapshot.paramMap.get('id')?.trim();
    if (!param) {
      this.loading.set(false);
      return;
    }

    const req$ = /^\d+$/.test(param)
      ? this.orderService.getById(Number(param))
      : this.orderService.trackByOrderNumber(param);

    req$.subscribe({
      next: o => {
        this.order.set(o);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  storeWhatsAppUrl(order: OrderDto): string {
    return buildOrderWhatsAppUrl(order, this.i18n.lang(), environment.storeWhatsAppNumber, true);
  }
}
