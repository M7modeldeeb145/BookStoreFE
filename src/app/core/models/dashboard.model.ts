import { BookDto } from './book.model';
import { OrderDto } from './order.model';

export interface TopSellingBook {
  bookId: number;
  title: string;
  titleAr?: string | null;
  coverImageUrl?: string;
  quantitySold: number;
  revenue: number;
}

export interface CustomerContactDto {
  id: number;
  fullName: string;
  phoneNumber: string;
  email?: string | null;
  addressLine: string;
  city: string;
  country: string;
  postalCode?: string | null;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
  createdAt: string;
}

export interface DashboardDto {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  totalBooks: number;
  lowStockBooks: BookDto[];
  recentOrders: OrderDto[];
  topSellingBooks: TopSellingBook[];
}
