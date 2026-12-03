import type { PolicyDocument } from '../types'

export const PRIVACY_DOCUMENT: PolicyDocument = {
  slug: 'privacy',
  lastUpdatedIso: '2026-12-03',
  locales: {
    en: {
      seo: {
        title: 'Privacy Policy | Muftahy',
        description:
          'Learn how Muftahy collects, protects, and uses your account, order, transfer receipt, and support ticket data in Egypt.',
      },
      eyebrow: 'Data & Privacy',
      title: 'Privacy Policy',
      subtitle:
        'How Muftahy handles your account information, order records, payment verification receipts, and privacy rights.',
      summaryHighlights: [
        'We only collect data required to authenticate your account, verify payments, deliver digital keys, and resolve support tickets.',
        'Purchased keys and codes are treated as sensitive credentials and hidden behind explicit reveal-and-copy controls.',
        'We never sell your personal information or payment proof screenshots to third parties.',
        'You can request access to, correction of, or deletion of your account data via our support email.',
      ],
      sections: [
        {
          id: 'data-we-collect',
          heading: '1. Information We Collect',
          paragraphs: [
            'When you register or place an order on Muftahy, we collect only the information needed to fulfill digital purchases securely and support your account:',
          ],
          bullets: [
            'Account details: full name, email address, phone number (if provided), and preferred language (Arabic or English).',
            'Authentication data: hashed credentials or basic Google profile identifiers when you sign in using Google Sign-In / Google One Tap.',
            'Order & payment verification data: ordered items, currency/totals, promo codes used, payment method (Vodafone Cash or InstaPay), transfer reference details, and uploaded transfer receipt images.',
            'Support communications: messages and screenshots submitted through Account → Support tickets or WhatsApp/email.',
            'Technical diagnostics: essential session cookies/tokens, browser language, and basic security logs to prevent fraud and rate-limit abuse.',
          ],
        },
        {
          id: 'how-we-use-data',
          heading: '2. How We Use Your Data',
          paragraphs: [
            'We process your personal information strictly for legitimate marketplace operations:',
          ],
          bullets: [
            'Creating and securing your customer account and keeping your language/theme preferences.',
            'Verifying manual Vodafone Cash and InstaPay payment transfers and allocating digital keys.',
            'Delivering purchased keys inside Account → Keys and sending order confirmation / key emails.',
            'Investigating defective-key claims, refunds, and chargeback/fraud prevention.',
            'Improving storefront reliability, localization, and customer support quality.',
          ],
        },
        {
          id: 'cookies-and-analytics',
          heading: '3. Cookies, Local Storage & Analytics',
          paragraphs: [
            'Muftahy uses essential browser storage and cookies to keep your shopping bag synchronized, preserve your light/dark theme preference, and maintain authenticated sessions.',
            'Where analytics tools (such as privacy-friendly traffic measurement or Google Analytics) are enabled in production, we never pass digital keys, license codes, passwords, or full payment receipts into analytics events or URLs.',
          ],
        },
        {
          id: 'sharing-and-processors',
          heading: '4. Data Sharing & Service Providers',
          paragraphs: [
            'We do not sell, rent, or trade your personal information. We share limited data only with trusted infrastructure and authentication providers required to operate the service (such as cloud hosting/CDN via Cloudflare, transactional email delivery, and Google OAuth when you choose Google Sign-In), or when required by applicable Egyptian law.',
          ],
        },
        {
          id: 'security-and-key-protection',
          heading: '5. Security & Digital Key Protection',
          paragraphs: [
            'We apply transport encryption (HTTPS), access controls, and strict key-handling safeguards. Inside your account, purchased digital keys are masked by default and displayed only when you choose to reveal and copy them.',
            'While we take reasonable technical and organizational steps to protect uploaded transfer receipts and account records, no online system can guarantee absolute security.',
          ],
        },
        {
          id: 'retention-and-rights',
          heading: '6. Data Retention & Your Rights',
          paragraphs: [
            'We retain account and order records for as long as your account remains active or as needed to honor warranty/replacement claims, prevent fraud, and satisfy Egyptian accounting or legal obligations.',
            'You may update your profile details from Account → Profile, or contact our support team to request a copy or deletion of your personal data (subject to statutory record-keeping requirements for completed financial transactions).',
          ],
        },
        {
          id: 'updates-and-contact',
          heading: '7. Updates & Privacy Contact',
          paragraphs: [
            'We may update this Privacy Policy as our platform evolves; the "Last updated" date at the top reflects the latest revision. For privacy inquiries or data requests, please reach us via the Contact & Support page.',
          ],
        },
      ],
    },
    ar: {
      seo: {
        title: 'سياسة الخصوصية | مفتاحي',
        description:
          'تعرف على كيفية جمع وحماية واستخدام بيانات حسابك وطلباتك وإيصالات التحويل وتذاكر الدعم في منصة مفتاحي.',
      },
      eyebrow: 'البيانات والخصوصية',
      title: 'سياسة الخصوصية',
      subtitle:
        'كيف تتعامل منصة مفتاحي مع بيانات حسابك وسجلات الطلبات وإيصالات التحقق من الدفع وحقوق الخصوصية الخاصة بك.',
      summaryHighlights: [
        'نجمع فقط البيانات اللازمة لتسجيل الدخول والتحقق من الدفع وتسليم المفاتيح الرقمية ومتابعة تذاكر الدعم.',
        'يتم التعامل مع المفاتيح المشتراة كبيانات حساسة وتظهر داخل حسابك فقط عند الضغط على إظهار المفتاح ونسخه.',
        'لا نبيع بياناتك الشخصية أو صور إيصالات التحويل لأي طرف ثالث مطلقاً.',
        'يمكنك طلب الاطلاع على بياناتك أو تعديلها أو حذف حسابك عبر التواصل مع بريد الدعم.',
      ],
      sections: [
        {
          id: 'data-we-collect',
          heading: '1. المعلومات التي نجمعها',
          paragraphs: [
            'عند التسجيل أو إتمام طلب عبر مفتاحي، نجمع فقط البيانات الضرورية لإتمام عمليات الشراء الرقمية بأمان وخدمة حسابك:',
          ],
          bullets: [
            'بيانات الحساب: الاسم الكامل، البريد الإلكتروني، رقم الهاتف (إن وجد)، واللغة المفضلة (العربية أو الإنجليزية).',
            'بيانات المصادقة: بيانات التحقق المشفرة أو بيانات ملف Google الأساسية عند اختيار تسجيل الدخول عبر Google / One Tap.',
            'بيانات الطلبات والتحقق من الدفع: المنتجات المطلوبة، العملة والإجمالي، أكواد الخصم، وسيلة الدفع (فودافون كاش أو إنستاباي)، ومرجع التحويل وصورة الإيصال المرفوعة.',
            'مراسلات الدعم: الرسائل والصور المرفقة في تذاكر الدعم داخل الحساب أو عبر واتساب والبريد الإلكتروني.',
            'البيانات التقنية الأساسية: رموز الجلسة، لغة المتصفح، وسجلات الأمان الأساسية لمنع الاحتيال وتجاوز الحدود المسموحة.',
          ],
        },
        {
          id: 'how-we-use-data',
          heading: '2. كيف نستخدم بياناتك',
          paragraphs: [
            'نستخدم بياناتك الشخصية حصراً لتشغيل المتجر بشكل موثوق وآمن:',
          ],
          bullets: [
            'إنشاء حسابك وتأمينه وحفظ تفضيلات اللغة والمظهر.',
            'مراجعة تحويلات فودافون كاش وإنستاباي اليدوية وتخصيص المفاتيح الرقمية للطلب.',
            'إتاحة المفاتيح المشتراة داخل الحساب ← المفاتيح وإرسال تأكيدات الطلب عبر البريد الإلكتروني.',
            'فحص بلاغات المفاتيح غير الصالحة ومعالجة طلبات الاستبدال أو الاسترجاع ومنع الاحتيال.',
            'تحسين استقرار المنصة وجودة الدعم الفني.',
          ],
        },
        {
          id: 'cookies-and-analytics',
          heading: '3. ملفات تعريف الارتباط والتحليلات',
          paragraphs: [
            'يستخدم متجر مفتاحي التخزين المحلي وملفات تعريف الارتباط الأساسية لحفظ سلة التسوق وتفضيل المظهر الفاتح/الداكن واستمرار جلسة تسجيل الدخول.',
            'عند تفعيل أدوات قياس الزيارات والتحليلات (مثل Google Analytics) في بيئة الإنتاج، لا يتم إرسال أي مفاتيح رقمية أو كلمات مرور أو إيصالات دفع داخل أحداث التتبع أو الروابط.',
          ],
        },
        {
          id: 'sharing-and-processors',
          heading: '4. مشاركة البيانات ومزودو الخدمة',
          paragraphs: [
            'لا نبيع أو نؤجر بياناتك الشخصية لأي جهة. قد نشارك القدر الأدنى اللازم من البيانات مع مزودي البنية التحتية الموثوقين لتشغيل الخدمة (مثل الاستضافة وشبكة Cloudflare، وخدمة البريد الإلكتروني، وخدمة مصادقة Google عند اختيارك لها)، أو عند وجود التزام قانوني بموجب القانون المصري.',
          ],
        },
        {
          id: 'security-and-key-protection',
          heading: '5. الأمان وحماية المفاتيح الرقمية',
          paragraphs: [
            'نطبق تشفير الاتصال (HTTPS) وضوابط وصول صارمة لحماية الحسابات والإيصالات. كما تظل المفاتيح المشتراة مخفية افتراضياً داخل حسابك ولا تظهر إلا عند الضغط على عرض المفتاح داخل صفحة المفاتيح.',
            'رغم التزامنا بأفضل ممارسات الحماية التقنية والتنظيمية، لا يمكن لأي نظام عبر الإنترنت ضمان أمان مطلق بنسبة 100%.',
          ],
        },
        {
          id: 'retention-and-rights',
          heading: '6. الاحتفاظ بالبيانات وحقوقك',
          paragraphs: [
            'نحتفظ ببيانات الحساب والطلبات طوال فترة نشاط الحساب أو بالقدر اللازم لدعم طلبات الاستبدال والضمان ومنع الاحتيال والوفاء بالالتزامات المحاسبية والقانونية في مصر.',
            'يمكنك تحديث بيانات ملفك الشخصي من الحساب ← الملف الشخصي، أو مراسلة فريق الدعم لطلب نسخة من بياناتك أو حذف حسابك (مع مراعاة المتطلبات القانونية لحفظ سجلات المعاملات المكتملة).',
          ],
        },
        {
          id: 'updates-and-contact',
          heading: '7. التحديثات والتواصل بشأن الخصوصية',
          paragraphs: [
            'قد نقوم بتحديث سياسة الخصوصية من وقت لآخر، ويوضح تاريخ "آخر تحديث" أعلى الصفحة أحدث نسخة. لأي استفسارات تتعلق بالخصوصية، يرجى التواصل عبر صفحة تواصل معنا والدعم.',
          ],
        },
      ],
    },
  },
}
