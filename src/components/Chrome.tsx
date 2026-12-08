import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Mail, Phone, X } from 'lucide-react';
import { useCart } from '../state/cart';
import { usePrefs } from '../state/prefs';
import { getProduct, products } from '../data/products';
import { store } from '../config/store';
import { whatsappLink } from '../lib/whatsapp';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';
import { Logo } from './Logo';
import { PaymentBadges } from './ui';

/* ---------- Cart toast (added / removed + undo) ---------- */
export function CartToast() {
  const { toast, dismissToast, undoRemove, open } = useCart();
  const { t, pick } = usePrefs();
  const p = toast ? getProduct(toast.slug) : undefined;
  return (
    <div className="toast-region" aria-live="polite" role="status">
      {toast && p && (
        <div className="toast" key={toast.id}>
          <img src={p.images.packSm} alt="" />
          <span className="grow">{toast.kind === 'added' ? t.cart.addedToast(pick(p.name)) : t.cart.removed(pick(p.name))}</span>
          {toast.kind === 'added' ? (
            <button type="button" className="btn" onClick={() => { dismissToast(); open(); }}>
              {t.cart.view}
            </button>
          ) : (
            <button type="button" className="btn" onClick={undoRemove}>
              {t.cart.undo}
            </button>
          )}
          <button type="button" className="icon-btn" onClick={dismissToast} aria-label={t.common.close}>
            <X />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Preview-store banner ---------- */
export function DemoBanner() {
  const { t } = usePrefs();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem('mbo.demoBanner') === 'hidden';
    } catch {
      return false;
    }
  });
  if (!store.demoMode || hidden) return null;
  return (
    <div className="demo-banner" role="region" aria-label={t.demo.label}>
      <div className="container">
        <Info aria-hidden="true" />
        <p>{t.demo.banner}</p>
        <button
          type="button"
          className="icon-btn"
          aria-label={t.demo.dismiss}
          onClick={() => {
            setHidden(true);
            try {
              sessionStorage.setItem('mbo.demoBanner', 'hidden');
            } catch {
              /* ignore */
            }
          }}
        >
          <X />
        </button>
      </div>
    </div>
  );
}

/* ---------- Floating WhatsApp button ---------- */
/** On product pages the buy box has its own WhatsApp link, so the floating button
 * steps aside on small screens instead of covering the quantity controls. */
export function WhatsAppFab({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  const { t } = usePrefs();
  const href = whatsappLink(t.contact.whatsappMsg);
  const cls = `wa-fab ${hideOnMobile ? 'hide-mobile' : ''}`;
  if (!href) {
    return (
      <aside aria-label={t.contact.whatsapp}>
        <Link to="/contact" className={cls} aria-label={`${t.contact.whatsapp} — ${t.common.notConfigured}`} title={t.order.whatsappMissing}>
          <WhatsAppIcon />
        </Link>
      </aside>
    );
  }
  return (
    <aside aria-label={t.contact.whatsapp}>
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label={t.contact.whatsappCta}>
        <WhatsAppIcon />
      </a>
    </aside>
  );
}

/* ---------- Footer ---------- */
export function Footer() {
  const { t, pick, lang } = usePrefs();
  const wa = whatsappLink(t.contact.whatsappMsg);
  const socials = [
    { key: 'facebook', href: store.social.facebook, Icon: FacebookIcon, label: 'Facebook' },
    { key: 'instagram', href: store.social.instagram, Icon: InstagramIcon, label: 'Instagram' },
    { key: 'tiktok', href: store.social.tiktok, Icon: TikTokIcon, label: 'TikTok' },
  ];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo size="lg" />
            <p>{t.footer.tagline}</p>
            <div>
              <p className="footer-label">{t.footer.social}</p>
              <ul role="list" className="socials">
                {socials.map(({ key, href, Icon, label }) => (
                  <li key={key}>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="icon-btn">
                        <Icon />
                      </a>
                    ) : (
                      <span className="icon-btn is-disabled" aria-label={`${label} — ${t.common.notConfigured}`} title={t.common.notConfigured} role="img">
                        <Icon />
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <nav className="footer-col" aria-label={t.footer.shop}>
            <p className="footer-label">{t.footer.shop}</p>
            <ul role="list">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link to={`/product/${p.slug}`}>{pick(p.name)}</Link>
                </li>
              ))}
              <li>
                <Link to="/shop">{t.common.shopAll}</Link>
              </li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label={t.footer.help}>
            <p className="footer-label">{t.footer.help}</p>
            <ul role="list">
              <li><Link to="/faq">{t.nav.faq}</Link></li>
              <li><Link to="/shipping-returns">{t.footer.shipping}</Link></li>
              <li><Link to="/contact">{t.nav.contact}</Link></li>
              <li><Link to="/#learn">{t.learn.eyebrow}</Link></li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label={t.footer.company}>
            <p className="footer-label">{t.footer.company}</p>
            <ul role="list">
              <li><Link to="/about">{t.nav.about}</Link></li>
              <li><Link to="/privacy">{t.footer.privacy}</Link></li>
              <li><Link to="/terms">{t.footer.terms}</Link></li>
            </ul>
          </nav>

          <div className="footer-col">
            <p className="footer-label">{t.footer.contact}</p>
            <ul role="list" className="footer-contact">
              <li>
                <WhatsAppIcon />
                {wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer">
                    <bdi className="ltr">{store.contact.whatsappDisplay}</bdi>
                  </a>
                ) : (
                  <span className="muted">{t.contact.whatsapp} · {t.common.toBeProvided}</span>
                )}
              </li>
              <li>
                <Phone />
                {store.contact.phone ? (
                  <a href={`tel:${store.contact.phone}`}>
                    <bdi className="ltr">{store.contact.phoneDisplay}</bdi>
                  </a>
                ) : (
                  <span className="muted">{t.contact.phone} · {t.common.toBeProvided}</span>
                )}
              </li>
              <li>
                <Mail />
                {store.contact.email ? (
                  <a href={`mailto:${store.contact.email}`}>{store.contact.email}</a>
                ) : (
                  <span className="muted">{t.contact.email} · {t.common.toBeProvided}</span>
                )}
              </li>
            </ul>
            {store.contact.isDemo && <p className="badge badge-warn footer-demo">{t.common.demo}</p>}
          </div>
        </div>

        <div className="footer-pay">
          <p className="footer-label">{t.footer.payments}</p>
          <PaymentBadges />
        </div>

        <p className="footer-disclaimer">{t.footer.disclaimer}</p>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {lang === 'ar' ? 'إم بي او فارما' : store.brandName}. {t.footer.rights}
          </p>
          <p className="footer-legal">
            <Link to="/privacy">{t.footer.privacy}</Link>
            <Link to="/terms">{t.footer.terms}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
