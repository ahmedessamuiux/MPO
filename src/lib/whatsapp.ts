import { store } from '../config/store';
import type { StoredOrder } from './orders';
import { formatPrice } from './format';

/** wa.me link with a prefilled message, or null when no number is configured. */
export function whatsappLink(message: string): string | null {
  const n = store.contact.whatsapp?.replace(/\D/g, '');
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

export function orderMessage(o: StoredOrder, paymentLabel: string): string {
  const p = (n: number) => formatPrice(n, o.lang);
  const ar = o.lang === 'ar';
  const lines = [
    ar ? `طلب جديد ${o.id}` : `New order ${o.id}`,
    '',
    ...o.items.map((i) => `• ${i.name} × ${i.qty} — ${p(i.lineTotal)}`),
    '',
    `${ar ? 'الإجمالي' : 'Total'}: ${p(o.total)}${o.shipping === null ? (ar ? ' + التوصيل' : ' + delivery') : ''}`,
    `${ar ? 'الدفع' : 'Payment'}: ${paymentLabel}${o.payment.reference ? ` (${o.payment.reference})` : ''}`,
    `${ar ? 'الاسم' : 'Name'}: ${o.customer.fullName}`,
    `${ar ? 'الموبايل' : 'Mobile'}: ${o.customer.phone}`,
    `${ar ? 'العنوان' : 'Address'}: ${[o.address.street, o.address.building, o.address.city, o.address.governorate]
      .filter(Boolean)
      .join('، ')}`,
  ];
  return lines.join('\n');
}
