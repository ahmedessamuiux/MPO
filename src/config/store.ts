/**
 * Store configuration — the ONE place to plug in real business details.
 *
 * Anything set to `null` is treated as "not provided yet": the UI shows a clearly
 * marked placeholder instead of inventing a value. Fill these in before launch.
 */

export const store = {
  brandName: 'MBO Pharma',
  siteUrl: 'https://example.com', // TODO: production domain (used for canonical/OG URLs)

  /**
   * Demo mode shows the preview banner and keeps orders in the visitor's browser.
   * It switches off automatically when VITE_ORDER_API_URL is configured.
   */
  demoMode: !import.meta.env.VITE_ORDER_API_URL,

  currency: 'EGP',

  /** Placeholder prices until official pricing is provided (EGP, whole pounds). */
  pricesArePlaceholders: true,

  /** Flat delivery fee in EGP. `null` = "confirmed by our team after ordering". */
  shippingFee: 60 as number | null,
  shippingFeeIsPlaceholder: true,

  /**
   * ⚠️ TEMPORARY DEMO CONTACT DETAILS — replace before launch.
   * The numbers use an all-zero subscriber pattern on purpose (least likely to reach a
   * real person) and are labelled "Demo" across the site while `isDemo` is true.
   * The email domain must be registered/confirmed by the business before use.
   */
  contact: {
    isDemo: true,
    /** International format without "+" or spaces. */
    whatsapp: '201000000000' as string | null,
    whatsappDisplay: '+20 100 000 0000',
    /** E.164 for tel: links + human-readable display. */
    phone: '+201200000000' as string | null,
    phoneDisplay: '+20 120 000 0000',
    email: 'info@mbopharma.com' as string | null,
    hours: null as { en: string; ar: string } | null,
    address: null as { en: string; ar: string } | null,
  },

  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    tiktok: null as string | null,
  },

  payments: {
    cod: { enabled: true },
    vodafoneCash: {
      enabled: true,
      walletNumber: null as string | null,
      accountName: null as string | null,
    },
    instapay: {
      enabled: true,
      /** InstaPay address (IPA), e.g. "mbopharma@instapay". */
      address: null as string | null,
      /** Optional InstaPay payment link. */
      link: null as string | null,
      accountName: null as string | null,
    },
    bankTransfer: {
      enabled: true,
      bankName: null as string | null,
      accountName: null as string | null,
      accountNumber: null as string | null,
      iban: null as string | null,
    },
  },
} as const;

export type PaymentMethodId = 'cod' | 'vodafoneCash' | 'instapay' | 'bankTransfer';

export const paymentOrder: PaymentMethodId[] = ['cod', 'vodafoneCash', 'instapay', 'bankTransfer'];

export const enabledPaymentMethods = paymentOrder.filter((m) => store.payments[m].enabled);

export const isManualPayment = (m: PaymentMethodId) => m !== 'cod';

/** Egypt's 27 governorates, for the delivery form. */
export const governorates: { id: string; en: string; ar: string }[] = [
  { id: 'cairo', en: 'Cairo', ar: 'القاهرة' },
  { id: 'giza', en: 'Giza', ar: 'الجيزة' },
  { id: 'alexandria', en: 'Alexandria', ar: 'الإسكندرية' },
  { id: 'qalyubia', en: 'Qalyubia', ar: 'القليوبية' },
  { id: 'sharqia', en: 'Sharqia', ar: 'الشرقية' },
  { id: 'dakahlia', en: 'Dakahlia', ar: 'الدقهلية' },
  { id: 'gharbia', en: 'Gharbia', ar: 'الغربية' },
  { id: 'monufia', en: 'Monufia', ar: 'المنوفية' },
  { id: 'beheira', en: 'Beheira', ar: 'البحيرة' },
  { id: 'kafr-el-sheikh', en: 'Kafr El Sheikh', ar: 'كفر الشيخ' },
  { id: 'damietta', en: 'Damietta', ar: 'دمياط' },
  { id: 'port-said', en: 'Port Said', ar: 'بورسعيد' },
  { id: 'ismailia', en: 'Ismailia', ar: 'الإسماعيلية' },
  { id: 'suez', en: 'Suez', ar: 'السويس' },
  { id: 'faiyum', en: 'Faiyum', ar: 'الفيوم' },
  { id: 'beni-suef', en: 'Beni Suef', ar: 'بني سويف' },
  { id: 'minya', en: 'Minya', ar: 'المنيا' },
  { id: 'asyut', en: 'Asyut', ar: 'أسيوط' },
  { id: 'sohag', en: 'Sohag', ar: 'سوهاج' },
  { id: 'qena', en: 'Qena', ar: 'قنا' },
  { id: 'luxor', en: 'Luxor', ar: 'الأقصر' },
  { id: 'aswan', en: 'Aswan', ar: 'أسوان' },
  { id: 'red-sea', en: 'Red Sea', ar: 'البحر الأحمر' },
  { id: 'new-valley', en: 'New Valley', ar: 'الوادي الجديد' },
  { id: 'matrouh', en: 'Matrouh', ar: 'مطروح' },
  { id: 'north-sinai', en: 'North Sinai', ar: 'شمال سيناء' },
  { id: 'south-sinai', en: 'South Sinai', ar: 'جنوب سيناء' },
];
