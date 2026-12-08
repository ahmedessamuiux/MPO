import { describe, expect, it } from 'vitest';
import { cartReducer, MAX_QTY, priceLines, sanitizeLines, totals, type CartLine } from '../state/cartLogic';
import { normalizeEgyptianMobile, validateCheckout, type CheckoutForm } from '../lib/validation';
import { toLatinDigits } from '../lib/format';
import { products } from '../data/products';

const price = (slug: string) => ({ ginginorm: 185, osteorelax: 220 } as Record<string, number>)[slug];

describe('cart reducer', () => {
  it('adds new lines and merges repeat adds', () => {
    let s: CartLine[] = [];
    s = cartReducer(s, { type: 'add', slug: 'ginginorm' });
    s = cartReducer(s, { type: 'add', slug: 'ginginorm', qty: 2 });
    s = cartReducer(s, { type: 'add', slug: 'osteorelax' });
    expect(s).toEqual([
      { slug: 'ginginorm', qty: 3 },
      { slug: 'osteorelax', qty: 1 },
    ]);
  });

  it('clamps quantity to MAX_QTY and removes at zero', () => {
    let s = cartReducer([], { type: 'add', slug: 'ginginorm', qty: 999 });
    expect(s[0].qty).toBe(MAX_QTY);
    s = cartReducer(s, { type: 'set', slug: 'ginginorm', qty: 0 });
    expect(s).toEqual([]);
  });

  it('removes and restores a line at its original position', () => {
    const start: CartLine[] = [
      { slug: 'a', qty: 1 },
      { slug: 'b', qty: 2 },
      { slug: 'c', qty: 1 },
    ];
    const removed = cartReducer(start, { type: 'remove', slug: 'b' });
    expect(removed.map((l) => l.slug)).toEqual(['a', 'c']);
    const restored = cartReducer(removed, { type: 'restore', line: { slug: 'b', qty: 2 }, index: 1 });
    expect(restored).toEqual(start);
  });
});

describe('totals', () => {
  it('computes line totals, subtotal, count and total with shipping', () => {
    const priced = priceLines(
      [
        { slug: 'ginginorm', qty: 2 },
        { slug: 'osteorelax', qty: 1 },
      ],
      price,
    );
    expect(priced.map((l) => l.lineTotal)).toEqual([370, 220]);
    expect(totals(priced, 60)).toEqual({ subtotal: 590, count: 3, shipping: 60, total: 650 });
  });

  it('excludes unknown shipping from the total and charges none on empty carts', () => {
    const priced = priceLines([{ slug: 'ginginorm', qty: 1 }], price);
    expect(totals(priced, null).total).toBe(185);
    expect(totals([], 60)).toEqual({ subtotal: 0, count: 0, shipping: 0, total: 0 });
  });

  it('drops lines for products that no longer exist', () => {
    expect(priceLines([{ slug: 'gone', qty: 1 }], price)).toEqual([]);
  });
});

describe('sanitizeLines', () => {
  it('rejects malformed and duplicate storage data', () => {
    const known = (s: string) => products.some((p) => p.slug === s);
    const raw = [
      { slug: 'ginginorm', qty: 2 },
      { slug: 'ginginorm', qty: 5 },
      { slug: 'nope', qty: 1 },
      { slug: 'osteorelax', qty: -1 },
      { slug: 'mbo-immuno', qty: 50 },
      'junk',
      null,
    ];
    expect(sanitizeLines(raw, known)).toEqual([
      { slug: 'ginginorm', qty: 2 },
      { slug: 'mbo-immuno', qty: MAX_QTY },
    ]);
    expect(sanitizeLines('not an array', known)).toEqual([]);
  });
});

describe('Egyptian mobile validation', () => {
  it.each([
    ['01012345678', '01012345678'],
    ['010 1234 5678', '01012345678'],
    ['+201112345678', '01112345678'],
    ['00201212345678', '01212345678'],
    ['201512345678', '01512345678'],
    ['٠١٠١٢٣٤٥٦٧٨', '01012345678'],
  ])('accepts %s', (input, expected) => {
    expect(normalizeEgyptianMobile(input)).toBe(expected);
  });

  it.each(['0101234567', '01312345678', '1234', '0201234567'])('rejects %s', (input) => {
    expect(normalizeEgyptianMobile(input)).toBeNull();
  });

  it('converts Arabic-Indic digits', () => {
    expect(toLatinDigits('١٢٣ abc ۴۵')).toBe('123 abc 45');
  });
});

describe('checkout validation', () => {
  const valid: CheckoutForm = {
    fullName: 'Ahmed Ali',
    phone: '01012345678',
    email: '',
    governorate: 'cairo',
    city: 'Nasr City',
    street: '12 Abbas El Akkad',
    building: '',
    landmark: '',
    notes: '',
    payment: 'cod',
    reference: '',
  };

  it('passes a complete form', () => {
    expect(validateCheckout(valid)).toEqual({});
  });

  it('flags each missing or invalid field', () => {
    const errs = validateCheckout({ ...valid, fullName: 'Ahmed', phone: '123', email: 'x@', governorate: '', city: ' ', street: '', payment: '' });
    expect(errs).toEqual({
      fullName: 'name',
      phone: 'phone',
      email: 'email',
      governorate: 'governorate',
      city: 'city',
      street: 'street',
      payment: 'payment',
    });
  });
});

describe('catalogue integrity', () => {
  it('has three products with images, prices and bilingual names', () => {
    expect(products).toHaveLength(3);
    for (const p of products) {
      expect(p.price).toBeGreaterThan(0);
      expect(p.name.en && p.name.ar).toBeTruthy();
      expect(p.images.pack).toMatch(/\.webp$/);
      expect(p.ingredients.length).toBeGreaterThan(0);
    }
  });
});
