import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ORDER_STATUSES, OrderDto, OrderStatus } from '../../../core/models/order.model';
import { I18nService } from '../../../core/services/i18n.service';
import { OrderService } from '../../../core/services/order.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    FormsModule,
    DatePipe,
    LoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
    StatusBadgeClassPipe,
    TranslatePipe
  ],
  templateUrl: './admin-orders.component.html',
  styleUrl: './admin-orders.component.css'
})
export class AdminOrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  readonly i18n = inject(I18nService);

  readonly statuses = ORDER_STATUSES;
  readonly pageSize = 15;

  readonly loading = signal(true);
  readonly orders = signal<OrderDto[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);

  search = '';
  status: OrderStatus | null = null;

  ngOnInit(): void {
    this.load(1);
  }

  load(nextPage: number): void {
    this.loading.set(true);
    this.page.set(nextPage);
    this.orderService
      .getAll({
        search: this.search.trim() || null,
        status: this.status,
        page: nextPage,
        pageSize: this.pageSize
      })
      .subscribe({
        next: res => {
          this.orders.set(res.items);
          this.totalCount.set(res.totalCount);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  reset(): void {
    this.search = '';
    this.status = null;
    this.load(1);
  }
}
