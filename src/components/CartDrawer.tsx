import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '../state/cart';
import { usePrefs } from '../state/prefs';
import { getProduct, products } from '../data/products';
import { useFocusTrap, useInert, useScrollLock } from '../lib/hooks';
import { PackImage, PaymentBadges, QtyStepper } from './ui';

export function CartDrawer() {
  const cart = useCart();
  const { t, pick, price } = usePrefs();
  const navigate = useNavigate();
  useScrollLock(cart.isOpen);
  const panelRef = useFocusTrap<HTMLDivElement>(cart.isOpen, cart.close);
  const rootRef = useInert<HTMLDivElement>(!cart.isOpen);

  const goCheckout = () => {
    cart.close();
    navigate('/checkout');
  };

  return (
    <div className={`drawer ${cart.isOpen ? 'open' : ''}`} aria-hidden={!cart.isOpen} ref={rootRef}>
      <div className="drawer-backdrop" onClick={cart.close} />
      <div className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title" ref={panelRef} tabIndex={-1}>
        <div className="drawer-head">
          <h2 id="cart-title">
            {t.cart.title}
            {cart.count > 0 && <span className="drawer-count"> · {t.nav.cartCount(cart.count)}</span>}
          </h2>
          <button type="button" className="icon-btn" onClick={cart.close} aria-label={t.common.close}>
            <X />
          </button>
        </div>

        {cart.lines.length === 0 ? (
          <div className="drawer-empty">
            <div className="empty-icon" aria-hidden="true">
              <ShoppingCart />
            </div>
            <h3>{t.cart.empty}</h3>
            <p className="muted">{t.cart.emptyLead}</p>
            <ul role="list" className="empty-suggest">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link to={`/product/${p.slug}`} onClick={cart.close} className={`tone-${p.tone}`}>
                    <PackImage product={p} size="sm" />
                    <span>
                      <strong>{pick(p.name)}</strong>
                      <small>{pick(p.moment)}</small>
                    </span>
                    <ArrowRight className="flip-rtl" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <ul role="list" className="drawer-lines">
              {cart.lines.map((l) => {
                const p = getProduct(l.slug)!;
                return (
                  <li key={l.slug} className={`line tone-${p.tone}`}>
                    <Link to={`/product/${p.slug}`} onClick={cart.close} className="line-img" tabIndex={-1} aria-hidden="true">
                      <PackImage product={p} size="sm" />
                    </Link>
                    <div className="line-body">
                      <div className="line-top">
                        <Link to={`/product/${p.slug}`} onClick={cart.close} className="line-name">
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

            <div className="drawer-foot">
              <div className="sum-row">
                <span>{t.cart.subtotal}</span>
                <strong className="nums" aria-live="polite">
                  {price(cart.subtotal)}
                </strong>
              </div>
              <p className="muted small">{t.cart.shippingNote}</p>
              <button type="button" className="btn btn-primary btn-lg btn-block" onClick={goCheckout}>
                {t.cart.checkout}
                <ArrowRight className="arrow" />
              </button>
              <button type="button" className="btn btn-ghost btn-block" onClick={cart.close}>
                {t.cart.continue}
              </button>
              <PaymentBadges />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
