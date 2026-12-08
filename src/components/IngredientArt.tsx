import { useId } from 'react';
import type { IngredientIcon } from '../data/products';

/**
 * Ingredient illustrations — one consistent set:
 * 120×120 grid · 2px strokes in the product tone · tinted fill · Inter labels.
 * Elements use periodic-table tiles (Ca, Mg, Zn); vitamins use a badge (B6, D3);
 * ginger is drawn as the root itself; the multi-nutrient uses the pack's sphere cluster.
 * Decorative only — every use sits next to a text label, so they are aria-hidden.
 */
export function IngredientArt({ icon, className }: { icon: IngredientIcon; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      {art[icon]}
    </svg>
  );
}

const label = {
  fontFamily: 'Inter, system-ui, sans-serif',
  fontWeight: 650,
  fill: 'var(--tone-ink)',
  textAnchor: 'middle' as const,
};

const Element = ({ symbol, num }: { symbol: string; num: string }) => (
  <g>
    <rect x="20" y="20" width="80" height="80" rx="18" fill="var(--tone-tint)" stroke="var(--tone)" strokeWidth="2" />
    <text x="34" y="40" fontSize="11" {...label} textAnchor="start" opacity="0.8">
      {num}
    </text>
    <text x="60" y="76" fontSize="34" letterSpacing="-1" {...label}>
      {symbol}
    </text>
  </g>
);

const art: Record<IngredientIcon, JSX.Element> = {
  ginger: (
    <g>
      <path d="M61 42c-1.5-11 4-20 15-24-1 11-5.5 19.5-15 24Z" fill="#5E9F4C" />
      <path d="M59 44c-6-8-15-11-24-8 6 8 14 11 24 8Z" fill="#7DB863" />
      <g fill="#EBC07E" stroke="#B9813D" strokeWidth="2">
        <ellipse cx="60" cy="63" rx="20" ry="14" />
        <ellipse cx="39" cy="75" rx="15" ry="11" transform="rotate(-18 39 75)" />
        <ellipse cx="81" cy="77" rx="16" ry="11" transform="rotate(20 81 77)" />
        <ellipse cx="60" cy="88" rx="14" ry="10" />
      </g>
      <g stroke="#B9813D" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.75">
        <path d="M51 59c3 2 7 2 10 0" />
        <path d="M32 73c2 3 6 4 9 3" />
        <path d="M77 75c3 2 7 2 10 0" />
        <path d="M54 88c3 2 8 2 11 0" />
      </g>
    </g>
  ),
  b6: (
    <g>
      <path d="M60 20 95 40v40L60 100 25 80V40Z" fill="var(--tone-tint)" stroke="var(--tone)" strokeWidth="2" strokeLinejoin="round" />
      <text x="60" y="70" fontSize="28" {...label}>
        B6
      </text>
    </g>
  ),
  calcium: <Element symbol="Ca" num="20" />,
  magnesium: <Element symbol="Mg" num="12" />,
  zinc: <Element symbol="Zn" num="30" />,
  d3: (
    <g>
      <g stroke="var(--tone)" strokeWidth="2.5" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={60 + Math.cos(a) * 40} y1={60 + Math.sin(a) * 40} x2={60 + Math.cos(a) * 50} y2={60 + Math.sin(a) * 50} />;
        })}
      </g>
      <circle cx="60" cy="60" r="31" fill="var(--tone-tint)" stroke="var(--tone)" strokeWidth="2" />
      <text x="60" y="70" fontSize="26" {...label}>
        D3
      </text>
    </g>
  ),
  multi: <Multi />,
};

function Multi() {
  const id = useId().replace(/:/g, '');
  const spheres: [number, number, number, 'g' | 's'][] = [
    [46, 46, 13, 'g'],
    [71, 41, 12, 's'],
    [88, 61, 11, 'g'],
    [59, 67, 14, 'g'],
    [35, 72, 11, 's'],
    [79, 85, 12, 'g'],
    [53, 91, 10, 's'],
  ];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFE7A3" />
          <stop offset="0.55" stopColor="#E3A92B" />
          <stop offset="1" stopColor="#9A6410" />
        </radialGradient>
        <radialGradient id={`${id}s`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#B9B5B0" />
          <stop offset="1" stopColor="#6F6A64" />
        </radialGradient>
      </defs>
      {spheres.map(([x, y, r, k], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}${k})`} />
      ))}
    </g>
  );
}
