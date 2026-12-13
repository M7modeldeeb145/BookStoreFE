export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PaymentMethod = 'CashOnDelivery' | 'Card';
export type PaymentStatus = 'Pending' | 'Paid' | 'Refunded';

export const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export interface ShippingAddressDto {
  fullName: string;
  phoneNumber: string;
  addressLine: string;
  city: string;
  country: string;
  postalCode?: string;
}

export interface CreateOrderItemDto {
  bookId: number;
  quantity: number;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
  shippingAddress: ShippingAddressDto;
  customerEmail?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface OrderItemDto {
  id: number;
  bookId: number;
  bookTitle: string;
  bookTitleAr?: string | null;
  coverImageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  userId?: number | null;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  itemCount: number;
  shippingAddress: ShippingAddressDto;
  notes?: string;
  createdAt: string;
  items: OrderItemDto[];
}

export interface OrderQuery {
  status?: OrderStatus | null;
  search?: string | null;
  page?: number;
  pageSize?: number;
}

export function paymentMethodLabel(m: PaymentMethod): string {
  return m === 'CashOnDelivery' ? 'Cash on Delivery' : 'Card (Demo)';
}
