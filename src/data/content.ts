import type { L } from './products';

export interface FaqGroup {
  id: 'ordering' | 'payment' | 'delivery' | 'products';
  items: { q: L; a: L }[];
}

export const faqGroups: FaqGroup[] = [
  {
    id: 'ordering',
    items: [
      {
        q: { en: 'How do I order?', ar: 'أطلب إزاي؟' },
        a: {
          en: 'Add a product to your cart, tap “Checkout”, write your details and address, choose how to pay — done. No account needed.',
          ar: 'ضيف المنتج للسلة، ودوس «كمّل الطلب»، واكتب بياناتك وعنوانك، واختار هتدفع إزاي… وخلاص. مش محتاج تعمل حساب.',
        },
      },
      {
        q: { en: 'Can I order on WhatsApp?', ar: 'ينفع أطلب على واتساب؟' },
        a: {
          en: 'Yes. Message us and we’ll help you order — or send us your order details with one tap after checking out.',
          ar: 'أكيد. ابعتلنا وهنساعدك تطلب… أو ابعت تفاصيل طلبك بضغطة واحدة بعد ما تأكده.',
        },
      },
      {
        q: { en: 'Can I change or cancel my order?', ar: 'ينفع أعدّل أو ألغي الطلب؟' },
        a: {
          en: 'Message us with your order number as soon as you can. We can usually change or cancel it before it ships.',
          ar: 'كلّمنا بسرعة ومعاك رقم الطلب. غالبًا نقدر نعدّله أو نلغيه قبل ما يتشحن.',
        },
      },
    ],
  },
  {
    id: 'payment',
    items: [
      {
        q: { en: 'How can I pay?', ar: 'أدفع إزاي؟' },
        a: {
          en: 'Cash on delivery, Vodafone Cash, InstaPay or bank transfer — whatever’s easiest for you.',
          ar: 'كاش عند الاستلام، أو فودافون كاش، أو إنستاباي، أو تحويل بنكي… اللي يريحك.',
        },
      },
      {
        q: { en: 'How do Vodafone Cash and InstaPay work?', ar: 'فودافون كاش وإنستاباي بيمشوا إزاي؟' },
        a: {
          en: 'After you order, you’ll see our official wallet number or InstaPay address. Send the exact total, add the reference number, and we’ll confirm with you before shipping.',
          ar: 'بعد ما تطلب، هتلاقي رقم المحفظة أو عنوان إنستاباي الرسمي بتاعنا. حوّل الإجمالي بالظبط، واكتب الرقم المرجعي، وهنأكد معاك قبل الشحن.',
        },
      },
      {
        q: { en: 'Do you take my card details?', ar: 'هتاخدوا بيانات الفيزا بتاعتي؟' },
        a: {
          en: 'Never. You either pay the courier in cash, or send the payment yourself from your wallet or bank app.',
          ar: 'أبدًا. يا إما تدفع كاش للمندوب، يا إما تحوّل بنفسك من محفظتك أو تطبيق البنك.',
        },
      },
    ],
  },
  {
    id: 'delivery',
    items: [
      {
        q: { en: 'Where do you deliver, and how long does it take?', ar: 'بتوصّلوا فين، والتوصيل بياخد قد إيه؟' },
        a: {
          en: 'Delivery areas and times will be confirmed by the store. When we call to confirm your order, we’ll tell you when to expect it.',
          ar: 'مناطق ومواعيد التوصيل هيحددها المتجر. ولما نكلمك نأكد الطلب، هنقولك هيوصلك إمتى.',
        },
      },
      {
        q: { en: 'How much is delivery?', ar: 'التوصيل بكام؟' },
        a: {
          en: 'You’ll see the delivery fee at checkout, before you place your order.',
          ar: 'هتشوف مصاريف التوصيل في صفحة الطلب، قبل ما تأكد.',
        },
      },
      {
        q: { en: 'Something arrived damaged. What now?', ar: 'الطلب وصل فيه مشكلة… أعمل إيه؟' },
        a: {
          en: 'Message us right away with your order number and a photo, and we’ll sort it out. See Shipping & returns for details.',
          ar: 'ابعتلنا على طول رقم الطلب وصورة، وهنحلها. والتفاصيل في صفحة الشحن والاسترجاع.',
        },
      },
    ],
  },
  {
    id: 'products',
    items: [
      {
        q: { en: 'Are your products medicines?', ar: 'منتجاتكم أدوية؟' },
        a: {
          en: 'No — they’re dietary supplements. They aren’t meant to diagnose, treat or prevent any disease, and they don’t replace a balanced diet or your doctor.',
          ar: 'لأ، دي مكملات غذائية. مش معمولة عشان تشخّص أو تعالج أو تمنع أي مرض، ومش بديل عن الأكل المتوازن أو دكتورك.',
        },
      },
      {
        q: { en: 'Can I take more than one?', ar: 'ينفع آخد أكتر من منتج؟' },
        a: {
          en: 'Ask your doctor or pharmacist, and check the labels so you don’t take too much of the same nutrient.',
          ar: 'اسأل دكتورك أو الصيدلي، وبص على الملصقات عشان ماتاخدش من نفس العنصر أكتر من اللازم.',
        },
      },
      {
        q: { en: 'I’m pregnant, breastfeeding or on medication.', ar: 'أنا حامل أو بارضّع أو باخد أدوية.' },
        a: {
          en: 'Please talk to your doctor or pharmacist before taking any supplement.',
          ar: 'من فضلك اسألي دكتورك أو الصيدلي قبل ما تاخدي أي مكمل.',
        },
      },
    ],
  },
];

export interface PolicySection {
  h: L;
  p: L;
}

export const policies: Record<'shipping-returns' | 'privacy' | 'terms', { title: L; sections: PolicySection[] }> = {
  'shipping-returns': {
    title: { en: 'Shipping & returns', ar: 'الشحن والاسترجاع' },
    sections: [
      {
        h: { en: 'Confirming your order', ar: 'تأكيد الطلب' },
        p: {
          en: 'We confirm every order with you by phone or WhatsApp before it ships. For wallet, InstaPay or bank payments, we confirm once the payment is checked.',
          ar: 'بنأكد كل طلب معاك بالتليفون أو واتساب قبل الشحن. ولو دفعت بالمحفظة أو إنستاباي أو تحويل بنكي، بنأكد بعد ما نراجع الدفع.',
        },
      },
      {
        h: { en: 'Delivery areas, times and fees', ar: 'مناطق ومواعيد ومصاريف التوصيل' },
        p: {
          en: '[To be completed by the business: governorates covered, typical delivery times, courier and fees.]',
          ar: '[تستكملها الشركة: المحافظات اللي بنوصلها، ومواعيد التوصيل، وشركة الشحن، والمصاريف.]',
        },
      },
      {
        h: { en: 'Damaged or wrong items', ar: 'لو المنتج وصل بايظ أو غلط' },
        p: {
          en: 'Please check your order when it arrives. If anything’s wrong, message us within [X] days with your order number and a photo, and we’ll make it right.',
          ar: 'افحص طلبك وهو بيوصلك. ولو فيه أي مشكلة، ابعتلنا خلال [X] أيام رقم الطلب وصورة، وهنحلها.',
        },
      },
      {
        h: { en: 'Returns', ar: 'الاسترجاع' },
        p: {
          en: '[To be completed by the business: return window, condition (e.g. sealed packs), how refunds are made — in line with Egypt’s Consumer Protection Law.]',
          ar: '[تستكملها الشركة: مدة الاسترجاع، وحالة المنتج (زي العلب المقفولة)، وطريقة رجوع الفلوس — بما يتوافق مع قانون حماية المستهلك المصري.]',
        },
      },
    ],
  },
  privacy: {
    title: { en: 'Privacy', ar: 'الخصوصية' },
    sections: [
      {
        h: { en: 'What we collect', ar: 'بناخد منك إيه' },
        p: {
          en: 'When you order: your name, mobile number, optional email, delivery address, how you chose to pay, and any payment reference or screenshot you send.',
          ar: 'لما تطلب: اسمك، ورقم موبايلك، والإيميل (لو حبيت)، وعنوانك، وطريقة الدفع، وأي رقم مرجعي أو صورة تحويل تبعتها.',
        },
      },
      {
        h: { en: 'How we use it', ar: 'بنستخدمها في إيه' },
        p: {
          en: 'Only to confirm, deliver and support your order, and to check manual payments. We never sell your data.',
          ar: 'بس عشان نأكد طلبك ونوصّله ونساعدك فيه، ونراجع التحويلات. وعمرنا ما هنبيع بياناتك.',
        },
      },
      {
        h: { en: 'Saved in your browser', ar: 'حاجات بتتحفظ على جهازك' },
        p: {
          en: 'Your cart, language and light/dark choice are saved in your browser so they’re remembered next time.',
          ar: 'السلة واللغة واختيارك للوضع الفاتح أو الغامق بيتحفظوا في المتصفح عشان نفتكرهم المرة الجاية.',
        },
      },
      {
        h: { en: 'Your rights and contact', ar: 'حقوقك والتواصل' },
        p: {
          en: '[To be completed by the business with legal counsel, in line with Egypt’s Personal Data Protection Law (Law No. 151 of 2020).]',
          ar: '[تستكملها الشركة مع مستشار قانوني، بما يتوافق مع قانون حماية البيانات الشخصية المصري (القانون ١٥١ لسنة ٢٠٢٠).]',
        },
      },
    ],
  },
  terms: {
    title: { en: 'Terms', ar: 'الشروط' },
    sections: [
      {
        h: { en: 'Our products', ar: 'منتجاتنا' },
        p: {
          en: 'Our products are dietary supplements. What you read here is general information, not medical advice. Always read the label and follow the directions.',
          ar: 'منتجاتنا مكملات غذائية. والكلام اللي هنا معلومات عامة، مش نصيحة طبية. اقرا الملصق دايمًا واتبع التعليمات.',
        },
      },
      {
        h: { en: 'Prices and orders', ar: 'الأسعار والطلبات' },
        p: {
          en: 'Prices are in Egyptian pounds. Your order is accepted once we confirm it with you. If we can’t fulfil it, we’ll let you know and refund anything you’ve paid.',
          ar: 'الأسعار بالجنيه المصري. والطلب بيتقبل بعد ما نأكده معاك. ولو ماقدرناش ننفذه، هنقولك ونرجعلك أي فلوس دفعتها.',
        },
      },
      {
        h: { en: 'Payments', ar: 'الدفع' },
        p: {
          en: 'For wallet, InstaPay and bank payments, your order ships once we’ve checked the payment. Only send money to the official details shown on this website.',
          ar: 'لو دفعت بالمحفظة أو إنستاباي أو تحويل بنكي، الطلب بيتشحن بعد ما نراجع الدفع. وماتحوّلش غير على البيانات الرسمية اللي على الموقع ده.',
        },
      },
      {
        h: { en: 'Company details', ar: 'بيانات الشركة' },
        p: {
          en: '[To be completed by the business: legal name, commercial registration, tax number, address and governing law.]',
          ar: '[تستكملها الشركة: الاسم القانوني، والسجل التجاري، والرقم الضريبي، والعنوان، والقانون الحاكم.]',
        },
      },
    ],
  },
};
