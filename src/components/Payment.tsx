import { useEffect, useRef, useState } from 'react';
import { AlertCircle, ExternalLink, ImagePlus, X } from 'lucide-react';
import { store, type PaymentMethodId } from '../config/store';
import { usePrefs } from '../state/prefs';
import { validateReceipt } from '../lib/validation';
import { CopyRow, Pending } from './ui';

/** Official account details for a manual method — or a clearly marked placeholder. */
export function PaymentDetails({ method }: { method: PaymentMethodId }) {
  const { t } = usePrefs();
  const rows: { label: string; value: string | null }[] = [];
  let link: string | null = null;
  if (method === 'vodafoneCash') {
    const c = store.payments.vodafoneCash;
    rows.push({ label: t.pay.walletNumber, value: c.walletNumber }, { label: t.pay.accountName, value: c.accountName });
  } else if (method === 'instapay') {
    const c = store.payments.instapay;
    rows.push({ label: t.pay.ipa, value: c.address }, { label: t.pay.accountName, value: c.accountName });
    link = c.link;
  } else if (method === 'bankTransfer') {
    const c = store.payments.bankTransfer;
    rows.push(
      { label: t.pay.bankName, value: c.bankName },
      { label: t.pay.accountName, value: c.accountName },
      { label: t.pay.accountNumber, value: c.accountNumber },
      { label: t.pay.iban, value: c.iban },
    );
  }
  const filled = rows.filter((r) => r.value);
  if (method === 'cod') return null;
  if (!filled.length) return <Pending title={t.common.notConfigured}>{t.pay.detailsPending}</Pending>;
  return (
    <div className="pay-details">
      {filled.map((r) => (
        <CopyRow key={r.label} label={r.label} value={r.value!} />
      ))}
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
          <ExternalLink />
          {t.pay.payLink}
        </a>
      )}
    </div>
  );
}

/** Numbered explanation of what happens after ordering with this method. */
export function PaymentSteps({ method }: { method: PaymentMethodId }) {
  const { t } = usePrefs();
  const steps = method === 'cod' ? t.pay.codSteps : t.pay.steps;
  return (
    <div className="pay-steps">
      <p className="pay-steps-title">{method === 'cod' ? t.order.nextTitle : t.pay.howItWorks}</p>
      <ol>
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </div>
  );
}

/** Optional payment screenshot picker with preview + validation. */
export function ReceiptPicker({ file, onChange, id }: { file: File | null; onChange: (f: File | null) => void; id: string }) {
  const { t } = usePrefs();
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="field">
      <span className="label" id={`${id}-label`}>
        {t.pay.receipt} <span className="opt">({t.common.optional})</span>
      </span>
      {file && preview ? (
        <div className="receipt-preview">
          <img src={preview} alt={t.pay.receipt} />
          <div>
            <strong>{file.name}</strong>
            <span className="muted">{Math.round(file.size / 1024)} KB</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label={t.pay.receiptRemove}
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
          >
            <X />
          </button>
        </div>
      ) : (
        <label className="receipt-drop" htmlFor={id}>
          <ImagePlus aria-hidden="true" />
          <span>
            <strong>{t.pay.receiptChoose}</strong>
            <small>{t.pay.receiptHint}</small>
          </span>
        </label>
      )}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        aria-labelledby={`${id}-label`}
        onChange={(e) => {
          const f = e.target.files?.[0] ?? null;
          if (!f) return;
          const err = validateReceipt(f);
          if (err) {
            setError(t.validation[err]);
            e.target.value = '';
            return;
          }
          setError(null);
          onChange(f);
        }}
      />
      {error && (
        <p className="field-error" role="alert">
          <AlertCircle aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
