import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { products } from '../data/products';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { whatsappLink } from '../lib/whatsapp';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs, Reveal } from '../components/ui';
import { WhatsAppIcon } from '../components/BrandIcons';

export default function Shop() {
  const { t } = usePrefs();
  usePageMeta(t.meta.shop);
  const wa = whatsappLink(t.contact.whatsappMsg);
  return (
    <div className="page-shell">
      <div className="container">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.shop.title }]} />
        <header className="page-head">
          <h1>{t.shop.title}</h1>
          <p className="lead">{t.shop.lead}</p>
        </header>
        <div className="pgrid">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={i * 100}>
              <ProductCard product={p} eager={i === 0} headingLevel={2} />
            </Reveal>
          ))}
        </div>
        <div className="shop-help">
          <p>{t.shop.help}</p>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <WhatsAppIcon />
              {t.contact.whatsappCta}
            </a>
          ) : (
            <Link to="/contact" className="btn btn-secondary">
              <MessageCircle />
              {t.nav.contact}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
