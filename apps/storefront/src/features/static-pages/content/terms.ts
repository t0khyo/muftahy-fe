import type { PolicyDocument } from '../types'

export const TERMS_DOCUMENT: PolicyDocument = {
  slug: 'terms',
  lastUpdatedIso: '2026-12-03',
  locales: {
    en: {
      seo: {
        title: 'Terms of Service | Muftahy',
        description:
          'Terms of Service for Muftahy covering genuine digital keys, software licenses, Vodafone Cash and InstaPay payment verification, refunds, and Egyptian governing law.',
      },
      eyebrow: 'Legal & Marketplace Terms',
      title: 'Terms of Service',
      subtitle:
        'Please read these terms carefully before creating an account, submitting an order, or activating any digital key purchased through Muftahy.',
      summaryHighlights: [
        'Muftahy sells digital product keys, software licenses, and subscriptions with no physical shipping.',
        'Orders paid via Vodafone Cash or InstaPay are verified by receipt before keys are allocated and unlocked.',
        'Check platform, edition, and region compatibility on the product page before completing checkout.',
        'Once a digital key is revealed or redeemed, it cannot be returned unless verified defective under our Refund Policy.',
      ],
      sections: [
        {
          id: 'acceptance-and-scope',
          heading: '1. Acceptance & Scope',
          paragraphs: [
            'These Terms of Service ("Terms") govern your access to and use of the Muftahy storefront, customer account portal, and digital goods marketplace operated by Muftahy ("Muftahy", "we", "us"). By browsing the site, creating an account, or placing an order, you agree to be bound by these Terms along with our Privacy Policy, Digital Delivery Policy, and Refund & Replacement Policy.',
          ],
        },
        {
          id: 'accounts-and-eligibility',
          heading: '2. Accounts & Eligibility',
          paragraphs: [
            'You must be at least 18 years old (or have legal guardian consent) and provide accurate, complete registration details. You are responsible for maintaining the confidentiality of your login credentials and Google Sign-In access, and for all activity conducted under your account.',
            'We reserve the right to suspend or terminate accounts involved in fraudulent transfers, falsified payment receipts, chargeback abuse, automated scraping, or unauthorized commercial reselling.',
          ],
        },
        {
          id: 'digital-products-and-licensing',
          heading: '3. Digital Products & Licensing',
          paragraphs: [
            'Muftahy supplies genuine digital license keys, activation codes, gift cards, and subscriptions. Product listings specify the license type, supported platforms, duration, and regional eligibility.',
          ],
          bullets: [
            'Each product key is intended for single-customer activation in accordance with the original publisher or vendor license terms.',
            'You are responsible for verifying system requirements, software edition, and region compatibility before purchasing.',
            'Muftahy is an independent digital marketplace and is not affiliated with Microsoft, Steam, Sony, or other publishers unless explicitly stated.',
          ],
        },
        {
          id: 'pricing-and-currencies',
          heading: '4. Pricing & Promotions',
          paragraphs: [
            'Prices are displayed in Egyptian Pounds (EGP). Promotional codes, bundle pricing, and discounts are subject to availability, expiration dates, and per-order eligibility rules.',
            'If a technical or typographical pricing error occurs before payment confirmation, we may cancel the unfulfilled order and notify you promptly.',
          ],
        },
        {
          id: 'payments-and-verification',
          heading: '5. Payments & Receipt Verification',
          paragraphs: [
            'Supported local payment methods include Vodafone Cash and InstaPay (and any additional methods displayed at checkout). After confirming an order, you must transfer the exact order total and upload a clear transfer receipt on your order page.',
            'Inventory is allocated and digital keys are unlocked only after our team verifies the transfer receipt. Orders with duplicate, altered, unreadable, or mismatched receipts may be rejected.',
          ],
        },
        {
          id: 'delivery-and-refunds',
          heading: '6. Delivery, Refunds & Replacements',
          paragraphs: [
            'All products are delivered digitally into your Account → Keys area (with a copy sent to your account email). Because digital keys are consumable goods, delivered keys are generally final once revealed.',
            'If a key is verified defective, revoked, or already redeemed prior to delivery, you are protected under our Refund & Replacement Policy and may request a replacement key or refund through a support ticket.',
          ],
        },
        {
          id: 'prohibited-conduct',
          heading: '7. Prohibited Conduct',
          paragraphs: [
            'You agree not to misuse the platform, upload fake payment proofs, attempt to extract or enumerate unpurchased keys, bypass security controls, or resell Muftahy inventory in violation of publisher terms.',
          ],
        },
        {
          id: 'liability-and-warranties',
          heading: '8. Limitation of Liability',
          paragraphs: [
            'To the maximum extent permitted by applicable Egyptian law, Muftahy’s total liability for any claim arising out of an order is limited to the amount you paid for the affected product. We are not liable for indirect losses, incompatible hardware/software configurations, or account bans caused by violating third-party publisher rules.',
          ],
        },
        {
          id: 'governing-law',
          heading: '9. Governing Law & Contact',
          paragraphs: [
            'These Terms are governed by and construed in accordance with the laws of the Arab Republic of Egypt. Any dispute that cannot be resolved amicably through customer support shall be subject to the competent courts of Cairo, Egypt.',
            'For questions regarding these Terms, please reach out via our Contact & Support page.',
          ],
        },
      ],
    },
    ar: {
      seo: {
        title: 'شروط الخدمة | مفتاحي',
        description:
          'شروط الخدمة لمنصة مفتاحي وتغطي المفاتيح الرقمية، وتراخيص البرمجيات، والتحقق من الدفع عبر فودافون كاش وإنستاباي، والاسترجاع، والقانون المصري.',
      },
      eyebrow: 'الشروط القانونية وسوق المنتجات الرقمية',
      title: 'شروط الخدمة',
      subtitle:
        'يرجى قراءة هذه الشروط بعناية قبل إنشاء حساب أو إتمام أي طلب أو تفعيل أي مفتاح رقمي يتم شراؤه عبر منصة مفتاحي.',
      summaryHighlights: [
        'تبيع منصة مفتاحي مفاتيح رقمية وتراخيص برمجيات واشتراكات أصلية دون أي شحن ورقي أو مادي.',
        'يتم التحقق من إيصالات الدفع عبر فودافون كاش أو إنستاباي قبل تخصيص المفتاح وإتاحته في حسابك.',
        'يجب التأكد من توافق النسخة والمنصة والمنطقة الجغرافية في صفحة المنتج قبل تأكيد الشراء.',
        'بمجرد تسليم المفتاح الرقمي وعرضه أو استخدامه لا يمكن استرجاعه إلا إذا ثبت وجود خلل وفق سياسة الاسترجاع والاستبدال.',
      ],
      sections: [
        {
          id: 'acceptance-and-scope',
          heading: '1. الموافقة ونطاق التطبيق',
          paragraphs: [
            'تنظم شروط الخدمة هذه استخدامك لمتجر مفتاحي وبوابة الحسابات وسوق المنتجات الرقمية التي تديرها منصة مفتاحي. بدخولك إلى الموقع أو إنشائك حساباً أو تقديمك طلباً، فإنك توافق على الالتزام بهذه الشروط إلى جانب سياسة الخصوصية وسياسة التسليم الرقمي وسياسة الاسترجاع والاستبدال.',
          ],
        },
        {
          id: 'accounts-and-eligibility',
          heading: '2. الحسابات والأهلية',
          paragraphs: [
            'يجب أن لا يقل عمرك عن 18 عاماً (أو بموافقة ولي الأمر القانوني) وأن تقدم بيانات صحيحة وكاملة عند التسجيل. أنت مسؤول عن الحفاظ على سرية بيانات الدخول أو تسجيل الدخول عبر Google وعن كافة الأنشطة التي تتم عبر حسابك.',
            'نحتفظ بالحق في تعليق أو إغلاق أي حساب يثبت تورطه في تحويلات احتيالية أو إيصالات دفع مزورة أو إساءة استخدام طلبات الاسترداد أو إعادة البيع التجاري غير المصرح به.',
          ],
        },
        {
          id: 'digital-products-and-licensing',
          heading: '3. المنتجات الرقمية والتراخيص',
          paragraphs: [
            'توفر منصة مفتاحي مفاتيح تفعيل أصلية وتراخيص برمجيات وبطاقات رقمية واشتراكات. توضح صفحة كل منتج نوع الترخيص والمنصات المدعومة والمدة والمنطقة الجغرافية.',
          ],
          bullets: [
            'يُخصص كل مفتاح للاستخدام الفردي وفق شروط الترخيص المعتمدة من الناشر الأصلي.',
            'تقع على عاتق المشتري مسؤولية مراجعة متطلبات التشغيل وإصدار البرنامج والمنطقة الجغرافية قبل الدفع.',
            'مفتاحي متجر رقمي مستقل وليس تابعاً لشركة Microsoft أو Steam أو Sony ما لم يُذكر خلاف ذلك صراحة.',
          ],
        },
        {
          id: 'pricing-and-currencies',
          heading: '4. الأسعار والعروض',
          paragraphs: [
            'تُعرض الأسعار بالجنيه المصري (EGP). تخضع أكواد الخصم والحزم الترويجية لتوافرها وفترة صلاحيتها وشروط كل طلب.',
            'في حال حدوث خطأ تسعيري أو تقني واضح قبل تأكيد الدفع، يحق لنا إلغاء الطلب غير المكتمل وإبلاغك فوراً.',
          ],
        },
        {
          id: 'payments-and-verification',
          heading: '5. المدفوعات والتحقق من الإيصالات',
          paragraphs: [
            'تشمل وسائل الدفع المحلية المتاحة فودافون كاش وإنستاباي (وأي وسائل إضافية تظهر عند إتمام الطلب). بعد تأكيد الطلب، يجب تحويل المبلغ الإجمالي بالكامل ورفع صورة واضحة لإيصال التحويل في صفحة الطلب.',
            'يتم تخصيص المخزون وإتاحة المفاتيح الرقمية بعد مراجعة الإيصال والتحقق من وصول التحويل. قد يتم رفض الطلبات ذات الإيصالات المكررة أو المعدلة أو غير المقروءة أو غير المطابقة للمبلغ.',
          ],
        },
        {
          id: 'delivery-and-refunds',
          heading: '6. التسليم والاسترجاع والاستبدال',
          paragraphs: [
            'يتم تسليم جميع المنتجات رقمياً داخل صفحة الحساب ← المفاتيح (مع إرسال نسخة إلى بريدك الإلكتروني). ونظراً لطبيعة المنتجات الرقمية القابلة للاستهلاك، تصبح المبيعات نهائية بمجرد تسليم المفتاح وإظهاره في حسابك.',
            'إذا ثبت أن المفتاح تالف أو ملغى أو مستخدم مسبقاً قبل تسليمه لك، فإنك مشمول بضمان الاستبدال أو الاسترجاع وفق سياسة الاسترجاع والاستبدال عبر فتح تذكرة دعم.',
          ],
        },
        {
          id: 'prohibited-conduct',
          heading: '7. السلوكيات المحظورة',
          paragraphs: [
            'يُحظر إساءة استخدام المنصة أو رفع إثباتات دفع وهمية أو محاولة استخراج مفاتيح غير مشتراة أو تجاوز ضوابط الأمان أو إعادة بيع المخزون بالمخالفة لشروط الناشرين.',
          ],
        },
        {
          id: 'liability-and-warranties',
          heading: '8. حدود المسؤولية',
          paragraphs: [
            'إلى أقصى حد يسمح به القانون المصري المعمول به، تقتصر المسؤولية الإجمالية لمنصة مفتاحي عن أي مطالبة تتعلق بطلب معين على القيمة الفعلية المدفوعة مقابل المنتج المتأثر. لا تتحمل المنصة مسؤولية عدم توافق جهازك أو حظر الحسابات الناتج عن مخالفة شروط الناشر الأصلي.',
          ],
        },
        {
          id: 'governing-law',
          heading: '9. القانون الواجب التطبيق والتواصل',
          paragraphs: [
            'تخضع هذه الشروط وتُفسر وفقاً لقوانين جمهورية مصر العربية، وتختص محاكم القاهرة المختصة بأي نزاع يتعذر حله ودياً عبر خدمة العملاء.',
            'لأي استفسارات حول هذه الشروط، يرجى التواصل معنا عبر صفحة تواصل معنا والدعم.',
          ],
        },
      ],
    },
  },
}
