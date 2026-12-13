import { EgpPipe } from '../../../shared/pipes/egp.pipe';
import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardDto } from '../../../core/models/dashboard.model';
import { AdminService } from '../../../core/services/admin.service';
import { I18nService } from '../../../core/services/i18n.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { ImageUrlPipe } from '../../../shared/pipes/image-url.pipe';
import { StatusBadgeClassPipe } from '../../../shared/pipes/status-badge.pipe';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [EgpPipe, RouterLink, DatePipe, ImageUrlPipe, LoaderComponent, StatusBadgeClassPipe, TranslatePipe],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  readonly i18n = inject(I18nService);

  readonly loading = signal(true);
  readonly data = signal<DashboardDto | null>(null);

  ngOnInit(): void {
    this.adminService.getDashboard().subscribe({
      next: d => {
        this.data.set(d);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
