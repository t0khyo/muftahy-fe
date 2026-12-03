import type { PolicyDocument } from '../types'

export const DELIVERY_POLICY_DOCUMENT: PolicyDocument = {
  slug: 'delivery-policy',
  lastUpdatedIso: '2026-12-03',
  locales: {
    en: {
      seo: {
        title: 'Digital Delivery & Payment Policy | Muftahy',
        description:
          'How Muftahy delivers digital keys: Vodafone Cash and InstaPay receipt verification, inventory allocation, Account → Keys reveal & copy, and pre-orders.',
      },
      eyebrow: 'Fulfillment & Verification',
      title: 'Digital Delivery & Payment Policy',
      subtitle:
        'Everything you need to know about local transfer verification, delivery timing, and accessing your digital keys securely.',
      summaryHighlights: [
        '100% digital delivery with zero shipping fees and no physical boxes or discs.',
        'Transfer via Vodafone Cash or InstaPay and upload your receipt screenshot on your order page.',
        'Once your payment is verified, keys appear inside Account → Keys and are emailed to your account address.',
        'Pre-order items are allocated automatically as soon as stock is replenished.',
      ],
      sections: [
        {
          id: 'digital-only-delivery',
          heading: '1. Digital-Only Delivery',
          paragraphs: [
            'Muftahy sells digital software licenses, activation keys, and digital subscriptions exclusively. No physical discs, cards, or parcels are shipped, and there are no shipping or courier fees.',
          ],
        },
        {
          id: 'payment-and-verification-flow',
          heading: '2. Payment Verification & Inventory Allocation',
          paragraphs: [
            'When you confirm an order at checkout, your order is created in a pending-payment state. To complete fulfillment:',
          ],
          bullets: [
            'Transfer the exact order total using Vodafone Cash or InstaPay to the destination details shown on your order page.',
            'Upload a clear, uncropped screenshot of the transfer receipt on your order details page.',
            'Inventory is allocated and keys are assigned once our team verifies that the transfer has been received.',
          ],
          callout: {
            variant: 'info',
            title: 'Keep your transfer receipt clear',
            body: 'Ensure the transaction amount, date/time, and transfer reference number are clearly visible in your uploaded screenshot to avoid verification delays.',
          },
        },
        {
          id: 'delivery-timelines',
          heading: '3. Typical Delivery Timelines',
          paragraphs: [
            'For in-stock items paid via local transfer (Vodafone Cash or InstaPay), receipt verification and key delivery typically complete within minutes during support hours (up to a few hours during peak periods or overnight hours).',
            'If an automated payment method is enabled on your order, keys become available immediately upon successful payment confirmation.',
          ],
        },
        {
          id: 'accessing-your-keys',
          heading: '4. Accessing, Revealing & Copying Your Keys',
          paragraphs: [
            'Once verified, your keys are delivered in two places:',
          ],
          bullets: [
            'Account → Keys: Your purchased codes appear masked by default for privacy and security. Use the reveal control to view and copy your key whenever needed.',
            'Account Email: A confirmation copy is sent to the email address registered on your Muftahy account.',
          ],
        },
        {
          id: 'preorder-fulfillment',
          heading: '5. Pre-Order Items',
          paragraphs: [
            'Products marked as Preorder at checkout are reserved for you once your payment receipt is verified. Keys are delivered into Account → Keys and by email automatically as soon as inventory is restocked.',
          ],
        },
        {
          id: 'compatibility-and-troubleshooting',
          heading: '6. Compatibility Check & Missing Delivery Help',
          paragraphs: [
            'Before completing checkout, verify that your device operating system, software edition, and account region match the product listing. If your order has been verified and you still cannot see your key, or if your transfer verification has been pending longer than expected, contact our support team via Account → Support or WhatsApp with your order reference.',
          ],
        },
      ],
    },
    ar: {
      seo: {
        title: 'سياسة التسليم الرقمي والدفع | مفتاحي',
        description:
          'كيف يسلم متجر مفتاحي المفاتيح الرقمية: التحقق من إيصالات فودافون كاش وإنستاباي، وتخصيص المخزون، وعرض المفتاح في الحساب، والطلبات المسبقة.',
      },
      eyebrow: 'التسليم والتحقق من الدفع',
      title: 'سياسة التسليم الرقمي والدفع',
      subtitle:
        'كل ما تحتاج معرفته حول مراجعة إيصالات التحويل المحلي، وأوقات التسليم، والوصول إلى مفاتيحك الرقمية بأمان.',
      summaryHighlights: [
        'تسليم رقمي بالكامل بدون أي رسوم شحن أو طرود أو أقراص مادية.',
        'قم بالتحويل عبر فودافون كاش أو إنستاباي ثم ارفع صورة الإيصال في صفحة طلبك.',
        'بمجرد تأكيد الدفع، يتاح المفتاح فوراً داخل الحساب ← المفاتيح وتصلك نسخة على بريدك الإلكتروني.',
        'يتم تسليم منتجات الطلب المسبق تلقائياً فور توفر المخزون.',
      ],
      sections: [
        {
          id: 'digital-only-delivery',
          heading: '1. التسليم الرقمي فقط',
          paragraphs: [
            'يبيع متجر مفتاحي تراخيص برمجيات ومفاتيح تفعيل واشتراكات رقمية فقط. لا يتم شحن أي صناديق أو بطاقات ورقية، ولا توجد أي مصاريف شحن.',
          ],
        },
        {
          id: 'payment-and-verification-flow',
          heading: '2. التحقق من الدفع وتخصيص المخزون',
          paragraphs: [
            'عند تأكيد الطلب في صفحة الدفع، يتم إنشاء طلبك بحالة انتظار الدفع. لإتمام التسليم:',
          ],
          bullets: [
            'حوّل المبلغ الإجمالي بالضبط عبر فودافون كاش أو إنستاباي إلى بيانات التحويل المعروضة في صفحة طلبك.',
            'ارفع صورة واضحة وكاملة لإيصال التحويل في صفحة تفاصيل الطلب.',
            'يتم تخصيص المخزون وربط المفاتيح الرقمية بطلبك فور تحقق فريقنا من وصول التحويل.',
          ],
          callout: {
            variant: 'info',
            title: 'اجعل صورة الإيصال واضحة',
            body: 'تأكد من ظهور المبلغ المحول وتاريخ ووقت العملية والرقم المرجعي بوضوح في لقطة الشاشة لتجنب أي تأخير في المراجعة.',
          },
        },
        {
          id: 'delivery-timelines',
          heading: '3. أوقات التسليم المعتادة',
          paragraphs: [
            'بالنسبة للمنتجات المتوفرة بالمخزون والمدفوعة عبر التحويل المحلي (فودافون كاش أو إنستاباي)، تتم مراجعة الإيصال وإتاحة المفتاح عادةً خلال دقائق أثناء ساعات العمل (وقد تستغرق وقتاً أطول قليلاً في أوقات الذروة أو خارج ساعات العمل).',
            'وفي حال تفعيل وسائل دفع فورية آلية على طلبك، يتم فتح المفتاح فور تأكيد العملية مباشرة.',
          ],
        },
        {
          id: 'accessing-your-keys',
          heading: '4. الوصول إلى المفاتيح وعرضها ونسخها',
          paragraphs: [
            'بعد تأكيد الدفع، يصل مفتاحك في مكانين:',
          ],
          bullets: [
            'الحساب ← المفاتيح: تظهر مفاتيحك مخفية افتراضياً لحماية خصوصيتك، ويمكنك الضغط على زر عرض المفتاح ونسخه في أي وقت.',
            'البريد الإلكتروني المسجل: تُرسل نسخة من تأكيد الطلب وبيانات التسليم إلى بريدك الإلكتروني.',
          ],
        },
        {
          id: 'preorder-fulfillment',
          heading: '5. منتجات الطلب المسبق',
          paragraphs: [
            'المنتجات التي تحمل شارة الطلب المسبق عند الشراء يتم حجزها لك فور مراجعة إيصال الدفع، ويتم تسليم مفاتيحها تلقائياً داخل الحساب ← المفاتيح وعبر البريد بمجرد تجديد المخزون.',
          ],
        },
        {
          id: 'compatibility-and-troubleshooting',
          heading: '6. فحص التوافق والتأخر في الاستلام',
          paragraphs: [
            'قبل إتمام الطلب، تأكد من توافق نظام التشغيل وإصدار البرنامج والمنطقة الجغرافية لحسابك مع تفاصيل المنتج. إذا تم تأكيد طلبك ولم يظهر المفتاح، أو استغرق التحقق من الإيصال وقتاً أطول من المعتاد، تواصل معنا عبر الحساب ← الدعم أو واتساب مع ذكر الرقم المرجعي للطلب.',
          ],
        },
      ],
    },
  },
}
