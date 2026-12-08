import { useEffect, useId, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Banknote, Check, ChevronRight, Copy, Info, Landmark, Minus, Plus, Smartphone } from 'lucide-react';
import { usePrefs } from '../state/prefs';
import { useReveal } from '../lib/hooks';
import { MAX_QTY } from '../state/cartLogic';
import { enabledPaymentMethods, type PaymentMethodId } from '../config/store';
import type { Product } from '../data/products';

/* ---------- Reveal wrapper ---------- */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  className = '',
  children,
  ...rest
}: {
  as?: ElementType;
  delay?: number;
  className?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  const ref = useReveal<HTMLElement>();
  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ '--delay': `${delay}ms` } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}

/* ---------- Clearly-marked placeholder for unverified content ---------- */
export function Pending({ children, title }: { children: ReactNode; title?: string }) {
  const { t } = usePrefs();
  return (
    <div className="pending" role="note">
      <Info />
      <div>
        <strong>{title ?? t.common.pending}</strong> · {children}
      </div>
    </div>
  );
}

/* ---------- Quantity stepper ---------- */
export function QtyStepper({
  value,
  onChange,
  size,
  label,
  min = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  size?: 'sm';
  label?: string;
  min?: number;
}) {
  const { t, num } = usePrefs();
  return (
    <div className={`qty ${size ?? ''}`} role="group" aria-label={label ?? t.common.quantity}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t.common.decrease}>
        <Minus />
      </button>
      <output aria-live="polite">{num(value)}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={t.common.increase}>
        <Plus />
      </button>
    </div>
  );
}

/* ---------- Accordion ---------- */
export function Accordion({ items, defaultOpen = -1 }: { items: { q: string; a: string }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <div className="accordion">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div className="acc-item" key={i}>
            <h3 style={{ font: 'inherit' }}>
              <button
                type="button"
                className="acc-trigger"
                aria-expanded={isOpen}
                aria-controls={`${base}-p${i}`}
                id={`${base}-t${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span>{it.q}</span>
                <span className="acc-icon" aria-hidden="true">
                  <Plus />
                </span>
              </button>
            </h3>
            <div
              className={`acc-panel ${isOpen ? 'open' : ''}`}
              id={`${base}-p${i}`}
              role="region"
              aria-labelledby={`${base}-t${i}`}
              aria-hidden={!isOpen}
            >
              <div>
                <p>{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Payment method icons + badges ---------- */
export const payIcon: Record<PaymentMethodId, ElementType> = {
  cod: Banknote,
  vodafoneCash: Smartphone,
  instapay: ArrowLeftRight,
  bankTransfer: Landmark,
};

export function PaymentBadges() {
  const { t } = usePrefs();
  return (
    <ul className="paybadges" role="list">
      {enabledPaymentMethods.map((m) => {
        const Icon = payIcon[m];
        return (
          <li key={m} className="paybadge">
            <Icon aria-hidden="true" />
            {t.pay[m]}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Breadcrumbs ---------- */
export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  const { lang } = usePrefs();
  return (
    <nav className="crumbs" aria-label={lang === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}>
      <ol>
        {items.map((it, i) => (
          <li key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            {it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
            {i < items.length - 1 && <ChevronRight className="flip-rtl" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Product pack image ---------- */
export function PackImage({
  product,
  size = 'lg',
  eager,
  className = '',
}: {
  product: Product;
  size?: 'sm' | 'lg';
  eager?: boolean;
  className?: string;
}) {
  const { pick } = usePrefs();
  const { images } = product;
  return (
    <div className={`pack tone-${product.tone} ${className}`}>
      <img
        src={size === 'sm' ? images.packSm : images.pack}
        srcSet={`${images.packSm} 360w, ${images.pack} ${images.width}w`}
        sizes={size === 'sm' ? '180px' : '(max-width: 720px) 80vw, 560px'}
        width={images.width}
        height={images.height}
        alt={`${pick(product.name)} — ${pick(product.packTagline)}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        // @ts-expect-error fetchpriority is valid HTML, not yet in React 18 types
        fetchpriority={eager ? 'high' : undefined}
      />
    </div>
  );
}

/* ---------- Copyable value ---------- */
export function CopyRow({ label, value }: { label: string; value: string }) {
  const { t } = usePrefs();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(id);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      /* clipboard blocked — value is still selectable */
    }
  };
  return (
    <div className="copy-row">
      <dl>
        <dt>{label}</dt>
        <dd>
          <bdi className="ltr">{value}</bdi>
        </dd>
      </dl>
      <button type="button" className="btn btn-secondary btn-sm" onClick={copy} aria-live="polite">
        {copied ? <Check /> : <Copy />}
        {copied ? t.common.copied : t.common.copy}
      </button>
    </div>
  );
}
