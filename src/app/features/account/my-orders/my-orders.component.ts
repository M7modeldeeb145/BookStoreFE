import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderDto } from '../../../core/models/order.model';
import { I18nService } from '../../../core/services/i18n.service';
import { OrderService } from '../../../core/services/order.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [EgpPipe, 
    RouterLink,
    DatePipe,
    LoaderComponent,
    EmptyStateComponent,
    PaginationComponent,
    StatusBadgeClassPipe,
    TranslatePipe
  ],
  templateUrl: './my-orders.component.html',
  styleUrl: './my-orders.component.css'
})
export class MyOrdersComponent implements OnInit {
  private readonly orderService = inject(OrderService);
  readonly i18n = inject(I18nService);

  readonly pageSize = 10;
  readonly loading = signal(true);
  readonly orders = signal<OrderDto[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);

  ngOnInit(): void {
    this.load(1);
  }

  load(nextPage: number): void {
    this.loading.set(true);
    this.page.set(nextPage);
    this.orderService.getMyOrders(nextPage, this.pageSize).subscribe({
      next: res => {
        this.orders.set(res.items);
        this.totalCount.set(res.totalCount);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
