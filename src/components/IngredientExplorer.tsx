import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Utensils } from 'lucide-react';
import { products, type Product } from '../data/products';
import { usePrefs } from '../state/prefs';
import { IngredientArt } from './IngredientArt';
import { Pending } from './ui';

/** Arrow-key navigation for a WAI-ARIA tablist (RTL aware). */
function useTabKeys(count: number, index: number, setIndex: (i: number) => void) {
  const { dir } = usePrefs();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    let next = -1;
    if (e.key === fwd || e.key === 'ArrowDown') next = (index + 1) % count;
    else if (e.key === back || e.key === 'ArrowUp') next = (index - 1 + count) % count;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = count - 1;
    if (next < 0) return;
    e.preventDefault();
    setIndex(next);
    refs.current[next]?.focus();
  };
  return { refs, onKeyDown };
}

/** Detail panel for one product's ingredients (used on home, Learn and product pages). */
export function IngredientDetail({ product, compact }: { product: Product; compact?: boolean }) {
  const { t, pick } = usePrefs();
  const [index, setIndex] = useState(0);
  const base = useId();
  const ing = product.ingredients[Math.min(index, product.ingredients.length - 1)];
  const { refs, onKeyDown } = useTabKeys(product.ingredients.length, index, setIndex);
  const multiple = product.ingredients.length > 1;

  return (
    <div className={`ingx tone-${product.tone} ${compact ? 'compact' : ''}`}>
      {multiple && (
        <div className="ingx-list" role="tablist" aria-label={`${t.common.ingredients} — ${pick(product.name)}`} onKeyDown={onKeyDown}>
          {product.ingredients.map((it, i) => (
            <button
              key={it.id}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              role="tab"
              id={`${base}-tab-${it.id}`}
              aria-selected={i === index}
              aria-controls={`${base}-panel`}
              tabIndex={i === index ? 0 : -1}
              className="ingx-tab"
              onClick={() => setIndex(i)}
            >
              <IngredientArt icon={it.icon} className="ingx-tab-art" />
              <span>
                <strong>{pick(it.name)}</strong>
                <small>{pick(it.kind)}</small>
              </span>
            </button>
          ))}
        </div>
      )}

      <div
        className="ingx-panel"
        id={`${base}-panel`}
        role={multiple ? 'tabpanel' : undefined}
        aria-labelledby={multiple ? `${base}-tab-${ing.id}` : undefined}
        key={ing.id}
      >
        <div className="ingx-art-wrap" aria-hidden="true">
          <IngredientArt icon={ing.icon} className="ingx-art" />
        </div>
        <div className="ingx-copy">
          <p className="ingx-kind">{pick(ing.kind)}</p>
          <h3 className="ingx-name">{pick(ing.name)}</h3>

          <div className="ingx-block">
            <h4>{t.learn.whatItIs}</h4>
            <p>{pick(ing.plain)}</p>
          </div>

          {ing.functions.length > 0 ? (
            <div className="ingx-block">
              <h4>{t.learn.whatItDoes}</h4>
              <ul role="list" className="ingx-fns">
                {ing.functions.map((f, i) => (
                  <li key={f.en} style={{ '--i': i } as React.CSSProperties}>
                    <CircleCheck aria-hidden="true" />
                    <span>{pick(f)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Pending>{t.learn.multiNote}</Pending>
          )}

          {ing.foodSources && (
            <p className="ingx-food">
              <Utensils aria-hidden="true" />
              <span>
                <strong>{t.learn.whereFound}: </strong>
                {pick(ing.foodSources)}
              </span>
            </p>
          )}

          {compact && <p className="ingx-amount muted">{ing.amount ? pick(ing.amount) : t.learn.amountPending}</p>}
          {!product.ingredientsComplete && <Pending>{t.learn.fullListPending}</Pending>}
        </div>
      </div>
    </div>
  );
}

/** Product tabs + ingredient detail — the "Understand your wellness" explorer. */
export function IngredientExplorer({ showLinks = true }: { showLinks?: boolean }) {
  const { t, pick } = usePrefs();
  const [index, setIndex] = useState(0);
  const base = useId();
  const { refs, onKeyDown } = useTabKeys(products.length, index, setIndex);
  const product = products[index];

  return (
    <div className="explorer">
      <div className="explorer-tabs" role="tablist" aria-label={t.products.eyebrow} onKeyDown={onKeyDown}>
        {products.map((p, i) => (
          <button
            key={p.slug}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="tab"
            id={`${base}-${p.slug}`}
            aria-selected={i === index}
            aria-controls={`${base}-panel`}
            tabIndex={i === index ? 0 : -1}
            className={`explorer-tab tone-${p.tone}`}
            onClick={() => setIndex(i)}
          >
            <img src={p.images.packSm} alt="" width={72} height={50} />
            <span>
              <strong>{pick(p.name)}</strong>
              <small>{pick(p.focus)}</small>
            </span>
          </button>
        ))}
      </div>
      <div className={`explorer-stage tone-${product.tone}`} role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-${product.slug}`}>
        <IngredientDetail product={product} key={product.slug} />
        {showLinks && (
          <Link to={`/product/${product.slug}`} className="link-arrow explorer-link">
            {t.products.more(pick(product.name))}
            <ArrowRight />
          </Link>
        )}
      </div>
    </div>
  );
}
