import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CircleCheck, Truck } from 'lucide-react';
import { getProduct, products, type Product } from '../data/products';
import { usePrefs } from '../state/prefs';
import { useCart } from '../state/cart';
import { useOffscreen, usePageMeta } from '../lib/hooks';
import { whatsappLink } from '../lib/whatsapp';
import { Accordion, Breadcrumbs, PackImage, PaymentBadges, Pending, QtyStepper, Reveal } from '../components/ui';
import { AddButton, ProductCard } from '../components/ProductCard';
import { IngredientDetail } from '../components/IngredientExplorer';
import { IngredientArt } from '../components/IngredientArt';
import { WhatsAppIcon } from '../components/BrandIcons';
import NotFound from './NotFound';

export default function ProductPage() {
  const { slug } = useParams();
  const product = getProduct(slug);
  if (!product) return <NotFound />;
  return <ProductView product={product} key={product.slug} />;
}

/** Product page — buy box first, then just three things: what's inside, how to use it, questions. */
function ProductView({ product: p }: { product: Product }) {
  const { t, pick, price } = usePrefs();
  const cart = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [ctaRef, ctaOff] = useOffscreen<HTMLDivElement>();
  usePageMeta(`${pick(p.name)} — ${pick(p.focus)}`, pick(p.short));

  // Lift the WhatsApp button above the sticky buy bar while it shows.
  useEffect(() => {
    document.documentElement.style.setProperty('--fab-offset', ctaOff ? '76px' : '0px');
    return () => {
      document.documentElement.style.removeProperty('--fab-offset');
    };
  }, [ctaOff]);

  const buyNow = () => {
    cart.add(p.slug, qty, { silent: true });
    navigate('/checkout');
  };

  const wa = whatsappLink(`${t.contact.whatsappMsg} (${pick(p.name)})`);
  const related = products.filter((x) => x.slug !== p.slug);
  const facts = [p.format && pick(p.format), p.packSize && pick(p.packSize)].filter(Boolean).join(' · ');

  return (
    <div className={`pp tone-${p.tone}`}>
      <div className="container">
        <Breadcrumbs
          items={[
            { label: t.common.home, to: '/' },
            { label: t.product.breadcrumbShop, to: '/shop' },
            { label: pick(p.name) },
          ]}
        />
      </div>

      <section className="container pp-hero" aria-labelledby="pp-title">
        <Gallery product={p} />

        <div className="pp-info">
          <p className="pp-moment">{pick(p.moment)}</p>
          <h1 id="pp-title" className="pp-title">
            {pick(p.name)}
          </h1>
          <p className="pp-short">{pick(p.short)}</p>
          <p className="pp-facts">{facts || `${t.common.dietarySupplement} · ${t.product.formatPending}`}</p>

          <div className="pp-buy" ref={ctaRef}>
            <p className="pp-price">
              <strong className="nums">{price(p.price)}</strong>
              <span className="muted">/ {t.common.perPack}</span>
            </p>
            <div className="pp-actions">
              <QtyStepper value={qty} onChange={setQty} />
              <AddButton slug={p.slug} qty={qty} className="btn btn-tone btn-lg pp-add" />
            </div>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={buyNow}>
              {t.common.buyNow}
              {qty > 1 && <span className="nums">· {price(p.price * qty)}</span>}
            </button>
            <p className="pp-reassure">
              <Truck aria-hidden="true" />
              {t.product.reassure}
            </p>
          </div>

          <PaymentBadges />
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="link-arrow pp-ask">
              <WhatsAppIcon />
              {t.product.askWhatsapp}
            </a>
          ) : (
            <Link to="/contact" className="link-arrow pp-ask">
              <WhatsAppIcon />
              {t.product.askWhatsapp}
            </Link>
          )}
        </div>
      </section>

      <section className="section-sm pp-inside" aria-labelledby="inside-title">
        <div className="container">
          <Reveal className="section-head">
            <h2 id="inside-title">{t.product.insideTitle}</h2>
            <p className="lead">{pick(p.intro)}</p>
          </Reveal>
          <Reveal delay={80}>
            <IngredientDetail product={p} />
          </Reveal>
          {p.slug === 'osteorelax' && <OsteoFlow />}
          {p.slug === 'mbo-immuno' && <VitaminsMinerals />}
        </div>
      </section>

      <section className="section-sm container pp-usage" aria-label={t.product.usageTitle}>
        <Reveal className="usage-card">
          <h2>{t.product.usageTitle}</h2>
          {p.usage ? <p>{pick(p.usage)}</p> : <Pending>{t.product.usagePending}</Pending>}
        </Reveal>
        <Reveal className="usage-card" delay={80}>
          <h2>{t.product.safetyTitle}</h2>
          <ul role="list">
            {t.product.safety.map((s) => (
              <li key={s}>
                <CircleCheck aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section-sm container pp-faq" aria-labelledby="faq-title">
        <Reveal className="section-head">
          <h2 id="faq-title">
            {t.product.faqTitle} {pick(p.name)}
          </h2>
        </Reveal>
        <Accordion items={p.faqs.map((f) => ({ q: pick(f.q), a: pick(f.a) }))} defaultOpen={0} />
      </section>

      <section className="section-sm related" aria-labelledby="rel-title">
        <div className="container">
          <Reveal className="section-head">
            <h2 id="rel-title">{t.product.relatedTitle}</h2>
          </Reveal>
          <div className="pgrid two">
            {related.map((r, i) => (
              <Reveal key={r.slug} delay={i * 90}>
                <ProductCard product={r} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className={`buybar ${ctaOff ? 'show' : ''}`} aria-hidden={!ctaOff}>
        <div className="container buybar-inner">
          <img src={p.images.packSm} alt="" width={64} height={45} />
          <div className="buybar-name">
            <strong>{pick(p.name)}</strong>
            <span className="nums">{price(p.price)}</span>
          </div>
          <AddButton slug={p.slug} qty={qty} className="btn btn-tone" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Gallery ---------- */
function Gallery({ product: p }: { product: Product }) {
  const { t, pick } = usePrefs();
  const [i, setI] = useState(0);
  const slides = [
    { key: 'pack', label: t.product.galleryPack },
    { key: 'front', label: t.product.galleryFront },
    { key: 'inside', label: t.product.galleryInside },
  ];
  return (
    <div className="gallery" aria-roledescription="carousel" aria-label={t.product.galleryLabel}>
      <div className="gallery-main">
        {slides.map((s, idx) => (
          <div
            key={s.key}
            className={`gslide gslide-${s.key} ${idx === i ? 'active' : ''}`}
            aria-hidden={idx !== i}
            role="group"
            aria-roledescription="slide"
            aria-label={s.label}
          >
            {s.key === 'pack' && <PackImage product={p} eager />}
            {s.key === 'front' && (
              <img src={p.images.front} alt={`${pick(p.name)} — ${s.label}`} width={720} height={490} loading="lazy" className="gfront" />
            )}
            {s.key === 'inside' && (
              <div className="ginside">
                <ul role="list">
                  {p.ingredients.map((ing) => (
                    <li key={ing.id}>
                      <IngredientArt icon={ing.icon} />
                      <span>{pick(ing.name)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="gallery-thumbs" role="group" aria-label={t.product.galleryLabel}>
        {slides.map((s, idx) => (
          <button
            key={s.key}
            type="button"
            className={`gthumb ${idx === i ? 'active' : ''}`}
            aria-pressed={idx === i}
            aria-label={`${t.product.showImage(idx + 1)}: ${s.label}`}
            onClick={() => setI(idx)}
          >
            {s.key === 'pack' && <img src={p.images.packSm} alt="" />}
            {s.key === 'front' && <img src={p.images.front} alt="" loading="lazy" />}
            {s.key === 'inside' && <IngredientArt icon={p.ingredients[0].icon} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Osteorelax: how the nutrients work together ---------- */
function OsteoFlow() {
  const { t } = usePrefs();
  const arts = ['d3', 'calcium', 'magnesium'] as const;
  return (
    <Reveal className="flow" delay={120}>
      <h3>{t.ostExplainer.title}</h3>
      <ol role="list" className="flow-steps">
        {t.ostExplainer.steps.map((s, i) => (
          <li key={s.t} style={{ '--i': i } as CSSProperties}>
            <IngredientArt icon={arts[i]} className="flow-art" />
            <div>
              <strong>{s.t}</strong>
              <p>{s.d}</p>
            </div>
            {i < 2 && <ArrowRight className="flow-arrow flip-rtl" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

/* ---------- MBO Immuno: vitamins vs minerals + 25-slot grid ---------- */
function VitaminsMinerals() {
  const { t, num } = usePrefs();
  return (
    <Reveal className="vm" delay={120}>
      <div className="vm-copy">
        <h3>{t.learn.vitaminsVsMinerals}</h3>
        <p>{t.learn.vitamins}</p>
        <p>{t.learn.minerals}</p>
      </div>
      <div className="vm-grid tone-imm" aria-label={t.learn.fullListPending} role="img">
        {Array.from({ length: 25 }, (_, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties}>
            {num(i + 1)}
          </span>
        ))}
      </div>
    </Reveal>
  );
}
