import { OrderDto } from '../models/order.model';
import { Lang } from '../services/i18n.service';

/**
 * Normalizes a phone number into international digits-only format for wa.me links.
 * Automatically converts Egyptian local mobile numbers (01xxxxxxxxx -> 201xxxxxxxxx).
 */
export function normalizeWhatsAppPhone(raw?: string | null): string {
  if (!raw) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('01')) {
    digits = '2' + digits;
  }
  return digits;
}

function formatMoney(amount: number, lang: Lang): string {
  const num = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return lang === 'ar' ? `${num} ج.م` : `${num} EGP`;
}

const STATUS_AR: Record<string, string> = {
  Pending: 'قيد الانتظار',
  Processing: 'قيد التجهيز',
  Shipped: 'تم الشحن',
  Delivered: 'تم التوصيل',
  Cancelled: 'ملغي'
};

/** Builds a WhatsApp Click-to-Chat URL pre-filled with the full order details. */
export function buildOrderWhatsAppUrl(
  order: OrderDto,
  lang: Lang,
  targetPhone?: string | null,
  fromCustomer = false
): string {
  const phone = normalizeWhatsAppPhone(targetPhone || order.shippingAddress.phoneNumber);
  const addr = order.shippingAddress;
  const fullAddr = [addr.addressLine, addr.city, addr.country, addr.postalCode].filter(Boolean).join(', ');

  let lines: string[];

  if (lang === 'ar') {
    const itemsText = order.items
      .map(i => `• ${i.quantity} × ${i.bookTitleAr || i.bookTitle} — ${formatMoney(i.lineTotal, 'ar')}`)
      .join('\n');

    lines = [
      fromCustomer
        ? `السلام عليكم، قمت بعمل طلب جديد من *دار غنيم للمصاحف* ۞`
        : `السلام عليكم أ/ *${addr.fullName}* ۞\nشكراً لطلبك من *دار غنيم للمصاحف*`,
      '',
      `🧾 *رقم الطلب:* ${order.orderNumber}`,
      `📌 *الحالة:* ${STATUS_AR[order.status] ?? order.status}`,
      '',
      `📖 *تفاصيل الطلب:*`,
      itemsText,
      '',
      `💵 *المجموع الفرعي:* ${formatMoney(order.subtotal, 'ar')}`,
      `🚚 *الشحن:* ${order.shippingFee === 0 ? 'مجاني' : formatMoney(order.shippingFee, 'ar')}`,
      `✅ *الإجمالي:* ${formatMoney(order.total, 'ar')}`,
      `💳 *طريقة الدفع:* الدفع عند الاستلام`,
      '',
      `📍 *عنوان التوصيل:* ${fullAddr}`,
      `📞 *الهاتف:* ${addr.phoneNumber}`,
      ...(order.notes ? [`📝 *ملاحظات:* ${order.notes}`] : [])
    ];
  } else {
    const itemsText = order.items
      .map(i => `• ${i.quantity} × ${i.bookTitle} — ${formatMoney(i.lineTotal, 'en')}`)
      .join('\n');

    lines = [
      fromCustomer
        ? `Assalamu Alaikum, I just placed a new order at *Ghonim Mushaf House* ۞`
        : `Assalamu Alaikum *${addr.fullName}* ۞\nThank you for ordering from *Ghonim Mushaf House*`,
      '',
      `🧾 *Order Number:* ${order.orderNumber}`,
      `📌 *Status:* ${order.status}`,
      '',
      `📖 *Order Details:*`,
      itemsText,
      '',
      `💵 *Subtotal:* ${formatMoney(order.subtotal, 'en')}`,
      `🚚 *Shipping:* ${order.shippingFee === 0 ? 'Free' : formatMoney(order.shippingFee, 'en')}`,
      `✅ *Total:* ${formatMoney(order.total, 'en')}`,
      `💳 *Payment:* Cash on Delivery`,
      '',
      `📍 *Shipping Address:* ${fullAddr}`,
      `📞 *Phone:* ${addr.phoneNumber}`,
      ...(order.notes ? [`📝 *Notes:* ${order.notes}`] : [])
    ];
  }

  const text = encodeURIComponent(lines.join('\n'));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

/** Builds a simple WhatsApp chat link to a phone number (e.g. from the Customers list). */
export function buildWhatsAppChatUrl(phoneNumber?: string | null, greeting?: string): string {
  const phone = normalizeWhatsAppPhone(phoneNumber);
  const query = greeting ? `?text=${encodeURIComponent(greeting)}` : '';
  return `https://wa.me/${phone}${query}`;
}
