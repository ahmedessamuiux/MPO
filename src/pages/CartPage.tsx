import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../state/cart';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { getProduct, products } from '../data/products';
import { Breadcrumbs, PackImage, PaymentBadges, QtyStepper } from '../components/ui';
import { ProductCard } from '../components/ProductCard';

/** Full-page cart (same state as the drawer) — for direct links, bookmarks and small screens. */
export default function CartPage() {
  const cart = useCart();
  const { t, pick, price } = usePrefs();
  usePageMeta(t.cart.title);
  const inCart = new Set(cart.lines.map((l) => l.slug));
  const suggestions = products.filter((p) => !inCart.has(p.slug));

  return (
    <div className="page-shell">
      <div className="container">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.cart.title }]} />
        <header className="page-head compact">
          <h1>{t.cart.title}</h1>
          {cart.count > 0 && <p className="lead">{t.nav.cartCount(cart.count)}</p>}
        </header>

        {cart.lines.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-icon" aria-hidden="true">
              <ShoppingCart />
            </div>
            <h2>{t.cart.empty}</h2>
            <p className="muted">{t.cart.emptyLead}</p>
            <Link to="/shop" className="btn btn-primary btn-lg">
              {t.common.shopAll}
              <ArrowRight className="arrow" />
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            <ul role="list" className="cart-lines card">
              {cart.lines.map((l) => {
                const p = getProduct(l.slug)!;
                return (
                  <li key={l.slug} className={`line tone-${p.tone}`}>
                    <Link to={`/product/${p.slug}`} className="line-img" tabIndex={-1} aria-hidden="true">
                      <PackImage product={p} size="sm" />
                    </Link>
                    <div className="line-body">
                      <div className="line-top">
                        <Link to={`/product/${p.slug}`} className="line-name">
                          {pick(p.name)}
                        </Link>
                        <span className="line-total nums">{price(l.lineTotal)}</span>
                      </div>
                      <p className="line-meta">
                        {price(l.unitPrice)} {t.cart.each}
                        {p.packSize && <> · {pick(p.packSize)}</>}
                      </p>
                      <div className="line-actions">
                        <QtyStepper
                          size="sm"
                          value={l.qty}
                          onChange={(n) => (n < 1 ? cart.remove(l.slug) : cart.setQty(l.slug, n))}
                          label={`${t.common.quantity} — ${pick(p.name)}`}
                        />
                        <button type="button" className="btn btn-ghost btn-sm remove-btn" onClick={() => cart.remove(l.slug)}>
                          <Trash2 />
                          {t.common.remove}
                          <span className="sr-only"> {pick(p.name)}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="card cart-summary" aria-label={t.checkout.summary}>
              <div className="sum-row">
                <span>{t.cart.subtotal}</span>
                <strong className="nums" aria-live="polite">
                  {price(cart.subtotal)}
                </strong>
              </div>
              <p className="muted small">{t.cart.shippingNote}</p>
              <Link to="/checkout" className="btn btn-primary btn-lg btn-block">
                {t.cart.checkout}
                <ArrowRight className="arrow" />
              </Link>
              <Link to="/shop" className="btn btn-secondary btn-block">
                {t.cart.continue}
              </Link>
              <PaymentBadges />
            </aside>
          </div>
        )}

        {suggestions.length > 0 && cart.lines.length > 0 && (
          <section className="cart-more" aria-labelledby="cart-more-title">
            <h2 id="cart-more-title">{t.product.relatedTitle}</h2>
            <div className={`pgrid ${suggestions.length === 2 ? 'two' : ''}`}>
              {suggestions.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
