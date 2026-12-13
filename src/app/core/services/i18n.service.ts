import { Injectable, computed, effect, signal } from '@angular/core';
import { AR_TRANSLATIONS } from '../i18n/ar';
import { EN_TRANSLATIONS } from '../i18n/en';

export type Lang = 'en' | 'ar';

const LANG_KEY = 'bookstore_lang';

const DICTIONARIES: Record<Lang, Record<string, string>> = {
  en: EN_TRANSLATIONS,
  ar: AR_TRANSLATIONS
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(this.loadInitialLang());
  readonly isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const current = this.lang();
      const rtl = current === 'ar';
      if (typeof document !== 'undefined') {
        document.documentElement.lang = current;
        document.documentElement.dir = rtl ? 'rtl' : 'ltr';
        document.title = DICTIONARIES[current]['brand.title'] ?? 'Ghonim Mushaf House';
      }
      try {
        localStorage.setItem(LANG_KEY, current);
      } catch {
        // Ignore storage errors in restricted environments
      }
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
  }

  toggleLang(): void {
    this.lang.update(l => (l === 'en' ? 'ar' : 'en'));
  }

  t(key: string, params?: Record<string, string | number>): string {
    const dict = DICTIONARIES[this.lang()];
    let template = dict[key] ?? EN_TRANSLATIONS[key] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        template = template.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), String(v));
      }
    }
    return template;
  }

  /** Picks the Arabic string when active language is Arabic (falling back to English), and vice versa. */
  pick(en?: string | null, ar?: string | null): string {
    if (this.lang() === 'ar') {
      return (ar && ar.trim()) || (en && en.trim()) || '';
    }
    return (en && en.trim()) || (ar && ar.trim()) || '';
  }

  orderStatus(status: string): string {
    return this.t(`status.${status}`);
  }

  paymentStatus(status: string): string {
    return this.t(`paymentStatus.${status}`);
  }

  paymentMethod(method: string): string {
    return this.t(`paymentMethod.${method}`);
  }

  role(role: string): string {
    return this.t(`role.${role}`);
  }

  private loadInitialLang(): Lang {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === 'ar' || stored === 'en') return stored;
    } catch {
      // Ignore storage errors
    }
    return 'en';
  }
}
