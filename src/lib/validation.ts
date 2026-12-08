import { toLatinDigits } from './format';
import type { PaymentMethodId } from '../config/store';

export interface CheckoutForm {
  fullName: string;
  phone: string;
  email: string;
  governorate: string;
  city: string;
  street: string;
  building: string;
  landmark: string;
  notes: string;
  payment: PaymentMethodId | '';
  reference: string;
}

export type FieldError =
  | 'required'
  | 'name'
  | 'phone'
  | 'email'
  | 'governorate'
  | 'city'
  | 'street'
  | 'payment';

export type Errors = Partial<Record<keyof CheckoutForm, FieldError>>;

/** Normalise an Egyptian mobile number to 11 digits ("01XXXXXXXXX"), or return null. */
export function normalizeEgyptianMobile(input: string): string | null {
  let d = toLatinDigits(input).replace(/[\s\-().]/g, '');
  if (d.startsWith('+20')) d = '0' + d.slice(3);
  else if (d.startsWith('0020')) d = '0' + d.slice(4);
  else if (d.startsWith('20') && d.length === 12) d = '0' + d.slice(2);
  return /^01[0125]\d{8}$/.test(d) ? d : null;
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

export function validateCheckout(f: CheckoutForm): Errors {
  const e: Errors = {};
  const name = f.fullName.trim();
  if (!name) e.fullName = 'required';
  else if (name.split(/\s+/).length < 2) e.fullName = 'name';

  if (!f.phone.trim()) e.phone = 'required';
  else if (!normalizeEgyptianMobile(f.phone)) e.phone = 'phone';

  if (f.email.trim() && !isEmail(f.email)) e.email = 'email';

  if (!f.governorate) e.governorate = 'governorate';
  if (!f.city.trim()) e.city = 'city';
  if (!f.street.trim()) e.street = 'street';
  if (!f.payment) e.payment = 'payment';
  return e;
}

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function validateReceipt(file: File): 'fileType' | 'fileSize' | null {
  if (!RECEIPT_TYPES.includes(file.type)) return 'fileType';
  if (file.size > MAX_RECEIPT_BYTES) return 'fileSize';
  return null;
}
