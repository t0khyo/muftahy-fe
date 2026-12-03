import type { PolicyDocument } from '../types'

export const REFUND_POLICY_DOCUMENT: PolicyDocument = {
  slug: 'refund-policy',
  lastUpdatedIso: '2026-12-03',
  locales: {
    en: {
      seo: {
        title: 'Refund & Key Replacement Policy | Muftahy',
        description:
          'Clear refund and replacement rules for digital keys on Muftahy: pre-confirmation cancellation, defective key guarantee, and Vodafone Cash / InstaPay refund timelines.',
      },
      eyebrow: 'Buyer Protection',
      title: 'Refund & Key Replacement Policy',
      subtitle:
        'Fair, transparent rules covering order cancellations, non-refundable revealed keys, and our replacement guarantee for invalid or defective codes.',
      summaryHighlights: [
        'Cancel any unpaid or unconfirmed order directly from Account → Orders before payment verification.',
        'Delivered digital keys are non-refundable once revealed or redeemed, unless proven defective.',
        'If a key fails activation or was already redeemed prior to delivery, we issue a verified replacement or full refund.',
        'Open a support ticket from your Order or Keys page with a clear screenshot of the error message.',
      ],
      sections: [
        {
          id: 'pre-confirmation-cancellation',
          heading: '1. Cancelling Before Payment Verification',
          paragraphs: [
            'If you placed an order by mistake or changed your mind before transferring funds or before our team verifies your receipt, you can cancel the order directly from Account → Orders.',
            'If you already sent a transfer for an order that was cancelled before key allocation, contact support with your order reference and transfer proof so we can refund the verified transfer.',
          ],
        },
        {
          id: 'non-refundable-revealed-keys',
          heading: '2. Non-Refundable Rule After Delivery & Reveal',
          paragraphs: [
            'Digital license keys, activation codes, and gift cards are single-use digital goods. Once payment is verified and a key has been delivered and revealed or redeemed, orders are final and cannot be refunded simply for change of mind, accidental purchase of the wrong software edition, or device/region incompatibility.',
          ],
          callout: {
            variant: 'warning',
            title: 'Check compatibility before purchasing',
            body: 'Always review the supported platform, edition, and region eligibility shown on the product page before checking out.',
          },
        },
        {
          id: 'defective-key-guarantee',
          heading: '3. Defective or Invalid Key Guarantee',
          paragraphs: [
            'Every key sold on Muftahy is backed by our replacement and refund guarantee. If your key does not activate, shows as already redeemed before delivery, or is revoked due to a key-supply issue, we will troubleshoot it with you and either:',
          ],
          bullets: [
            'Provide a working replacement key of the exact same product and edition at no extra cost, OR',
            'Issue a full refund if a working replacement cannot be supplied.',
          ],
        },
        {
          id: 'how-to-claim',
          heading: '4. How to Request a Replacement or Refund',
          paragraphs: [
            'To keep your claim tied directly to your order and key record, follow these steps within 7 days of key delivery (or within the warranty period stated on the product listing):',
          ],
          bullets: [
            'Go to Account → Orders or Account → Keys and open a support ticket for the affected order.',
            'Include the full error code or a clear screenshot showing the activation failure and the product/edition installed.',
            'Our support team verifies the key status with our supply logs and responds promptly with activation guidance, a replacement key, or a refund.',
          ],
        },
        {
          id: 'rejected-receipts-and-preorders',
          heading: '5. Rejected Payment Receipts & Pre-Orders',
          paragraphs: [
            'If an order is rejected during receipt verification (for example, partial transfer or incorrect amount) and funds were actually received by Muftahy, contact support with your transfer receipt so we can reconcile or return the transferred amount.',
            'For pre-order products, if you request cancellation before the key is fulfilled upon restock, or if we are unable to fulfill the pre-order within the stated window, you are eligible for a full refund.',
          ],
        },
        {
          id: 'refund-timelines',
          heading: '6. Refund Processing & Timelines',
          paragraphs: [
            'Approved refunds are returned via the original local transfer channel (Vodafone Cash or InstaPay) or your agreed payout method. Once approved in your support ticket, refunds are typically processed within 1 to 3 business days (excluding Egyptian bank or mobile-wallet provider delays).',
          ],
        },
      ],
    },
    ar: {
      seo: {
        title: 'سياسة الاسترجاع والاستبدال | مفتاحي',
        description:
          'قواعد واضحة لإلغاء الطلبات قبل التأكيد، وضمان استبدال أو استرجاع المفاتيح غير الصالحة، ومواعيد استرداد فودافون كاش وإنستاباي.',
      },
      eyebrow: 'حماية المشتري',
      title: 'سياسة الاسترجاع والاستبدال',
      subtitle:
        'قواعد عادلة وشفافة تغطي إلغاء الطلبات، والمفاتيح الرقمية غير القابلة للاسترجاع بعد التسليم والعرض، وضمان الاستبدال في حال وجود خلل.',
      summaryHighlights: [
        'يمكنك إلغاء أي طلب من صفحة الحساب ← الطلبات قبل تأكيد استلام الدفع.',
        'المفاتيح الرقمية المسلمة نهائية بمجرد استلامها وعرضها أو تفعيلها، ما لم يثبت وجود خلل فيها.',
        'إذا تعذر تفعيل المفتاح أو تبيّن أنه مستخدم قبل التسليم، نلتزم بتوفير مفتاح بديل أو استرداد كامل المبلغ.',
        'افتح تذكرة دعم من صفحة الطلب أو المفاتيح وأرفق لقطة شاشة واضحة لرسالة الخطأ.',
      ],
      sections: [
        {
          id: 'pre-confirmation-cancellation',
          heading: '1. الإلغاء قبل تأكيد الدفع',
          paragraphs: [
            'إذا قمت بإنشاء طلب بالخطأ أو عدلت عن الشراء قبل التحويل أو قبل مراجعة إيصال الدفع وتخصيص المفتاح، يمكنك إلغاء الطلب مباشرة من صفحة الحساب ← الطلبات.',
            'وفي حال قمت بتحويل المبلغ فعلياً لطلب تم إلغاؤه قبل تسليم المفتاح، تواصل مع الدعم وأرفق رقم الطلب وإثبات التحويل لإعادة المبلغ بعد المراجعة.',
          ],
        },
        {
          id: 'non-refundable-revealed-keys',
          heading: '2. عدم قابلية الاسترجاع بعد تسليم المفتاح وعرضه',
          paragraphs: [
            'تُعد مفاتيح التفعيل والبطاقات الرقمية منتجات رقمية ذات استخدام لمرة واحدة. بمجرد تأكيد الدفع وإتاحة المفتاح وعرضه أو استخدامه، تصبح عملية البيع نهائية ولا يمكن استرجاعها لمجرد تغيير الرأي أو شراء إصدار غير مناسب أو عدم توافق الجهاز أو المنطقة الجغرافية.',
          ],
          callout: {
            variant: 'warning',
            title: 'تأكد من التوافق قبل الشراء',
            body: 'يرجى مراجعة المنصة المدعومة والإصدار والمنطقة الجغرافية في صفحة المنتج قبل إتمام الطلب.',
          },
        },
        {
          id: 'defective-key-guarantee',
          heading: '3. ضمان المفتاح التالف أو غير الصالح',
          paragraphs: [
            'كل مفتاح يُباع عبر مفتاحي مشمول بضمان الاستبدال أو الاسترداد. إذا لم يعمل المفتاح عند التفعيل أو ظهر أنه مستخدم مسبقاً قبل التسليم أو تم إيقافه بسبب خلل في التوريد، يقوم فريقنا بفحص المشكلة وتقديم أحد الحلين:',
          ],
          bullets: [
            'توفير مفتاح بديل يعمل لنفس المنتج والإصدار دون أي تكلفة إضافية، أو',
            'رد كامل المبلغ المدفوع في حال تعذر توفير مفتاح بديل صالح.',
          ],
        },
        {
          id: 'how-to-claim',
          heading: '4. خطوات طلب الاستبدال أو الاسترجاع',
          paragraphs: [
            'لربط طلبك بسجل الطلب والمفتاح مباشرة ومعالجته بسرعة، اتبع الخطوات التالية خلال 7 أيام من استلام المفتاح (أو خلال فترة الضمان الموضحة في صفحة المنتج):',
          ],
          bullets: [
            'انتقل إلى الحساب ← الطلبات أو الحساب ← المفاتيح وافتح تذكرة دعم للطلب المعني.',
            'أرفق رمز الخطأ الكامل أو لقطة شاشة واضحة توضح فشل التفعيل مع نسخة البرنامج المثبتة.',
            'يراجع فريق الدعم حالة المفتاح ويرد عليك بخطوات التفعيل أو بمفتاح بديل أو بالموافقة على الاسترداد.',
          ],
        },
        {
          id: 'rejected-receipts-and-preorders',
          heading: '5. الإيصالات المرفوضة والطلبات المسبقة',
          paragraphs: [
            'إذا تم رفض الطلب أثناء مراجعة إيصال التحويل (مثل نقص المبلغ المحول) وكان هناك مبلغ قد وصل فعلياً إلى حسابنا، تواصل مع الدعم مع إرفاق الإيصال لتسوية الطلب أو رد المبلغ.',
            'بالنسبة لمنتجات الطلب المسبق، يحق لك طلب الإلغاء واسترداد كامل المبلغ إذا تم تقديم الطلب قبل توفر المخزون وتخصيص المفتاح أو في حال تعذر التوفير خلال المدة المعلنة.',
          ],
        },
        {
          id: 'refund-timelines',
          heading: '6. آلية ومواعيد رد المبالغ',
          paragraphs: [
            'تُرد المبالغ المعتمدة عبر نفس وسيلة التحويل المحلية المستخدمة (فودافون كاش أو إنستاباي) أو الوسيلة المتفق عليها مع العميل. بعد الموافقة في تذكرة الدعم، يتم تنفيذ الاسترداد عادةً خلال 1 إلى 3 أيام عمل (بخلاف أي تأخير من البنك أو مزود المحفظة).',
          ],
        },
      ],
    },
  },
}
