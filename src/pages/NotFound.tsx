import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { products } from '../data/products';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { PackImage } from '../components/ui';

export default function NotFound() {
  const { t, pick } = usePrefs();
  usePageMeta(t.meta.notFound);
  return (
    <div className="page-shell notfound">
      <div className="container">
        <p className="nf-code" aria-hidden="true">
          404
        </p>
        <h1>{t.notFound.title}</h1>
        <p className="lead">{t.notFound.lead}</p>
        <div className="hero-ctas">
          <Link to="/" className="btn btn-primary btn-lg">
            {t.common.home}
          </Link>
          <Link to="/shop" className="btn btn-secondary btn-lg">
            {t.common.shopAll}
            <ArrowRight className="arrow" />
          </Link>
        </div>
        <ul role="list" className="nf-products">
          {products.map((p) => (
            <li key={p.slug}>
              <Link to={`/product/${p.slug}`}>
                <PackImage product={p} size="sm" />
                <span>{pick(p.name)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
