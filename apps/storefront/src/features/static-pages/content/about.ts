import type { SupportedLanguage } from '@workspace/i18n/types'
import type { AboutContentLocale } from '../types'

export const ABOUT_CONTENT: Record<SupportedLanguage, AboutContentLocale> = {
  en: {
    seo: {
      title: 'About Muftahy | Genuine Digital Keys & Licenses in Egypt',
      description:
        'Muftahy is a digital marketplace in Egypt for genuine software licenses, activation keys, and subscriptions with Vodafone Cash and InstaPay.',
    },
    eyebrow: 'About Muftahy',
    title: 'Genuine digital keys, priced in EGP',
    subtitle:
      'Software licenses, activation keys, and digital subscriptions in Egypt with Vodafone Cash and InstaPay.',
    factsHeading: 'At a glance',
    facts: [
      { id: 'currency', label: 'Currency', value: 'Egyptian Pound (EGP)' },
      { id: 'payments', label: 'Local payments', value: 'Vodafone Cash & InstaPay' },
      { id: 'delivery', label: 'Delivery', value: 'In your account and by email' },
      {
        id: 'protection',
        label: 'Key guarantee',
        value: 'Replacement or refund if defective',
      },
    ],
    storyTitle: 'Why Muftahy',
    storyParagraphs: [
      'Buying genuine software licenses in Egypt often requires international cards, unclear pricing, or risky third-party sellers.',
      'Muftahy gives buyers in Egypt clear edition and compatibility details upfront, local EGP payments through Vodafone Cash or InstaPay, and direct delivery to your account.',
    ],
    pillarsTitle: 'How we operate',
    pillarsSubtitle: 'Clear product details, local EGP payments, and direct support.',
    pillars: [
      {
        id: 'genuine',
        title: 'Genuine licenses',
        description:
          'Every product page lists the license type, supported platforms, and region details before checkout.',
      },
      {
        id: 'payments',
        title: 'Local EGP payments',
        description:
          'Pay in Egyptian Pounds via Vodafone Cash or InstaPay with clear totals before you transfer.',
      },
      {
        id: 'delivery',
        title: 'Account delivery',
        description:
          'Once your transfer is verified, keys appear in Account → Keys to view and copy, with an email copy sent to you.',
      },
      {
        id: 'support',
        title: 'Direct support',
        description:
          'Reach our team via WhatsApp, email, or order-linked support tickets for activation help or key replacements.',
      },
    ],
    stepsTitle: 'How an order works',
    stepsSubtitle: 'Three steps from checkout to activation.',
    steps: [
      {
        number: '01',
        title: 'Pick your edition',
        description:
          'Check plans, license type, and compatibility notes directly on the product page before adding to your bag.',
      },
      {
        number: '02',
        title: 'Transfer & upload receipt',
        description:
          'Complete checkout, transfer via Vodafone Cash or InstaPay, and upload your receipt on your order page.',
      },
      {
        number: '03',
        title: 'View, copy & activate',
        description:
          'Once verified, copy your key inside Account → Keys and activate under our replacement guarantee.',
      },
    ],
    stepsDeliveryLinkLabel: 'Digital Delivery Policy',
    stepsRefundLinkLabel: 'Refund & Replacement Policy',
    ctaTitle: 'Find the license you need',
    ctaSubtitle: 'Browse Windows, Office, security software, and digital subscriptions.',
    primaryCtaLabel: 'Browse products',
    secondaryCtaLabel: 'Contact us',
    policiesHeading: 'Related policies',
  },
  ar: {
    seo: {
      title: 'عن مفتاحي | مفاتيح رقمية وتراخيص أصلية في مصر',
      description:
        'مفتاحي متجر رقمي في مصر لتراخيص البرمجيات الأصلية ومفاتيح التفعيل والاشتراكات مع الدفع عبر فودافون كاش وإنستاباي.',
    },
    eyebrow: 'عن مفتاحي',
    title: 'مفاتيح رقمية أصلية بالجنيه المصري',
    subtitle:
      'تراخيص برمجيات ومفاتيح تفعيل واشتراكات رقمية في مصر مع الدفع عبر فودافون كاش وإنستاباي.',
    factsHeading: 'نظرة سريعة',
    facts: [
      { id: 'currency', label: 'العملة', value: 'الجنيه المصري (EGP)' },
      { id: 'payments', label: 'الدفع المحلي', value: 'فودافون كاش وإنستاباي' },
      { id: 'delivery', label: 'التسليم', value: 'داخل حسابك وعبر البريد الإلكتروني' },
      {
        id: 'protection',
        label: 'ضمان المفتاح',
        value: 'استبدال أو استرداد عند وجود خلل',
      },
    ],
    storyTitle: 'لماذا مفتاحي',
    storyParagraphs: [
      'غالباً ما يتطلب شراء تراخيص برمجيات أصلية في مصر بطاقات دفع دولية أو التعامل مع بائعين غير موثوقين وتفاصيل غير واضحة.',
      'توفر منصة مفتاحي للمشترين في مصر تفاصيل الإصدار والتوافق بوضوح قبل الشراء، والدفع المحلي بالجنيه المصري عبر فودافون كاش أو إنستاباي، مع تسليم مباشر في حسابك.',
    ],
    pillarsTitle: 'كيف نعمل',
    pillarsSubtitle: 'تفاصيل واضحة للمنتجات، ودفع محلي بالجنيه، ودعم مباشر.',
    pillars: [
      {
        id: 'genuine',
        title: 'تراخيص أصلية',
        description:
          'توضح صفحة كل منتج نوع الترخيص والمنصات المدعومة والمنطقة الجغرافية قبل الدفع.',
      },
      {
        id: 'payments',
        title: 'دفع محلي بالجنيه المصري',
        description:
          'ادفع بالجنيه المصري عبر فودافون كاش أو إنستاباي بإجمالي واضح قبل إجراء التحويل.',
      },
      {
        id: 'delivery',
        title: 'تسليم داخل الحساب',
        description:
          'بعد تأكيد التحويل، تظهر المفاتيح في الحساب ← المفاتيح لعرضها ونسخها، مع إرسال نسخة إلى بريدك الإلكتروني.',
      },
      {
        id: 'support',
        title: 'دعم مباشر',
        description:
          'تواصل معنا عبر واتساب أو البريد الإلكتروني أو تذاكر الدعم المرتبطة بالطلب للمساعدة في التفعيل أو الاستبدال.',
      },
    ],
    stepsTitle: 'كيف يتم الطلب',
    stepsSubtitle: 'ثلاث خطوات من الطلب حتى التفعيل.',
    steps: [
      {
        number: '01',
        title: 'اختر الإصدار المناسب',
        description:
          'راجع الخطة ونوع الترخيص وملاحظات التوافق في صفحة المنتج قبل الإضافة إلى السلة.',
      },
      {
        number: '02',
        title: 'حوّل المبلغ وارفع الإيصال',
        description:
          'أكمل الطلب ثم حوّل عبر فودافون كاش أو إنستاباي وارفع صورة الإيصال في صفحة طلبك.',
      },
      {
        number: '03',
        title: 'اعرض المفتاح وفعّله',
        description:
          'بعد تأكيد التحويل، انسخ مفتاحك من الحساب ← المفاتيح وفعّله مع ضمان الاستبدال.',
      },
    ],
    stepsDeliveryLinkLabel: 'سياسة التسليم الرقمي',
    stepsRefundLinkLabel: 'سياسة الاسترجاع والاستبدال',
    ctaTitle: 'اعثر على الترخيص المناسب',
    ctaSubtitle: 'تصفح تراخيص ويندوز وأوفيس وبرامج الحماية والاشتراكات الرقمية.',
    primaryCtaLabel: 'تصفح المنتجات',
    secondaryCtaLabel: 'تواصل معنا',
    policiesHeading: 'سياسات ذات صلة',
  },
}
