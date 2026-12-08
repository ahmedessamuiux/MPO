import { useEffect, useState, type CSSProperties } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Languages, Menu, Moon, ShoppingCart, Sun, X } from 'lucide-react';
import { Logo } from './Logo';
import { usePrefs } from '../state/prefs';
import { useCart } from '../state/cart';
import { useFocusTrap, useInert, useScrollLock } from '../lib/hooks';
import { products } from '../data/products';
import { PackImage } from './ui';

export function Header() {
  const { t, lang, theme, toggleLang, toggleTheme, num, pick } = usePrefs();
  const cart = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Little bounce on the cart badge when the count changes.
  useEffect(() => {
    if (!cart.count) return;
    setBump(true);
    const id = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(id);
  }, [cart.count]);

  useScrollLock(menuOpen);
  const menuRef = useInert<HTMLDivElement>(!menuOpen);
  const sheetRef = useFocusTrap<HTMLDivElement>(menuOpen, () => setMenuOpen(false));

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/shop', label: t.nav.shop },
    { to: '/about', label: t.nav.about },
    { to: '/faq', label: t.nav.faq },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <>
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />

        <nav className="nav-desktop" aria-label={t.nav.primary}>
          <ul role="list">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className="nav-link">
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button type="button" className="lang-btn" onClick={toggleLang} aria-label={t.nav.languageLabel}>
            <Languages aria-hidden="true" />
            <span lang={lang === 'ar' ? 'en' : 'ar'}>{t.nav.language}</span>
          </button>
          <button
            type="button"
            className="icon-btn theme-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
          >
            <span className="theme-icon" data-mode={theme}>
              <Sun className="sun" />
              <Moon className="moon" />
            </span>
          </button>
          <button type="button" className="icon-btn cart-btn" onClick={cart.open} aria-label={`${t.nav.openCart} — ${t.nav.cartCount(cart.count)}`}>
            <ShoppingCart />
            {cart.count > 0 && (
              <span className={`cart-count ${bump ? 'bump' : ''}`} aria-hidden="true">
                {num(cart.count)}
              </span>
            )}
          </button>
          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label={t.nav.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Menu />
          </button>
        </div>
      </div>

    </header>
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`} id="mobile-menu" aria-hidden={!menuOpen} ref={menuRef}>
        <div className="mobile-backdrop" onClick={() => setMenuOpen(false)} />
        <div className="mobile-sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-label={t.common.menu}>
          <div className="mobile-top">
            <Logo onClick={() => setMenuOpen(false)} />
            <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label={t.nav.closeMenu}>
              <X />
            </button>
          </div>
          <nav aria-label={t.nav.primary}>
            <ul role="list" className="mobile-links">
              {links.map((l, i) => (
                <li key={l.to} style={{ '--i': i } as CSSProperties}>
                  <NavLink to={l.to} end={l.to === '/'}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <ul role="list" className="mobile-products">
            {products.map((p) => (
              <li key={p.slug}>
                <NavLink to={`/product/${p.slug}`} className={`tone-${p.tone}`}>
                  <PackImage product={p} size="sm" />
                  <span>
                    <strong>{pick(p.name)}</strong>
                    <small>{pick(p.moment)}</small>
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mobile-prefs">
            <button type="button" className="btn btn-secondary" onClick={toggleLang} aria-label={t.nav.languageLabel}>
              <Languages aria-hidden="true" />
              <span lang={lang === 'ar' ? 'en' : 'ar'}>{t.nav.language}</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun /> : <Moon />}
              {theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
