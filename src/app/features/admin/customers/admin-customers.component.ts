import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerContactDto } from '../../../core/models/dashboard.model';
import { AdminService } from '../../../core/services/admin.service';
import { I18nService } from '../../../core/services/i18n.service';
import { buildWhatsAppChatUrl } from '../../../core/utils/whatsapp.utils';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [FormsModule, DatePipe, EgpPipe, LoaderComponent, EmptyStateComponent, PaginationComponent, TranslatePipe],
  templateUrl: './admin-customers.component.html',
  styleUrl: './admin-customers.component.css'
})
export class AdminCustomersComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  readonly i18n = inject(I18nService);

  readonly pageSize = 15;
  readonly loading = signal(true);
  readonly customers = signal<CustomerContactDto[]>([]);
  readonly totalCount = signal(0);
  readonly page = signal(1);

  search = '';

  ngOnInit(): void {
    this.load(1);
  }

  load(nextPage: number): void {
    this.loading.set(true);
    this.page.set(nextPage);
    this.adminService
      .getCustomers({ search: this.search.trim() || null, page: nextPage, pageSize: this.pageSize })
      .subscribe({
        next: res => {
          this.customers.set(res.items);
          this.totalCount.set(res.totalCount);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
  }

  whatsappChatUrl(phoneNumber: string, fullName: string): string {
    const greeting =
      this.i18n.lang() === 'ar'
        ? `السلام عليكم أ/ ${fullName} — دار غنيم للمصاحف ۞`
        : `Assalamu Alaikum ${fullName} — Ghonim Mushaf House ۞`;
    return buildWhatsAppChatUrl(phoneNumber, greeting);
  }

  reset(): void {
    this.search = '';
    this.load(1);
  }
}
