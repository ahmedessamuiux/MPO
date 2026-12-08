import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, CircleCheck, Clock, Info, MapPin } from 'lucide-react';
import { usePrefs } from '../state/prefs';
import { usePageMeta } from '../lib/hooks';
import { addPaymentReference, getOrder, type StoredOrder } from '../lib/orders';
import { formatDate } from '../lib/format';
import { isManualPayment } from '../config/store';
import { getProduct } from '../data/products';
import { orderMessage, whatsappLink } from '../lib/whatsapp';
import { CopyRow, PackImage, Pending, payIcon } from '../components/ui';
import { PaymentDetails, PaymentSteps, ReceiptPicker } from '../components/Payment';
import { WhatsAppIcon } from '../components/BrandIcons';

export default function OrderPage() {
  const { id } = useParams();
  const { t } = usePrefs();
  const [order, setOrder] = useState<StoredOrder | null>(() => getOrder(id));
  usePageMeta(t.meta.order);

  if (!order) {
    return (
      <div className="page-shell">
        <div className="container narrow checkout-empty">
          <div className="empty-icon" aria-hidden="true">
            <AlertCircle />
          </div>
          <h1>{t.order.notFound}</h1>
          <p className="lead">{t.order.notFoundLead}</p>
          <Link to="/shop" className="btn btn-primary btn-lg">
            {t.common.shopAll}
          </Link>
        </div>
      </div>
    );
  }
  return <OrderView order={order} onUpdate={() => setOrder(getOrder(id))} />;
}

function OrderView({ order, onUpdate }: { order: StoredOrder; onUpdate: () => void }) {
  const { t, price, lang } = usePrefs();
  const method = order.payment.method;
  const manual = isManualPayment(method);
  const PayIcon = payIcon[method];
  const status = !manual ? t.order.statusCod : order.payment.reference ? t.order.statusRefReceived : t.order.statusManual;
  const wa = whatsappLink(orderMessage(order, t.pay[method]));

  return (
    <div className="page-shell order">
      <div className="container order-wrap">
        <header className="order-hero">
          <span className="order-check" aria-hidden="true">
            <CircleCheck />
          </span>
          <h1>{order.mode === 'demo' ? t.order.thanksDemo : t.order.thanks}</h1>
          {order.mode === 'demo' && <Pending>{t.order.demoNote}</Pending>}
        </header>

        <div className="order-grid">
          <div className="order-main">
            <section className="card order-meta" aria-label={t.order.number}>
              <CopyRow label={t.order.number} value={order.id} />
              <dl className="order-facts">
                <div>
                  <dt>{t.order.placedOn}</dt>
                  <dd>{formatDate(order.createdAt, lang)}</dd>
                </div>
                <div>
                  <dt>{t.order.status}</dt>
                  <dd className="status">
                    <Clock aria-hidden="true" />
                    {status}
                  </dd>
                </div>
                <div>
                  <dt>{t.checkout.paymentTitle}</dt>
                  <dd className="status">
                    <PayIcon aria-hidden="true" />
                    {t.pay[method]}
                  </dd>
                </div>
              </dl>
            </section>

            {manual && (
              <section className="card" aria-labelledby="pay-title">
                <h2 id="pay-title" className="card-title">
                  {t.order.payTitle}
                </h2>
                <p className="order-amount">
                  {t.checkout.total}: <strong className="nums">{price(order.total)}</strong>
                </p>
                <PaymentDetails method={method} />
                <p className="pay-note">
                  <Info aria-hidden="true" />
                  {t.pay.notCharged}
                </p>
                <ReferenceForm order={order} onSaved={onUpdate} />
              </section>
            )}

            <section className="card" aria-labelledby="next-title">
              <h2 id="next-title" className="sr-only">
                {t.order.nextTitle}
              </h2>
              <PaymentSteps method={method} />
            </section>

            <section className="card order-wa">
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-lg btn-block">
                  <WhatsAppIcon />
                  {t.order.whatsapp}
                </a>
              ) : (
                <Pending title={t.common.notConfigured}>{t.order.whatsappMissing}</Pending>
              )}
            </section>
          </div>

          <aside className="order-aside">
            <section className="card" aria-labelledby="items-title">
              <h2 id="items-title" className="card-title">
                {t.order.items}
              </h2>
              <ul role="list" className="summary-lines">
                {order.items.map((i) => {
                  const p = getProduct(i.slug);
                  return (
                    <li key={i.slug} className={p ? `tone-${p.tone}` : ''}>
                      <span className="summary-img">
                        {p && <PackImage product={p} size="sm" />}
                        <span className="summary-qty nums" aria-hidden="true">
                          {i.qty}
                        </span>
                      </span>
                      <span className="summary-name">
                        <strong>{i.name}</strong>
                        <small>
                          {i.qty} × {price(i.unitPrice)}
                        </small>
                      </span>
                      <span className="nums">{price(i.lineTotal)}</span>
                    </li>
                  );
                })}
              </ul>
              <dl className="summary-totals">
                <div>
                  <dt>{t.cart.subtotal}</dt>
                  <dd className="nums">{price(order.subtotal)}</dd>
                </div>
                <div>
                  <dt>{t.checkout.shipping}</dt>
                  <dd className="nums">{order.shipping === null ? t.checkout.shippingTbc : price(order.shipping)}</dd>
                </div>
                <div className="grand">
                  <dt>{t.checkout.total}</dt>
                  <dd className="nums">{price(order.total)}</dd>
                </div>
              </dl>
            </section>
            <section className="card" aria-labelledby="addr-title">
              <h2 id="addr-title" className="card-title">
                <MapPin aria-hidden="true" />
                {t.order.deliverTo}
              </h2>
              <address className="order-address">
                <strong>{order.customer.fullName}</strong>
                <bdi className="ltr">{order.customer.phone}</bdi>
                <span>{[order.address.street, order.address.building].filter(Boolean).join('، ')}</span>
                <span>{[order.address.city, order.address.governorate].filter(Boolean).join('، ')}</span>
                {order.address.landmark && <span className="muted">{order.address.landmark}</span>}
              </address>
            </section>
            <Link to="/shop" className="btn btn-secondary btn-block">
              {t.order.continue}
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ReferenceForm({ order, onSaved }: { order: StoredOrder; onSaved: () => void }) {
  const { t } = usePrefs();
  const [ref, setRef] = useState(order.payment.reference);
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [err, setErr] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ref.trim()) {
      setErr(true);
      return;
    }
    setErr(false);
    setState('saving');
    try {
      await addPaymentReference(order.id, ref.trim(), file);
      setState('saved');
      onSaved();
    } catch {
      setState('error');
    }
  };

  return (
    <form className="ref-form stack" onSubmit={submit} noValidate>
      <h3>{t.order.addRef}</h3>
      <div className={`field ${err ? 'invalid' : ''}`}>
        <label htmlFor="ref-input">{t.pay.reference}</label>
        <input
          id="ref-input"
          className="input"
          dir="ltr"
          value={ref}
          onChange={(e) => {
            setRef(e.target.value);
            setState('idle');
          }}
          aria-invalid={err}
          aria-describedby="ref-hint"
        />
        {err ? (
          <p className="field-error" id="ref-hint">
            <AlertCircle aria-hidden="true" />
            {t.validation.required}
          </p>
        ) : (
          <p className="hint" id="ref-hint">
            {t.pay.referenceHint}
          </p>
        )}
      </div>
      <ReceiptPicker id="order-receipt" file={file} onChange={setFile} />
      <button type="submit" className="btn btn-primary" disabled={state === 'saving'}>
        {state === 'saving' ? <span className="spinner" aria-hidden="true" /> : null}
        {t.order.saveRef}
      </button>
      <div aria-live="polite">
        {state === 'saved' && (
          <p className="notice-success">
            <CircleCheck aria-hidden="true" />
            {t.order.refSaved}
          </p>
        )}
        {state === 'error' && (
          <p className="error-summary">
            <AlertCircle aria-hidden="true" />
            {t.checkout.submitError}
          </p>
        )}
      </div>
    </form>
  );
}
