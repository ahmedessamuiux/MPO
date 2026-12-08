import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ChevronDown, Clock, Info, ShoppingCart } from 'lucide-react';
import { useCart } from '../state/cart';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { enabledPaymentMethods, governorates, isManualPayment, store, type PaymentMethodId } from '../config/store';
import { getProduct } from '../data/products';
import { normalizeEgyptianMobile, validateCheckout, type CheckoutForm, type Errors } from '../lib/validation';
import { submitOrder } from '../lib/orders';
import { Breadcrumbs, PackImage, payIcon } from '../components/ui';
import { PaymentDetails, PaymentSteps, ReceiptPicker } from '../components/Payment';
import { readJSON, writeJSON } from '../lib/storage';

const DRAFT_KEY = 'mbo.checkoutDraft.v1';
const empty: CheckoutForm = {
  fullName: '',
  phone: '',
  email: '',
  governorate: '',
  city: '',
  street: '',
  building: '',
  landmark: '',
  notes: '',
  payment: '',
  reference: '',
};

export default function Checkout() {
  const { t, pick, price, lang } = usePrefs();
  const cart = useCart();
  const navigate = useNavigate();
  usePageMeta(t.meta.checkout);

  // Restore a draft (minus payment reference) so a refresh doesn't lose typed details.
  const [form, setForm] = useState<CheckoutForm>(() => ({ ...empty, ...readJSON<Partial<CheckoutForm>>(DRAFT_KEY, {}), reference: '' }));
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutForm, boolean>>>({});
  const [receipt, setReceipt] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [showErrorSummary, setShowErrorSummary] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const liveErrors: Errors = useMemo(() => validateCheckout(form), [form]);
  const visibleError = (k: keyof CheckoutForm) => (touched[k] || showErrorSummary ? liveErrors[k] : undefined);

  const update = (k: keyof CheckoutForm, v: string) => {
    const next = { ...form, [k]: v };
    setForm(next);
    const { reference: _r, ...draft } = next;
    writeJSON(DRAFT_KEY, draft);
    if (k === 'payment') setTouched((t0) => ({ ...t0, payment: true }));
  };
  const blur = (k: keyof CheckoutForm) => setTouched((t0) => ({ ...t0, [k]: true }));

  const sections = {
    contact: !liveErrors.fullName && !liveErrors.phone && !liveErrors.email,
    delivery: !liveErrors.governorate && !liveErrors.city && !liveErrors.street,
    payment: !liveErrors.payment,
  };

  if (cart.lines.length === 0 && !submitting) {
    return (
      <div className="page-shell">
        <div className="container narrow checkout-empty">
          <div className="empty-icon" aria-hidden="true">
            <ShoppingCart />
          </div>
          <h1>{t.checkout.emptyTitle}</h1>
          <p className="lead">{t.checkout.emptyLead}</p>
          <Link to="/shop" className="btn btn-primary btn-lg">
            {t.common.shopAll}
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (Object.keys(liveErrors).length) {
      setShowErrorSummary(true);
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    const method = form.payment as PaymentMethodId;
    setSubmitting(true);
    setSubmitError(false);
    try {
      const order = await submitOrder(
        {
          customer: { fullName: form.fullName.trim(), phone: normalizeEgyptianMobile(form.phone)!, email: form.email.trim() },
          address: {
            governorate: pick(governorates.find((g) => g.id === form.governorate)!),
            city: form.city.trim(),
            street: form.street.trim(),
            building: form.building.trim(),
            landmark: form.landmark.trim(),
            notes: form.notes.trim(),
          },
          payment: { method, reference: isManualPayment(method) ? form.reference.trim() : '' },
          items: cart.lines.map((l) => ({
            slug: l.slug,
            name: pick(getProduct(l.slug)!.name),
            qty: l.qty,
            unitPrice: l.unitPrice,
            lineTotal: l.lineTotal,
          })),
          subtotal: cart.subtotal,
          shipping: cart.shipping,
          total: cart.total,
          currency: 'EGP',
          lang,
        },
        isManualPayment(method) ? receipt : null,
      );
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      navigate(`/order/${order.id}`, { replace: true });
      cart.clear();
    } catch {
      setSubmitError(true);
      setSubmitting(false);
    }
  };

  const errorList = (Object.keys(liveErrors) as (keyof CheckoutForm)[]).filter((k) => liveErrors[k]);
  const fieldLabel: Partial<Record<keyof CheckoutForm, string>> = {
    fullName: t.checkout.fullName,
    phone: t.checkout.phone,
    email: t.checkout.email,
    governorate: t.checkout.governorate,
    city: t.checkout.city,
    street: t.checkout.street,
    payment: t.checkout.paymentTitle,
  };

  const Field = ({
    k,
    label,
    hint,
    optional,
    children,
  }: {
    k: keyof CheckoutForm;
    label: string;
    hint?: string;
    optional?: boolean;
    children: ReactNode;
  }) => {
    const err = visibleError(k);
    return (
      <div className={`field ${err ? 'invalid' : ''}`}>
        <label htmlFor={`f-${k}`}>
          {label} {optional && <span className="opt">({t.common.optional})</span>}
        </label>
        {children}
        {hint && !err && (
          <p className="hint" id={`f-${k}-hint`}>
            {hint}
          </p>
        )}
        {err && (
          <p className="field-error" id={`f-${k}-err`}>
            <AlertCircle aria-hidden="true" />
            {t.validation[err]}
          </p>
        )}
      </div>
    );
  };

  const inputProps = (k: keyof CheckoutForm) => ({
    id: `f-${k}`,
    value: form[k],
    onChange: (e: { target: { value: string } }) => update(k, e.target.value),
    onBlur: () => blur(k),
    'aria-invalid': !!visibleError(k),
    'aria-describedby': visibleError(k) ? `f-${k}-err` : `f-${k}-hint`,
  });

  const summary = (
    <div className="summary">
      <ul role="list" className="summary-lines">
        {cart.lines.map((l) => {
          const p = getProduct(l.slug)!;
          return (
            <li key={l.slug} className={`tone-${p.tone}`}>
              <span className="summary-img">
                <PackImage product={p} size="sm" />
                <span className="summary-qty nums" aria-hidden="true">
                  {l.qty}
                </span>
              </span>
              <span className="summary-name">
                <strong>{pick(p.name)}</strong>
                <small>
                  {l.qty} × {price(l.unitPrice)}
                </small>
              </span>
              <span className="nums">{price(l.lineTotal)}</span>
            </li>
          );
        })}
      </ul>
      <dl className="summary-totals">
        <div>
          <dt>{t.cart.subtotal}</dt>
          <dd className="nums">{price(cart.subtotal)}</dd>
        </div>
        <div>
          <dt>{t.checkout.shipping}</dt>
          <dd className="nums">
            {cart.shipping === null ? t.checkout.shippingTbc : price(cart.shipping)}
          </dd>
        </div>
        <div className="grand">
          <dt>{t.checkout.total}</dt>
          <dd className="nums">{price(cart.total)}</dd>
        </div>
      </dl>
    </div>
  );

  const step = (n: number, done: boolean) => (
    <span className={`step-num ${done ? 'done' : ''}`} aria-hidden="true">
      {n}
    </span>
  );

  return (
    <div className="page-shell checkout">
      <div className="container">
        <Breadcrumbs items={[{ label: t.common.home, to: '/' }, { label: t.checkout.title }]} />
        <header className="page-head compact">
          <h1>{t.checkout.title}</h1>
          <p className="checkout-secure">
            <Clock aria-hidden="true" />
            {t.checkout.secure}
          </p>
        </header>


        {/* Mobile: collapsible summary */}
        <div className="summary-mobile">
          <button type="button" className="summary-toggle" aria-expanded={summaryOpen} onClick={() => setSummaryOpen(!summaryOpen)}>
            <ShoppingCart aria-hidden="true" />
            <span>{summaryOpen ? t.checkout.hideSummary : t.checkout.showSummary}</span>
            <ChevronDown className="chev" aria-hidden="true" />
            <strong className="nums">{price(cart.total)}</strong>
          </button>
          <div className={`acc-panel ${summaryOpen ? 'open' : ''}`}>
            <div>{summary}</div>
          </div>
        </div>

        <div className="checkout-grid">
          <form className="checkout-form" onSubmit={onSubmit} noValidate>
            {showErrorSummary && errorList.length > 0 && (
              <div className="error-summary" role="alert" tabIndex={-1} ref={errorRef}>
                <AlertCircle aria-hidden="true" />
                <div>
                  <strong>{t.checkout.fixErrors}</strong>
                  <ul>
                    {errorList.map((k) => (
                      <li key={k}>
                        <a href={`#f-${k}`}>{fieldLabel[k]}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <fieldset className="co-section">
              <legend>
                {step(1, sections.contact)}
                {t.checkout.contactTitle}
              </legend>
              <div className="form-grid">
                <div className="span-2">
                  {Field({ k: 'fullName', label: t.checkout.fullName, children: <input className="input" autoComplete="name" {...inputProps('fullName')} /> })}
                </div>
                {Field({
                  k: 'phone',
                  label: t.checkout.phone,
                  hint: t.checkout.phoneHint,
                  children: <input className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="01X XXXX XXXX" {...inputProps('phone')} />,
                })}
                {Field({
                  k: 'email',
                  label: t.checkout.email,
                  hint: t.checkout.emailHint,
                  optional: true,
                  children: <input className="input" type="email" inputMode="email" autoComplete="email" {...inputProps('email')} />,
                })}
              </div>
            </fieldset>

            <fieldset className="co-section">
              <legend>
                {step(2, sections.delivery)}
                {t.checkout.deliveryTitle}
              </legend>
              <div className="form-grid">
                {Field({
                  k: 'governorate',
                  label: t.checkout.governorate,
                  children: (
                    <select className="select" autoComplete="address-level1" {...inputProps('governorate')}>
                      <option value="">{t.checkout.chooseGovernorate}</option>
                      {governorates.map((g) => (
                        <option key={g.id} value={g.id}>
                          {pick(g)}
                        </option>
                      ))}
                    </select>
                  ),
                })}
                {Field({ k: 'city', label: t.checkout.city, children: <input className="input" autoComplete="address-level2" {...inputProps('city')} /> })}
                <div className="span-2">
                  {Field({
                    k: 'street',
                    label: t.checkout.street,
                    hint: t.checkout.streetHint,
                    children: <input className="input" autoComplete="address-line1" {...inputProps('street')} />,
                  })}
                </div>
                {Field({
                  k: 'building',
                  label: t.checkout.building,
                  optional: true,
                  children: <input className="input" autoComplete="address-line2" {...inputProps('building')} />,
                })}
                {Field({ k: 'landmark', label: t.checkout.landmark, optional: true, children: <input className="input" {...inputProps('landmark')} /> })}
                <div className="span-2">
                  {Field({
                    k: 'notes',
                    label: t.checkout.notes,
                    hint: t.checkout.notesHint,
                    optional: true,
                    children: <textarea className="textarea" rows={3} {...inputProps('notes')} />,
                  })}
                </div>
              </div>
            </fieldset>

            <fieldset className="co-section" aria-describedby={visibleError('payment') ? 'f-payment-err' : undefined}>
              <legend id="pay-legend">
                {step(3, sections.payment)}
                {t.checkout.paymentTitle}
              </legend>
              <div className="pay-options" role="radiogroup" aria-labelledby="pay-legend" id="f-payment" tabIndex={-1}>
                {enabledPaymentMethods.map((m) => {
                  const Icon = payIcon[m];
                  const checked = form.payment === m;
                  return (
                    <label key={m} className={`pay-option ${checked ? 'checked' : ''}`}>
                      <input
                        type="radio"
                        name="payment"
                        value={m}
                        checked={checked}
                        onChange={() => update('payment', m)}
                        className="sr-only"
                      />
                      <span className="pay-radio" aria-hidden="true" />
                      <span className={`pay-icon pi-${m}`} aria-hidden="true">
                        <Icon />
                      </span>
                      <span className="pay-text">
                        <strong>{t.pay[m]}</strong>
                        <small>{t.pay[`${m}Desc` as const]}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
              {visibleError('payment') && (
                <p className="field-error" id="f-payment-err">
                  <AlertCircle aria-hidden="true" />
                  {t.validation.payment}
                </p>
              )}

              {form.payment && (
                <div className="pay-panel" key={form.payment}>
                  <PaymentSteps method={form.payment} />
                  {isManualPayment(form.payment) && (
                    <>
                      <PaymentDetails method={form.payment} />
                      <p className="pay-note">
                        <Info aria-hidden="true" />
                        {t.pay.notCharged}
                      </p>
                      <div className="form-grid">
                        <div className="span-2">
                          {Field({
                            k: 'reference',
                            label: t.pay.reference,
                            hint: `${t.pay.referenceHint} ${t.pay.referenceLater}`,
                            optional: true,
                            children: <input className="input" dir="ltr" autoComplete="off" {...inputProps('reference')} />,
                          })}
                        </div>
                        <div className="span-2">
                          <ReceiptPicker id="receipt" file={receipt} onChange={setReceipt} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </fieldset>

            <fieldset className="co-section co-review">
              <legend>
                {step(4, false)}
                {t.checkout.reviewTitle}
              </legend>
              <div className="review-summary">{summary}</div>
              {store.demoMode && (
                <p className="pending">
                  <Info aria-hidden="true" />
                  {t.checkout.demoNote}
                </p>
              )}
              {submitError && (
                <p className="error-summary" role="alert">
                  <AlertCircle aria-hidden="true" />
                  {t.checkout.submitError}
                </p>
              )}
              <button type="submit" className="btn btn-primary btn-lg btn-block place-btn" disabled={submitting} aria-busy={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {t.checkout.placing}
                  </>
                ) : (
                  <>
                    {t.checkout.place} · <span className="nums">{price(cart.total)}</span>
                  </>
                )}
              </button>
              <p className="agree muted">
                {t.checkout.agree} <Link to="/terms">{t.footer.terms}</Link> {t.checkout.and} <Link to="/privacy">{t.footer.privacy}</Link>.
              </p>
            </fieldset>
          </form>

          <aside className="checkout-aside" aria-label={t.checkout.summary}>
            <div className="card summary-card">
              <h2>{t.checkout.summary}</h2>
              {summary}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
