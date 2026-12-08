import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Plus } from 'lucide-react';
import type { Product } from '../data/products';
import { usePrefs } from '../state/prefs';
import { useCart } from '../state/cart';
import { PackImage } from './ui';

/** Add-to-cart button with brief "Added ✓" feedback. */
export function AddButton({
  slug,
  qty = 1,
  className = 'btn btn-tone',
  label,
}: {
  slug: string;
  qty?: number;
  className?: string;
  label?: string;
}) {
  const { t } = usePrefs();
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <button
      type="button"
      className={`${className} add-btn ${done ? 'is-done' : ''}`}
      onClick={() => {
        add(slug, qty);
        setDone(true);
      }}
    >
      {done ? <Check /> : <Plus />}
      <span>{done ? t.common.added : label ?? t.common.addToCart}</span>
    </button>
  );
}

/**
 * Product card — understood in seconds:
 * picture → when you'd want it → name → one line → price + add to cart.
 */
export function ProductCard({ product, eager, headingLevel = 3 }: { product: Product; eager?: boolean; headingLevel?: 2 | 3 }) {
  const { t, pick, price } = usePrefs();
  const href = `/product/${product.slug}`;
  const name = pick(product.name);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`pcard tone-${product.tone}`} aria-labelledby={`pc-${product.slug}`}>
      <Link to={href} className="pcard-media" tabIndex={-1} aria-hidden="true">
        <PackImage product={product} eager={eager} />
      </Link>
      <div className="pcard-body">
        <p className="pcard-moment">{pick(product.moment)}</p>
        <Heading id={`pc-${product.slug}`} className="pcard-title">
          <Link to={href}>{name}</Link>
        </Heading>
        <p className="pcard-short">{pick(product.short)}</p>
        <div className="pcard-buy">
          <p className="pcard-price nums">
            {price(product.price)}
            <span className="sr-only"> {t.common.perPack}</span>
          </p>
          <AddButton slug={product.slug} className="btn btn-tone" />
        </div>
        <Link to={href} className="pcard-more">
          {t.products.more(name)}
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
