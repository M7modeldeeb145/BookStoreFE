import { Pipe, PipeTransform } from '@angular/core';
import { OrderStatus, PaymentStatus } from '../../core/models/order.model';

@Pipe({
  name: 'statusBadgeClass',
  standalone: true
})
export class StatusBadgeClassPipe implements PipeTransform {
  transform(status: OrderStatus | PaymentStatus | string): string {
    switch (status) {
      case 'Delivered':
      case 'Paid':
        return 'badge badge-success';
      case 'Shipped':
      case 'Processing':
        return 'badge badge-info';
      case 'Pending':
        return 'badge badge-warning';
      case 'Cancelled':
      case 'Refunded':
        return 'badge badge-danger';
      default:
        return 'badge badge-neutral';
    }
  }
}
