import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Banknote, BookOpen, Headset, MessageCircle, MessageSquareQuote, PhoneCall, Smartphone, Stethoscope } from 'lucide-react';
import { products } from '../data/products';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { whatsappLink } from '../lib/whatsapp';
import { ProductCard } from '../components/ProductCard';
import { IngredientExplorer } from '../components/IngredientExplorer';
import { PackImage, Reveal } from '../components/ui';
import { WhatsAppIcon } from '../components/BrandIcons';

/**
 * Home — a short story in six beats:
 * welcome → products → what's inside → why we do this → our promise → start.
 */
export default function Home() {
  const { t } = usePrefs();
  usePageMeta(t.meta.homeTitle, t.meta.homeDesc);
  return (
    <>
      <Hero />
      <ProductsSection />
      <LearnSection />
      <StorySection />
      <TrustSection />
      <FinalCta />
    </>
  );
}

/* ------------------------------------------------------------------ */
function Hero() {
  const { t } = usePrefs();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <span className="orb orb-gin" />
        <span className="orb orb-ost" />
        <span className="orb orb-imm" />
      </div>
      <div className="container hero-inner">
        <p className="hero-eyebrow hero-in" style={{ '--d': '0ms' } as React.CSSProperties}>
          <span className="sq" aria-hidden="true" />
          {t.hero.eyebrow}
        </p>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-in" style={{ '--d': '90ms' } as React.CSSProperties}>
            {t.hero.titleA}
          </span>
          <span className="hero-accent hero-in" style={{ '--d': '200ms' } as React.CSSProperties}>
            {t.hero.titleB}
            <svg className="scribble" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 14 C 60 4, 120 4, 170 10 S 260 16, 296 6" />
            </svg>
          </span>
        </h1>
        <p className="hero-lead hero-in" style={{ '--d': '320ms' } as React.CSSProperties}>
          {t.hero.lead}
        </p>
        <div className="hero-ctas hero-in" style={{ '--d': '430ms' } as React.CSSProperties}>
          <a href="#products" className="btn btn-primary btn-lg">
            {t.hero.ctaPrimary}
            <ArrowDown />
          </a>
          <Link to="/about" className="btn btn-secondary btn-lg">
            {t.hero.ctaSecondary}
          </Link>
        </div>
        <ul role="list" className="hero-reassure hero-in" style={{ '--d': '540ms' } as React.CSSProperties}>
          {t.hero.reassure.map((r, i) => {
            const Icon = [Banknote, Smartphone, Headset][i];
            return (
              <li key={r}>
                <Icon aria-hidden="true" />
                {r}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function ProductsSection() {
  const { t } = usePrefs();
  return (
    <section className="section products-section" id="products" aria-labelledby="products-title">
      <div className="container">
        <Reveal className="section-head center">
          <p className="eyebrow">{t.products.eyebrow}</p>
          <h2 id="products-title">{t.products.title}</h2>
          <p className="lead">{t.products.lead}</p>
        </Reveal>
        <div className="pgrid">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={i * 110}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function LearnSection() {
  const { t } = usePrefs();
  return (
    <section className="section section-alt learn" id="learn" aria-labelledby="learn-title">
      <div className="container">
        <Reveal className="section-head center">
          <p className="eyebrow">{t.learn.eyebrow}</p>
          <h2 id="learn-title">{t.learn.title}</h2>
          <p className="lead">{t.learn.lead}</p>
        </Reveal>
        <Reveal delay={100}>
          <IngredientExplorer />
        </Reveal>
        <p className="learn-note">
          <Stethoscope aria-hidden="true" />
          {t.learn.note}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function StorySection() {
  const { t } = usePrefs();
  return (
    <section className="section story" aria-labelledby="story-title">
      <div className="container story-grid">
        <Reveal className="story-copy">
          <p className="eyebrow">{t.story.eyebrow}</p>
          <h2 id="story-title">{t.story.title}</h2>
          {t.story.body.map((b) => (
            <p key={b} className="story-p">
              {b}
            </p>
          ))}
          <ul role="list" className="values">
            {t.story.values.map((v) => (
              <li key={v.t}>
                <strong>{v.t}</strong>
                <span>{v.d}</span>
              </li>
            ))}
          </ul>
          <Link to="/about" className="link-arrow">
            {t.story.cta}
            <ArrowRight />
          </Link>
        </Reveal>
        <Reveal className="story-visual" delay={120} aria-hidden="true">
          <div className="story-fronts">
            {products.map((p, i) => (
              <img key={p.slug} src={p.images.front} alt="" className={`story-front f${i}`} loading="lazy" width={720} height={490} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
function TrustSection() {
  const { t } = usePrefs();
  const icons = [BookOpen, Banknote, PhoneCall, Headset];
  const wa = whatsappLink(t.trust.share);
  return (
    <section className="section trust" aria-labelledby="trust-title">
      <div className="container">
        <Reveal className="section-head center">
          <p className="eyebrow">{t.trust.eyebrow}</p>
          <h2 id="trust-title">{t.trust.title}</h2>
        </Reveal>
        <ul role="list" className="trust-grid">
          {t.trust.items.map((it, i) => {
            const Icon = icons[i];
            return (
              <Reveal as="li" key={it.t} delay={i * 80} className="trust-item">
                <span className="trust-icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
              </Reveal>
            );
          })}
        </ul>
        <Reveal className="reviews-note" delay={120}>
          <span className="reviews-icon" aria-hidden="true">
            <MessageSquareQuote />
          </span>
          <div>
            <h3>{t.trust.reviewsTitle}</h3>
            <p>{t.trust.reviewsNote}</p>
          </div>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <WhatsAppIcon />
              {t.trust.share}
            </a>
          ) : (
            <Link to="/contact" className="btn btn-secondary">
              <MessageCircle />
              {t.trust.share}
            </Link>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
export function FinalCta() {
  const { t } = usePrefs();
  const wa = whatsappLink(t.contact.whatsappMsg);
  return (
    <section className="final-cta" aria-labelledby="final-title">
      <div className="container">
        <Reveal className="final-card">
          <div className="final-copy">
            <h2 id="final-title">{t.finalCta.title}</h2>
            <p>{t.finalCta.lead}</p>
            <div className="final-actions">
              <Link to="/shop" className="btn btn-lg final-primary">
                {t.finalCta.button}
                <ArrowRight className="arrow" />
              </Link>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-lg final-secondary">
                  <WhatsAppIcon />
                  {t.finalCta.help}
                </a>
              ) : (
                <Link to="/contact" className="btn btn-lg final-secondary">
                  <MessageCircle />
                  {t.finalCta.help}
                </Link>
              )}
            </div>
          </div>
          <div className="final-packs" aria-hidden="true">
            {products.map((p) => (
              <PackImage key={p.slug} product={p} size="sm" className={`fp-${p.tone}`} />
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
