import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { getProduct, products } from '../data/products';
import { store } from '../config/store';
import { readJSON, writeJSON } from '../lib/storage';
import { cartReducer, priceLines, sanitizeLines, totals, type CartLine, type PricedLine } from './cartLogic';

const KEY = 'mbo.cart.v1';
const known = (slug: string) => products.some((p) => p.slug === slug);

export interface Toast {
  id: number;
  kind: 'added' | 'removed';
  slug: string;
  undo?: { line: CartLine; index: number };
}

interface Cart {
  lines: PricedLine[];
  count: number;
  subtotal: number;
  shipping: number | null;
  total: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (slug: string, qty?: number, opts?: { silent?: boolean }) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  toast: Toast | null;
  dismissToast: () => void;
  undoRemove: () => void;
}

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [raw, dispatch] = useReducer(cartReducer, undefined, () => sanitizeLines(readJSON(KEY, []), known));
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const rawRef = useRef(raw);
  rawRef.current = raw;

  useEffect(() => writeJSON(KEY, raw), [raw]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) dispatch({ type: 'replace', lines: sanitizeLines(readJSON(KEY, []), known) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), toast.kind === 'removed' ? 6000 : 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const add = useCallback((slug: string, qty = 1, opts?: { silent?: boolean }) => {
    dispatch({ type: 'add', slug, qty });
    if (!opts?.silent) setToast({ id: Date.now(), kind: 'added', slug });
  }, []);

  const remove = useCallback((slug: string) => {
    const index = rawRef.current.findIndex((l) => l.slug === slug);
    if (index < 0) return;
    const line = rawRef.current[index];
    dispatch({ type: 'remove', slug });
    setToast({ id: Date.now(), kind: 'removed', slug, undo: { line, index } });
  }, []);

  const undoRemove = useCallback(() => {
    setToast((t) => {
      if (t?.undo) dispatch({ type: 'restore', ...t.undo });
      return null;
    });
  }, []);

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const setQty = useCallback((slug: string, qty: number) => dispatch({ type: 'set', slug, qty }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);
  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo<Cart>(() => {
    const priced = priceLines(raw, (s) => getProduct(s)?.price);
    return {
      lines: priced,
      ...totals(priced, store.shippingFee),
      isOpen,
      open,
      close,
      add,
      setQty,
      remove,
      clear,
      toast,
      dismissToast,
      undoRemove,
    };
  }, [raw, isOpen, open, close, add, setQty, remove, clear, toast, dismissToast, undoRemove]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
