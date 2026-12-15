import { Injectable, inject } from '@angular/core';
import Swal, { SweetAlertIcon } from 'sweetalert2';
import { I18nService } from './i18n.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly i18n = inject(I18nService);

  toast(title: string, icon: SweetAlertIcon = 'success'): void {
    Swal.fire({
      toast: true,
      position: this.i18n.isRtl() ? 'top-start' : 'top-end',
      showConfirmButton: false,
      showCloseButton: true,
      timer: 2800,
      timerProgressBar: true,
      icon,
      title,
      didOpen: toast => {
        toast.style.cursor = 'pointer';
        toast.addEventListener('click', () => Swal.close());
      }
    });
  }

  success(message: string): void {
    this.toast(message, 'success');
  }

  error(message: string): void {
    this.toast(message, 'error');
  }

  info(message: string): void {
    this.toast(message, 'info');
  }

  warning(message: string): void {
    this.toast(message, 'warning');
  }

  /** Shows a confirmation dialog. Resolves to true when the user confirms. */
  async confirm(options: {
    title: string;
    text?: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
  }): Promise<boolean> {
    const result = await Swal.fire({
      title: options.title,
      text: options.text,
      icon: options.danger ? 'warning' : 'question',
      showCancelButton: true,
      confirmButtonText: options.confirmText ?? this.i18n.t('common.confirm'),
      cancelButtonText: options.cancelText ?? this.i18n.t('common.cancel'),
      confirmButtonColor: options.danger ? '#b91c1c' : '#0b4f3c',
      cancelButtonColor: '#6b7872',
      reverseButtons: true,
      focusCancel: !!options.danger
    });
    return result.isConfirmed;
  }

  /** Convenience wrapper for destructive confirmations. */
  confirmDelete(what: string): Promise<boolean> {
    return this.confirm({
      title: this.i18n.t('common.deleteConfirmTitle', { what }),
      text: this.i18n.t('common.cannotUndo'),
      confirmText: this.i18n.t('common.delete'),
      danger: true
    });
  }
}
