/**
 * Product catalogue.
 *
 * Voice: warm, short, plain. Arabic is simple Egyptian colloquial.
 *
 * Claims rules (see README → "Content & claims"):
 *  - Pack facts (name, format, count, tagline) are transcribed from the packaging.
 *  - Ginginorm ingredient functions follow the client-supplied wording.
 *  - Osteorelax nutrient functions follow widely accepted nutrient-function wording
 *    (as authorised by regulators such as EFSA).
 *  - Anything not verified (amounts per serving, directions, the full MBO Immuno
 *    ingredient list, its format and pack size) is `null` and shown as "pending".
 */

export type L = { en: string; ar: string };
export type Tone = 'gin' | 'ost' | 'imm';
export type IngredientIcon = 'ginger' | 'b6' | 'calcium' | 'magnesium' | 'zinc' | 'd3' | 'multi';

export interface Ingredient {
  id: string;
  icon: IngredientIcon;
  name: L;
  kind: L;
  /** One plain sentence: what is it? */
  plain: L;
  /** What it does in the body (responsible wording). */
  functions: L[];
  /** Everyday food sources — context, not a claim. */
  foodSources: L | null;
  /** Amount per serving — null until officially provided. */
  amount: L | null;
}

export interface FAQ {
  q: L;
  a: L;
}

export interface Product {
  slug: string;
  tone: Tone;
  name: L;
  /** A short, relatable line: when / why someone would reach for it. */
  moment: L;
  /** Tagline printed on the pack. */
  packTagline: L;
  focus: L;
  short: L;
  /** One or two short sentences for the product page. */
  intro: L;
  format: L | null;
  packSize: L | null;
  price: number;
  ingredients: Ingredient[];
  /** false = the full ingredient list still needs to be provided. */
  ingredientsComplete: boolean;
  /** Official directions — null until provided. */
  usage: L | null;
  images: { pack: string; packSm: string; front: string; width: number; height: number };
  faqs: FAQ[];
}

const ginger: Ingredient = {
  id: 'ginger',
  icon: 'ginger',
  name: { en: 'Ginger extract', ar: 'مستخلص الزنجبيل' },
  kind: { en: 'From the ginger root', ar: 'من جذر الزنجبيل' },
  plain: {
    en: 'The same ginger you know from the kitchen — concentrated into a measured amount.',
    ar: 'نفس الزنجبيل اللي تعرفه من المطبخ… بس متركّز في كمية محسوبة.',
  },
  functions: [
    { en: 'Supports digestive health', ar: 'بيدعم صحة الجهاز الهضمي' },
    { en: 'May help relieve nausea', ar: 'ممكن يساعد يخفف الغثيان' },
    { en: 'Supports digestive comfort', ar: 'بيدعم راحة الهضم' },
  ],
  foodSources: {
    en: 'Fresh ginger, ginger tea, and as a spice in cooking.',
    ar: 'الزنجبيل الفريش، وشاي الزنجبيل، وكتوابل في الأكل.',
  },
  amount: null,
};

const b6: Ingredient = {
  id: 'b6',
  icon: 'b6',
  name: { en: 'Vitamin B6', ar: 'فيتامين ب٦' },
  kind: { en: 'A B vitamin', ar: 'من فيتامينات «ب»' },
  plain: {
    en: 'Your body uses it to turn food into energy — and it can’t make it on its own.',
    ar: 'جسمك بيستخدمه عشان يحوّل الأكل لطاقة… وجسمك مش بيعرف يصنعه لوحده.',
  },
  functions: [
    { en: 'Contributes to normal protein and carbohydrate metabolism', ar: 'بيساهم في التمثيل الطبيعي للبروتين والنشويات' },
    { en: 'Supports normal energy metabolism', ar: 'بيدعم إنتاج الطاقة الطبيعي في الجسم' },
    { en: 'Contributes to normal nervous system function', ar: 'بيساهم في الوظيفة الطبيعية للجهاز العصبي' },
  ],
  foodSources: {
    en: 'Chickpeas, fish, chicken, potatoes and bananas.',
    ar: 'الحمص، والسمك، والفراخ، والبطاطس، والموز.',
  },
  amount: null,
};

const calcium: Ingredient = {
  id: 'calcium',
  icon: 'calcium',
  name: { en: 'Calcium carbonate', ar: 'كربونات الكالسيوم' },
  kind: { en: 'A source of calcium', ar: 'مصدر للكالسيوم' },
  plain: {
    en: 'Almost all the calcium in your body lives in your bones and teeth.',
    ar: 'تقريبًا كل الكالسيوم اللي في جسمك موجود في العضم والسنان.',
  },
  functions: [
    { en: 'Needed for the maintenance of normal bones', ar: 'مهم عشان العضم يفضل سليم' },
    { en: 'Contributes to normal muscle function', ar: 'بيساهم في الوظيفة الطبيعية للعضلات' },
  ],
  foodSources: {
    en: 'Milk, yoghurt, cheese, tahini and leafy greens.',
    ar: 'اللبن، والزبادي، والجبنة، والطحينة، والخضار الورقي.',
  },
  amount: null,
};

const magnesium: Ingredient = {
  id: 'magnesium',
  icon: 'magnesium',
  name: { en: 'Magnesium', ar: 'المغنيسيوم' },
  kind: { en: 'A mineral', ar: 'معدن' },
  plain: {
    en: 'Works alongside calcium in your bones, and helps with lots of everyday body jobs.',
    ar: 'بيشتغل جنب الكالسيوم في العضم، وليه دور في حاجات كتير بيعملها جسمك كل يوم.',
  },
  functions: [
    { en: 'Contributes to the maintenance of normal bones', ar: 'بيساهم إن العضم يفضل سليم' },
    { en: 'Contributes to normal muscle function', ar: 'بيساهم في الوظيفة الطبيعية للعضلات' },
    { en: 'Contributes to the reduction of tiredness and fatigue', ar: 'بيساهم في تقليل التعب والإرهاق' },
  ],
  foodSources: {
    en: 'Nuts, seeds, whole grains, beans and lentils.',
    ar: 'المكسرات، والبذور، والحبوب الكاملة، والفول، والعدس.',
  },
  amount: null,
};

const zinc: Ingredient = {
  id: 'zinc',
  icon: 'zinc',
  name: { en: 'Zinc', ar: 'الزنك' },
  kind: { en: 'A trace mineral', ar: 'معدن بنحتاجه بكميات صغيرة' },
  plain: {
    en: 'You only need a little — but it plays a part in many normal functions.',
    ar: 'جسمك محتاج منه شوية صغيرين… بس ليه دور في حاجات كتير.',
  },
  functions: [
    { en: 'Contributes to the maintenance of normal bones', ar: 'بيساهم إن العضم يفضل سليم' },
    { en: 'Contributes to the normal function of the immune system', ar: 'بيساهم في الوظيفة الطبيعية للمناعة' },
  ],
  foodSources: {
    en: 'Meat, seafood, beans, seeds and whole grains.',
    ar: 'اللحمة، والسي فود، والبقوليات، والبذور، والحبوب الكاملة.',
  },
  amount: null,
};

const d3: Ingredient = {
  id: 'd3',
  icon: 'd3',
  name: { en: 'Vitamin D3', ar: 'فيتامين د٣' },
  kind: { en: 'The “sunshine vitamin”', ar: '«فيتامين الشمس»' },
  plain: {
    en: 'Your skin makes it in the sun. It helps your body absorb and use calcium.',
    ar: 'جلدك بيصنعه لما يتعرض للشمس، وبيساعد جسمك يمتص الكالسيوم ويستفيد منه.',
  },
  functions: [
    { en: 'Contributes to normal absorption and use of calcium', ar: 'بيساهم في امتصاص الكالسيوم والاستفادة منه بشكل طبيعي' },
    { en: 'Contributes to the maintenance of normal bones', ar: 'بيساهم إن العضم يفضل سليم' },
    { en: 'Contributes to the normal function of the immune system', ar: 'بيساهم في الوظيفة الطبيعية للمناعة' },
  ],
  foodSources: {
    en: 'Sunlight, oily fish, egg yolks and fortified foods.',
    ar: 'الشمس، والسمك الدهني، وصفار البيض، والأكل المدعّم.',
  },
  amount: null,
};

const multi: Ingredient = {
  id: 'multi',
  icon: 'multi',
  name: { en: '25 vitamins & minerals', ar: '٢٥ نوع فيتامينات ومعادن' },
  kind: { en: 'Multivitamin & multimineral', ar: 'فيتامينات ومعادن متعددة' },
  plain: {
    en: 'Your body needs many vitamins and minerals in small amounts. This brings 25 of them together.',
    ar: 'جسمك محتاج فيتامينات ومعادن كتير بكميات صغيرة… والمنتج ده بيجمع ٢٥ نوع منهم مع بعض.',
  },
  functions: [],
  foodSources: {
    en: 'A varied plate — vegetables, fruit, grains, dairy, legumes, fish and meat — is always the base.',
    ar: 'الأساس دايمًا طبق متنوع: خضار، وفاكهة، وحبوب، وألبان، وبقوليات، وسمك، ولحمة.',
  },
  amount: null,
};

const commonFaqs = {
  medicine: {
    q: { en: 'Is this a medicine?', ar: 'ده دوا؟' },
    a: {
      en: 'No — it’s a dietary supplement. It isn’t meant to diagnose, treat or prevent any disease, and it doesn’t replace a balanced diet or your doctor’s advice.',
      ar: 'لأ، ده مكمل غذائي. مش معمول عشان يشخّص أو يعالج أو يمنع أي مرض، ومش بديل عن الأكل المتوازن أو كلام دكتورك.',
    },
  },
  directions: {
    q: { en: 'How do I take it?', ar: 'آخده إزاي؟' },
    a: {
      en: 'Follow the directions on the pack and leaflet, and don’t take more than the daily amount. Not sure? Ask your pharmacist.',
      ar: 'اتبع التعليمات اللي على العلبة والنشرة، وماتزودش عن الكمية اليومية. لو مش متأكد، اسأل الصيدلي.',
    },
  },
  combine: {
    q: { en: 'Can I take it with other medicines or supplements?', ar: 'ينفع آخده مع أدوية أو مكملات تانية؟' },
    a: {
      en: 'Please check with your doctor or pharmacist first — especially if you take medication, are pregnant or breastfeeding.',
      ar: 'اسأل دكتورك أو الصيدلي الأول، خصوصًا لو بتاخد أدوية، أو حامل، أو بترضعي.',
    },
  },
};

export const products: Product[] = [
  {
    slug: 'ginginorm',
    tone: 'gin',
    name: { en: 'Ginginorm', ar: 'جينجينورم' },
    moment: { en: 'For a more comfortable tummy', ar: 'لما معدتك تحتاج شوية راحة' },
    packTagline: { en: 'Supports General Health', ar: 'يدعم الصحة العامة' },
    focus: { en: 'Digestive comfort', ar: 'راحة الهضم' },
    short: {
      en: 'Ginger extract with vitamin B6, for everyday digestive comfort.',
      ar: 'زنجبيل مع فيتامين ب٦… لراحة هضمك كل يوم.',
    },
    intro: {
      en: 'Ginger looks after your digestion, and vitamin B6 helps your body turn food into energy. Two simple ingredients, two clear jobs.',
      ar: 'الزنجبيل بيهتم بهضمك، وفيتامين ب٦ بيساعد جسمك يحوّل الأكل لطاقة. مكونين بسيطين، وكل واحد عارف دوره.',
    },
    format: { en: 'Hard gelatin capsules', ar: 'كبسولات جيلاتين' },
    packSize: { en: '20 capsules · 2 strips', ar: '٢٠ كبسولة · شريطين' },
    price: 185,
    ingredients: [ginger, b6],
    ingredientsComplete: true,
    usage: null,
    images: {
      pack: '/images/products/ginginorm.webp',
      packSm: '/images/products/ginginorm-sm.webp',
      front: '/images/products/ginginorm-front.webp',
      width: 692,
      height: 483,
    },
    faqs: [
      commonFaqs.medicine,
      {
        q: { en: 'Why ginger and B6 together?', ar: 'ليه زنجبيل وب٦ مع بعض؟' },
        a: {
          en: 'They look after two different things: ginger focuses on digestive comfort, while B6 supports normal energy metabolism and nervous system function.',
          ar: 'عشان كل واحد بيهتم بحاجة: الزنجبيل لراحة الهضم، وب٦ بيدعم إنتاج الطاقة الطبيعي ووظيفة الجهاز العصبي.',
        },
      },
      commonFaqs.directions,
      commonFaqs.combine,
    ],
  },
  {
    slug: 'osteorelax',
    tone: 'ost',
    name: { en: 'Osteorelax', ar: 'أوستيوريلاكس' },
    moment: { en: 'Because your bones carry you every day', ar: 'عشان عضمك هو اللي شايلك كل يوم' },
    packTagline: { en: 'Maintenance of Normal Bones', ar: 'للمحافظة على صحة العظام' },
    focus: { en: 'Bone health', ar: 'صحة العضم' },
    short: {
      en: 'Calcium with magnesium, zinc and vitamin D3 — to look after normal bones.',
      ar: 'كالسيوم مع مغنيسيوم وزنك وفيتامين د٣… عشان عضمك يفضل سليم.',
    },
    intro: {
      en: 'Calcium is what your bones are made of. Vitamin D3 helps your body use it, and magnesium and zinc each play their part too — a small team that works together.',
      ar: 'الكالسيوم هو أساس العضم، وفيتامين د٣ بيساعد جسمك يستفيد منه، والمغنيسيوم والزنك ليهم دور كمان. فريق صغير بيشتغل مع بعض.',
    },
    format: { en: 'Film-coated tablets', ar: 'أقراص مغلّفة' },
    packSize: { en: '30 tablets · 3 strips', ar: '٣٠ قرص · ٣ شرايط' },
    price: 220,
    ingredients: [calcium, d3, magnesium, zinc],
    ingredientsComplete: true,
    usage: null,
    images: {
      pack: '/images/products/osteorelax.webp',
      packSm: '/images/products/osteorelax-sm.webp',
      front: '/images/products/osteorelax-front.webp',
      width: 673,
      height: 467,
    },
    faqs: [
      commonFaqs.medicine,
      {
        q: { en: 'Why is vitamin D3 there with calcium?', ar: 'ليه فيتامين د٣ موجود مع الكالسيوم؟' },
        a: {
          en: 'Vitamin D helps your body absorb and use calcium normally — so they make a good pair.',
          ar: 'عشان فيتامين د بيساعد جسمك يمتص الكالسيوم ويستفيد منه بشكل طبيعي… فهما ثنائي مكمّلين لبعض.',
        },
      },
      commonFaqs.directions,
      commonFaqs.combine,
    ],
  },
  {
    slug: 'mbo-immuno',
    tone: 'imm',
    name: { en: 'MBO Immuno', ar: 'إم بي او إيمونو' },
    moment: { en: 'For days that ask a lot of you', ar: 'لأيامك اللي محتاجة منك كتير' },
    packTagline: { en: '25 types of vitamins and minerals', ar: '٢٥ نوع من الفيتامينات والمعادن' },
    focus: { en: 'Daily vitamins & minerals', ar: 'فيتامينات ومعادن يومية' },
    short: {
      en: '25 vitamins and minerals, together in one product.',
      ar: '٢٥ نوع فيتامينات ومعادن… مع بعض في منتج واحد.',
    },
    intro: {
      en: 'Your body relies on lots of vitamins and minerals, each in small amounts. MBO Immuno brings 25 of them together — an easy extra alongside a varied diet.',
      ar: 'جسمك محتاج فيتامينات ومعادن كتير، كل واحد بكمية صغيرة. إم بي او إيمونو بيجمع ٢٥ نوع منهم مع بعض… إضافة سهلة جنب أكلك المتنوع.',
    },
    format: null,
    packSize: null,
    price: 260,
    ingredients: [multi],
    ingredientsComplete: false,
    usage: null,
    images: {
      pack: '/images/products/mbo-immuno.webp',
      packSm: '/images/products/mbo-immuno-sm.webp',
      front: '/images/products/mbo-immuno-front.webp',
      width: 679,
      height: 496,
    },
    faqs: [
      commonFaqs.medicine,
      {
        q: { en: 'What’s the difference between vitamins and minerals?', ar: 'إيه الفرق بين الفيتامينات والمعادن؟' },
        a: {
          en: 'Vitamins are made by plants and animals. Minerals come from soil and water. Your body needs both, in small amounts.',
          ar: 'الفيتامينات بتصنعها النباتات والحيوانات، والمعادن جاية من الأرض والمية. وجسمك محتاج الاتنين بكميات صغيرة.',
        },
      },
      commonFaqs.directions,
      commonFaqs.combine,
    ],
  },
];

export const getProduct = (slug: string | undefined) => products.find((p) => p.slug === slug);
