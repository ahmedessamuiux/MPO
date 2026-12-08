/**
 * Order service.
 *
 * DEMO MODE (no VITE_ORDER_API_URL): orders are saved in this browser's localStorage only.
 * Nothing is transmitted, nothing is charged. The UI says so wherever it matters.
 *
 * PRODUCTION: set VITE_ORDER_API_URL. `submitOrder` POSTs multipart/form-data:
 *   - `order`   — JSON string of the `OrderPayload` below
 *   - `receipt` — optional image file (payment screenshot)
 * and expects `{ "id": "<order number>" }` back (2xx). `addPaymentReference` POSTs to
 * `${VITE_ORDER_API_URL}/{id}/payment-reference` with `reference` and optional `receipt`.
 *
 * The backend is responsible for: validating prices server-side (never trust client totals),
 * storing customer data securely, notifying the team, and verifying manual payments.
 * See README → "Going live".
 */
import type { PaymentMethodId } from '../config/store';
import type { Lang } from './format';
import { readJSON, writeJSON } from './storage';

export interface OrderItem {
  slug: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderPayload {
  customer: { fullName: string; phone: string; email: string };
  address: { governorate: string; city: string; street: string; building: string; landmark: string; notes: string };
  payment: { method: PaymentMethodId; reference: string };
  items: OrderItem[];
  subtotal: number;
  shipping: number | null;
  total: number;
  currency: 'EGP';
  lang: Lang;
}

export interface StoredOrder extends OrderPayload {
  id: string;
  createdAt: string;
  mode: 'demo' | 'api';
  receiptName: string | null;
}

const KEY = 'mbo.orders.v1';
const API = import.meta.env.VITE_ORDER_API_URL as string | undefined;

export function makeOrderId(now = new Date()) {
  const ymd = now.toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
  return `MBO-${ymd}-${rand}`;
}

function saveLocal(order: StoredOrder) {
  const all = readJSON<StoredOrder[]>(KEY, []);
  writeJSON(KEY, [order, ...all.filter((o) => o.id !== order.id)].slice(0, 20));
}

export function getOrder(id: string | undefined): StoredOrder | null {
  if (!id) return null;
  return readJSON<StoredOrder[]>(KEY, []).find((o) => o.id === id) ?? null;
}

export async function submitOrder(payload: OrderPayload, receipt: File | null): Promise<StoredOrder> {
  let id = makeOrderId();
  if (API) {
    const body = new FormData();
    body.append('order', JSON.stringify(payload));
    if (receipt) body.append('receipt', receipt);
    const res = await fetch(API, { method: 'POST', body });
    if (!res.ok) throw new Error(`Order API responded ${res.status}`);
    const data = (await res.json().catch(() => ({}))) as { id?: string };
    if (data.id) id = data.id;
  } else {
    // Small, honest delay so the "placing order" state is perceivable in demo mode.
    await new Promise((r) => setTimeout(r, 650));
  }
  const order: StoredOrder = {
    ...payload,
    id,
    createdAt: new Date().toISOString(),
    mode: API ? 'api' : 'demo',
    receiptName: receipt?.name ?? null,
  };
  // Keep a local copy so the confirmation page can render on refresh.
  saveLocal(order);
  return order;
}

export async function addPaymentReference(id: string, reference: string, receipt: File | null) {
  if (API) {
    const body = new FormData();
    body.append('reference', reference);
    if (receipt) body.append('receipt', receipt);
    const res = await fetch(`${API.replace(/\/$/, '')}/${encodeURIComponent(id)}/payment-reference`, {
      method: 'POST',
      body,
    });
    if (!res.ok) throw new Error(`Order API responded ${res.status}`);
  }
  const existing = getOrder(id);
  if (existing) {
    saveLocal({
      ...existing,
      payment: { ...existing.payment, reference },
      receiptName: receipt?.name ?? existing.receiptName,
    });
  }
}
