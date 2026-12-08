import { Link } from 'react-router-dom';
import { usePrefs } from '../state/prefs';

type Size = 'sm' | 'md' | 'lg';

/**
 * MBO Pharma wordmark — typography only.
 *
 *   mbo■        Fraunces (soft + "wonky" axes), lowercase, tight
 *   PHARMA      small, widely tracked caps
 *
 * The full stop is the one graphic gesture: a square (from the original pack logo's
 * red square) filled with the three product colours — magenta · azure · gold — so the
 * mark belongs to Ginginorm, Osteorelax and MBO Immuno alike. Always rendered LTR.
 */
function Wordmark({ size }: { size: Size }) {
  return (
    <span className={`wordmark wm-${size}`} aria-hidden="true">
      <span className="wm-name">
        mbo<span className="wm-dot" />
      </span>
      <span className="wm-sub">Pharma</span>
    </span>
  );
}

export function Logo({ size = 'md', onClick }: { size?: Size; onClick?: () => void }) {
  const { lang } = usePrefs();
  return (
    <Link to="/" className="logo" aria-label={lang === 'ar' ? 'إم بي او فارما — الرئيسية' : 'MBO Pharma — Home'} onClick={onClick}>
      <Wordmark size={size} />
    </Link>
  );
}

/** Non-interactive wordmark (loading screen, etc.). */
export function LogoMark({ size = 'md' }: { size?: Size }) {
  return <Wordmark size={size} />;
}
