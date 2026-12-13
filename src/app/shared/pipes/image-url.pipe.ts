import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../../environments/environment';

const BOOK_PLACEHOLDER_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 450'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23071222'/%3E%3Cstop offset='100%25' stop-color='%23132c54'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='300' height='450' fill='url(%23g)'/%3E%3Crect x='18' y='18' width='264' height='414' rx='10' fill='none' stroke='%23e0b84f' stroke-width='2' stroke-opacity='0.78'/%3E%3Crect x='28' y='28' width='244' height='394' rx='6' fill='none' stroke='%23e0b84f' stroke-width='1' stroke-opacity='0.4'/%3E%3Cg transform='translate(150 205)' fill='none' stroke='%23e0b84f' stroke-width='1.8'%3E%3Crect x='-34' y='-34' width='68' height='68'/%3E%3Crect x='-34' y='-34' width='68' height='68' transform='rotate(45)'/%3E%3Ccircle cx='0' cy='0' r='16' fill='%230b1c36'/%3E%3Ccircle cx='0' cy='0' r='6' fill='%23e0b84f'/%3E%3C/g%3E%3Cpath d='M95 310h110M115 326h70' stroke='%23e0b84f' stroke-width='1.5' stroke-linecap='round' stroke-opacity='0.65'/%3E%3C/svg%3E";

export function resolveImageUrl(url?: string | null): string {
  if (!url || !url.trim()) return BOOK_PLACEHOLDER_SVG;
  const trimmed = url.trim();
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  const base = environment.apiBaseUrl.replace(/\/+$/, '');
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${base}${path}`;
}

@Pipe({
  name: 'imageUrl',
  standalone: true
})
export class ImageUrlPipe implements PipeTransform {
  transform(value?: string | null): string {
    return resolveImageUrl(value);
  }
}
