import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CircleCheck, Clock, Mail, Phone, Send } from 'lucide-react';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { faqGroups, policies } from '../data/content';
import { store } from '../config/store';
import { whatsappLink } from '../lib/whatsapp';
import { Accordion, Breadcrumbs, Pending, Reveal } from '../components/ui';
import { WhatsAppIcon } from '../components/BrandIcons';

/* ================= FAQ ================= */
export function Faq() {
  const { t, pick } = usePrefs();
  usePageMeta(t.meta.faq);
  return (
    <div className="page-shell">
      <div className="container narrow">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.faq.title }]} />
        <header className="page-head">
          <h1>{t.faq.title}</h1>
          <p className="lead">{t.faq.lead}</p>
        </header>
        <nav className="faq-jump" aria-label={t.faq.title}>
          {faqGroups.map((g) => (
            <a key={g.id} href={`#faq-${g.id}`} className="chip">
              {t.faq.groups[g.id]}
            </a>
          ))}
        </nav>
        {faqGroups.map((g) => (
          <Reveal as="section" key={g.id} id={`faq-${g.id}`} className="faq-group" aria-labelledby={`faq-h-${g.id}`}>
            <h2 id={`faq-h-${g.id}`}>{t.faq.groups[g.id]}</h2>
            <Accordion items={g.items.map((i) => ({ q: pick(i.q), a: pick(i.a) }))} />
          </Reveal>
        ))}
        <div className="center-row">
          <Link to="/contact" className="btn btn-primary">
            {t.nav.contact}
            <ArrowRight className="arrow" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ================= Policies ================= */
export function Policy({ id }: { id: keyof typeof policies }) {
  const { t, pick } = usePrefs();
  const doc = policies[id];
  usePageMeta(pick(doc.title));
  return (
    <div className="page-shell">
      <div className="container narrow">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: pick(doc.title) }]} />
        <header className="page-head">
          <h1>{pick(doc.title)}</h1>
        </header>
        <Pending>{t.policy.draft}</Pending>
        <div className="prose">
          {doc.sections.map((s) => (
            <section key={s.h.en}>
              <h2>{pick(s.h)}</h2>
              <p>{pick(s.p)}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================= Contact ================= */
export function Contact() {
  const { t, pick } = usePrefs();
  usePageMeta(t.meta.contact, t.contact.lead);
  const wa = whatsappLink(t.contact.whatsappMsg);
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'demo' | 'handoff'>('idle');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = t.validation.required;
    if (!form.contact.trim()) errs.contact = t.validation.required;
    if (form.message.trim().length < 5) errs.message = t.validation.message;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`c-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const text = `${form.message}\n\n— ${form.name} (${form.contact})`;
    const waHref = whatsappLink(text);
    if (waHref) {
      window.open(waHref, '_blank', 'noopener');
      setStatus('handoff');
    } else if (store.contact.email) {
      window.location.href = `mailto:${store.contact.email}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(text)}`;
      setStatus('handoff');
    } else {
      setStatus('demo');
    }
  };

  const field = (key: 'name' | 'contact' | 'message', label: string, el: 'input' | 'textarea') => (
    <div className={`field ${errors[key] ? 'invalid' : ''}`}>
      <label htmlFor={`c-${key}`}>{label}</label>
      {el === 'input' ? (
        <input
          id={`c-${key}`}
          className="input"
          value={form[key]}
          autoComplete={key === 'name' ? 'name' : 'off'}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? `c-${key}-err` : undefined}
        />
      ) : (
        <textarea
          id={`c-${key}`}
          className="textarea"
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? `c-${key}-err` : undefined}
        />
      )}
      {errors[key] && (
        <p className="field-error" id={`c-${key}-err`}>
          <AlertCircle aria-hidden="true" />
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div className="page-shell">
      <div className="container">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.nav.contact }]} />
        <header className="page-head">
          <h1>{t.contact.title}</h1>
          <p className="lead">{t.contact.lead}</p>
        </header>

        <div className="contact-grid">
          <div className="contact-cards">
            {store.contact.isDemo && (
              <div className="contact-demo">
                <Pending title={t.common.demo}>{t.contact.demoNote}</Pending>
              </div>
            )}
            <Reveal className="contact-card wa-card">
              <span className="contact-icon wa" aria-hidden="true">
                <WhatsAppIcon />
              </span>
              <h2>{t.contact.whatsapp}</h2>
              <p>{t.contact.whatsappDesc}</p>
              {wa && (
                <p className="contact-value">
                  <bdi className="ltr">{store.contact.whatsappDisplay}</bdi>
                </p>
              )}
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                  <WhatsAppIcon />
                  {t.contact.whatsappCta}
                </a>
              ) : (
                <Pending title={t.common.notConfigured}>{t.order.whatsappMissing}</Pending>
              )}
            </Reveal>
            <Reveal className="contact-card" delay={80}>
              <span className="contact-icon" aria-hidden="true">
                <Phone />
              </span>
              <h2>{t.contact.phone}</h2>
              {store.contact.phone ? (
                <a href={`tel:${store.contact.phone}`} className="contact-value">
                  <bdi className="ltr">{store.contact.phoneDisplay}</bdi>
                </a>
              ) : (
                <p className="badge badge-warn">{t.common.toBeProvided}</p>
              )}
            </Reveal>
            <Reveal className="contact-card" delay={140}>
              <span className="contact-icon" aria-hidden="true">
                <Mail />
              </span>
              <h2>{t.contact.email}</h2>
              {store.contact.email ? (
                <a href={`mailto:${store.contact.email}`} className="contact-value">
                  {store.contact.email}
                </a>
              ) : (
                <p className="badge badge-warn">{t.common.toBeProvided}</p>
              )}
            </Reveal>
            <Reveal className="contact-card" delay={200}>
              <span className="contact-icon" aria-hidden="true">
                <Clock />
              </span>
              <h2>{t.contact.hours}</h2>
              {store.contact.hours ? <p>{pick(store.contact.hours)}</p> : <p className="badge badge-warn">{t.common.toBeProvided}</p>}
            </Reveal>
          </div>

          <Reveal as="section" className="card contact-form" aria-labelledby="cf-title" delay={100}>
            <h2 id="cf-title">{t.contact.formTitle}</h2>
            {status !== 'idle' ? (
              <div className={status === 'demo' ? 'pending' : 'notice-success'} role="status">
                {status === 'demo' ? <AlertCircle /> : <CircleCheck />}
                <p>{status === 'demo' ? t.contact.sentDemo : t.contact.sentHandoff}</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="stack">
                {field('name', t.contact.name, 'input')}
                {field('contact', t.contact.contactField, 'input')}
                {field('message', t.contact.message, 'textarea')}
                <button type="submit" className="btn btn-primary btn-lg">
                  <Send className="flip-rtl" />
                  {t.contact.send}
                </button>
              </form>
            )}
            <Link to="/faq" className="link-arrow">
              {t.contact.faqCta}
              <ArrowRight />
            </Link>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
