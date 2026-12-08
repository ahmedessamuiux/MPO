import { BadgeCheck, BookOpen, Headset, Target } from 'lucide-react';
import { products } from '../data/products';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { Breadcrumbs, Pending, Reveal } from '../components/ui';
import { FinalCta } from './Home';

export default function About() {
  const { t } = usePrefs();
  usePageMeta(t.meta.about, t.about.lead);
  const icons = [Target, BookOpen, BadgeCheck, Headset];
  return (
    <>
      <div className="page-shell">
        <div className="container">
          <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.nav.about }]} />
          <header className="page-head about-head">
            <p className="eyebrow">{t.story.eyebrow}</p>
            <h1>{t.about.title}</h1>
            <p className="lead">{t.about.lead}</p>
          </header>

          <Reveal className="about-mosaic" aria-hidden="true">
            {products.map((p) => (
              <div key={p.slug} className={`about-tile tone-${p.tone}`}>
                <img src={p.images.front} alt="" loading="lazy" width={720} height={490} />
              </div>
            ))}
          </Reveal>

          <div className="about-grid">
            <Reveal as="section" className="about-mission" aria-labelledby="mission-title">
              <h2 id="mission-title">{t.about.missionTitle}</h2>
              <p className="about-quote">{t.about.mission}</p>
              {t.story.body.map((b) => (
                <p key={b}>{b}</p>
              ))}
              <Pending>{t.about.historyPending}</Pending>
            </Reveal>

            <section aria-labelledby="approach-title">
              <h2 id="approach-title" className="about-h2">
                {t.about.approachTitle}
              </h2>
              <ul role="list" className="approach">
                {t.about.approach.map((a, i) => {
                  const Icon = icons[i];
                  return (
                    <Reveal as="li" key={a.t} delay={i * 80}>
                      <span className="why-icon" aria-hidden="true">
                        <Icon />
                      </span>
                      <div>
                        <h3>{a.t}</h3>
                        <p>{a.d}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </ul>
            </section>
          </div>

          <Reveal as="section" className="about-quality" aria-labelledby="quality-title">
            <h2 id="quality-title">{t.about.qualityTitle}</h2>
            <Pending>{t.about.qualityPending}</Pending>
          </Reveal>
        </div>
      </div>
      <FinalCta />
    </>
  );
}
