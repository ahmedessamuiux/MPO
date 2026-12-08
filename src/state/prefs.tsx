import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { dictionaries, type Dict } from '../i18n/strings';
import { formatNumber, formatPrice, type Lang } from '../lib/format';
import { readString, writeString } from '../lib/storage';
import type { L } from '../data/products';

export type Theme = 'light' | 'dark';

interface Prefs {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  theme: Theme;
  t: Dict;
  toggleLang: () => void;
  toggleTheme: () => void;
  /** Pick the current-language string from a bilingual value. */
  pick: (v: L) => string;
  price: (n: number) => string;
  num: (n: number) => string;
}

const PrefsContext = createContext<Prefs | null>(null);

const initialLang = (): Lang => (document.documentElement.lang === 'ar' ? 'ar' : 'en');
const initialTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    const h = document.documentElement;
    h.lang = lang;
    h.dir = lang === 'ar' ? 'rtl' : 'ltr';
    writeString('mbo.lang', lang);
  }, [lang]);

  useEffect(() => {
    const h = document.documentElement;
    // Suppress transitions for the frame the theme flips, so every surface changes together.
    h.classList.add('theme-switching');
    h.dataset.theme = theme;
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute('content', theme === 'dark' ? '#100C0A' : '#FBF8F3'));
    const id = window.setTimeout(() => h.classList.remove('theme-switching'), 80);
    return () => window.clearTimeout(id);
  }, [theme]);

  // Follow the OS theme until the visitor picks one explicitly.
  useEffect(() => {
    if (readString('mbo.theme')) return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      if (!readString('mbo.theme')) setTheme(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggleLang = useCallback(() => setLang((l) => (l === 'en' ? 'ar' : 'en')), []);
  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'light' ? 'dark' : 'light';
      writeString('mbo.theme', next);
      return next;
    });
  }, []);

  const value = useMemo<Prefs>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      theme,
      t: dictionaries[lang],
      toggleLang,
      toggleTheme,
      pick: (v: L) => v[lang],
      price: (n: number) => formatPrice(n, lang),
      num: (n: number) => formatNumber(n, lang),
    }),
    [lang, theme, toggleLang, toggleTheme],
  );

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PrefsProvider');
  return ctx;
}
