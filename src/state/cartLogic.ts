/** Pure cart logic — no React, so it is easy to unit-test. */

export interface CartLine {
  slug: string;
  qty: number;
}

export const MAX_QTY = 20;

export type CartAction =
  | { type: 'add'; slug: string; qty?: number }
  | { type: 'set'; slug: string; qty: number }
  | { type: 'remove'; slug: string }
  | { type: 'restore'; line: CartLine; index: number }
  | { type: 'replace'; lines: CartLine[] }
  | { type: 'clear' };

const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n)));

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const qty = clamp(action.qty ?? 1);
      if (lines.some((l) => l.slug === action.slug)) {
        return lines.map((l) => (l.slug === action.slug ? { ...l, qty: clamp(l.qty + qty) } : l));
      }
      return [...lines, { slug: action.slug, qty }];
    }
    case 'set': {
      if (!Number.isFinite(action.qty)) return lines;
      if (action.qty <= 0) return lines.filter((l) => l.slug !== action.slug);
      return lines.map((l) => (l.slug === action.slug ? { ...l, qty: clamp(action.qty) } : l));
    }
    case 'remove':
      return lines.filter((l) => l.slug !== action.slug);
    case 'restore': {
      if (lines.some((l) => l.slug === action.line.slug)) return lines;
      const next = [...lines];
      next.splice(Math.min(action.index, next.length), 0, action.line);
      return next;
    }
    case 'replace':
      return action.lines;
    case 'clear':
      return [];
  }
}

export interface PricedLine extends CartLine {
  unitPrice: number;
  lineTotal: number;
}

export function priceLines(lines: CartLine[], priceOf: (slug: string) => number | undefined): PricedLine[] {
  return lines.flatMap((l) => {
    const unitPrice = priceOf(l.slug);
    if (unitPrice === undefined) return []; // product no longer exists — drop it
    return [{ ...l, unitPrice, lineTotal: unitPrice * l.qty }];
  });
}

/** `shippingFee === null` means the fee is confirmed after ordering, so the total excludes it. */
export function totals(priced: PricedLine[], shippingFee: number | null) {
  const subtotal = priced.reduce((s, l) => s + l.lineTotal, 0);
  const count = priced.reduce((s, l) => s + l.qty, 0);
  const shipping = priced.length === 0 ? 0 : shippingFee;
  const total = shipping === null ? subtotal : subtotal + shipping;
  return { subtotal, count, shipping, total };
}

/** Validate cart data read back from storage. */
export function sanitizeLines(raw: unknown, isKnown: (slug: string) => boolean): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: CartLine[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const { slug, qty } = item as Record<string, unknown>;
    if (typeof slug !== 'string' || !isKnown(slug) || seen.has(slug)) continue;
    if (typeof qty !== 'number' || !Number.isFinite(qty) || qty < 1) continue;
    seen.add(slug);
    out.push({ slug, qty: clamp(qty) });
  }
  return out;
}
