import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { I18nService } from '../../../core/services/i18n.service';
import { NotificationService } from '../../../core/services/notification.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, TranslatePipe],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly fb = inject(FormBuilder);
  private readonly notify = inject(NotificationService);

  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    phoneNumber: ['']
  });

  ngOnInit(): void {
    const current = this.auth.currentUser();
    if (current) {
      this.form.patchValue({
        fullName: current.fullName,
        phoneNumber: current.phoneNumber ?? ''
      });
    }
    this.auth.me().subscribe({
      next: user => {
        this.form.patchValue({
          fullName: user.fullName,
          phoneNumber: user.phoneNumber ?? ''
        });
      }
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.warning(this.i18n.t('common.missingRequiredFields'));
      return;
    }
    this.saving.set(true);
    const { fullName, phoneNumber } = this.form.getRawValue();
    this.auth
      .updateProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.notify.success(this.i18n.t('account.profileUpdated'));
        },
        error: () => this.saving.set(false)
      });
  }
}
