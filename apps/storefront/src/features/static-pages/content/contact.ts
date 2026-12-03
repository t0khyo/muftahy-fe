import type { SupportedLanguage } from '@workspace/i18n/types'
import type { ContactContentLocale } from '../types'

export const CONTACT_CONTENT: Record<SupportedLanguage, ContactContentLocale> = {
  en: {
    seo: {
      title: 'Contact & Support | Muftahy',
      description:
        'Reach Muftahy support in Egypt for software activation, Vodafone Cash and InstaPay transfer checks, and key replacement requests.',
    },
    eyebrow: 'Customer Support',
    title: 'Muftahy support in Egypt',
    subtitle:
      'Direct help with software activation, Vodafone Cash and InstaPay transfer checks, and key replacements.',
    heroFactLine: 'Sat–Thu, 10:00–22:00 Cairo time · Cairo, Egypt',
    routerHeading: 'Pick what you need help with',
    routerPrepareLabel: 'What to include',
    quickTopics: [
      {
        id: 'activation',
        label: 'Activation error',
        summary:
          'Send the error code and installed edition so we can check your key and walk through activation.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'WhatsApp · 15–45 mins',
        prepareItems: [
          'Order reference number',
          'Screenshot of the activation error code',
        ],
        prefill: 'Hello Muftahy team, I need help activating my digital key.',
        policySlug: 'delivery-policy',
        policyLinkLabel: 'Digital Delivery Policy',
      },
      {
        id: 'order',
        label: 'Transfer verification',
        summary:
          'If your Vodafone Cash or InstaPay receipt has been pending longer than usual, share your reference.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'WhatsApp · 10–60 mins',
        prepareItems: [
          'Order reference number',
          'Clear screenshot of the transfer receipt',
        ],
        prefill: 'Hello Muftahy team, I have a question about my order and transfer verification.',
        policySlug: 'delivery-policy',
        policyLinkLabel: 'Digital Delivery Policy',
      },
      {
        id: 'refund',
        label: 'Key replacement or refund',
        summary:
          'Open a ticket linked to your order so our team can inspect the key record and issue a replacement or refund.',
        recommendedChannel: 'tickets',
        channelBadge: 'Support ticket · Within 24 hours',
        prepareItems: [
          'Order number from Account → Orders',
          'Screenshot showing the invalid or used key error',
        ],
        prefill: 'Hello Muftahy team, I need help with a key replacement or refund request.',
        policySlug: 'refund-policy',
        policyLinkLabel: 'Refund & Replacement Policy',
      },
      {
        id: 'product',
        label: 'Before you buy',
        summary:
          'Ask about Windows or Office editions, device compatibility, or payment steps before placing an order.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'WhatsApp · 15–45 mins',
        prepareItems: [
          'Product name or link',
          'Your operating system or device details',
        ],
        prefill: 'Hello Muftahy team, I have a compatibility question before placing an order.',
      },
    ],
    channelsHeading: 'Contact us',
    channelsSubtitle: 'Choose the channel that fits your request.',
    hoursHeading: 'Hours and response times',
    hoursValue: 'Saturday – Thursday, 10:00 AM – 10:00 PM (Cairo Time, EET / UTC+2)',
    hoursNote:
      'Friday messages are checked less frequently and answered as soon as possible.',
    responseTimes: [
      { label: 'WhatsApp messages (during hours)', value: '15 – 45 mins' },
      { label: 'Transfer receipt verification', value: '10 – 60 mins' },
      { label: 'Account support tickets & email', value: 'Within 24 hours' },
    ],
    storeHeading: 'Store details',
    businessFields: [
      { label: 'Storefront Brand', value: 'Muftahy (مفتاحي)' },
      { label: 'Location & Market', value: 'Cairo, Egypt' },
    ],
    businessNote:
      'Online digital key marketplace serving customers across Egypt.',
    policiesHeading: 'Related policies',
  },
  ar: {
    seo: {
      title: 'تواصل معنا والدعم | مفتاحي',
      description:
        'تواصل مع دعم مفتاحي في مصر للمساعدة في تفعيل البرامج ومراجعة تحويلات فودافون كاش وإنستاباي وطلبات الاستبدال.',
    },
    eyebrow: 'خدمة العملاء',
    title: 'دعم مفتاحي في مصر',
    subtitle:
      'مساعدة مباشرة في تفعيل البرامج، ومراجعة تحويلات فودافون كاش وإنستاباي، واستبدال المفاتيح.',
    heroFactLine: 'السبت–الخميس، 10:00–22:00 بتوقيت القاهرة · القاهرة، مصر',
    routerHeading: 'اختر الموضوع الذي تحتاج مساعدة فيه',
    routerPrepareLabel: 'ما يُفضل تجهيزه',
    quickTopics: [
      {
        id: 'activation',
        label: 'مشكلة في التفعيل',
        summary:
          'أرسل رمز الخطأ وإصدار البرنامج المثبت لنفحص المفتاح ونساعدك في إتمام التفعيل.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'واتساب · 15–45 دقيقة',
        prepareItems: [
          'الرقم المرجعي للطلب',
          'لقطة شاشة لرسالة خطأ التفعيل',
        ],
        prefill: 'مرحباً فريق مفتاحي، أحتاج مساعدة في تفعيل المفتاح الرقمي الخاص بي.',
        policySlug: 'delivery-policy',
        policyLinkLabel: 'سياسة التسليم الرقمي',
      },
      {
        id: 'order',
        label: 'مراجعة إيصال التحويل',
        summary:
          'إذا تأخرت مراجعة إيصال فودافون كاش أو إنستاباي عن المعتاد، أرسل لنا الرقم المرجعي للطلب.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'واتساب · 10–60 دقيقة',
        prepareItems: [
          'الرقم المرجعي للطلب',
          'صورة واضحة لإيصال التحويل',
        ],
        prefill: 'مرحباً فريق مفتاحي، لدي استفسار حول طلبي ومراجعة إيصال التحويل.',
        policySlug: 'delivery-policy',
        policyLinkLabel: 'سياسة التسليم الرقمي',
      },
      {
        id: 'refund',
        label: 'استبدال أو استرجاع مفتاح',
        summary:
          'افتح تذكرة دعم مرتبطة بطلبك ليراجع فريقنا سجل المفتاح ويصدر لك مفتاحاً بديلاً أو يسترد المبلغ.',
        recommendedChannel: 'tickets',
        channelBadge: 'تذكرة دعم · خلال 24 ساعة',
        prepareItems: [
          'رقم الطلب من الحساب ← الطلبات',
          'لقطة شاشة توضح رسالة الخطأ أو أن المفتاح مستخدم',
        ],
        prefill: 'مرحباً فريق مفتاحي، أحتاج مساعدة بخصوص طلب استبدال أو استرجاع.',
        policySlug: 'refund-policy',
        policyLinkLabel: 'سياسة الاسترجاع والاستبدال',
      },
      {
        id: 'product',
        label: 'استفسار قبل الشراء',
        summary:
          'اسأل عن إصدارات ويندوز أو أوفيس أو توافق جهازك أو خطوات الدفع قبل إتمام الطلب.',
        recommendedChannel: 'whatsapp',
        channelBadge: 'واتساب · 15–45 دقيقة',
        prepareItems: [
          'اسم المنتج أو رابطه',
          'نظام التشغيل أو مواصفات جهازك',
        ],
        prefill: 'مرحباً فريق مفتاحي، لدي سؤال حول توافق منتج قبل إتمام الشراء.',
      },
    ],
    channelsHeading: 'تواصل معنا',
    channelsSubtitle: 'اختر القناة الأنسب لطلبك.',
    hoursHeading: 'ساعات العمل وأوقات الاستجابة',
    hoursValue: 'السبت – الخميس، من 10:00 صباحاً حتى 10:00 مساءً (بتوقيت القاهرة، EET / UTC+2)',
    hoursNote:
      'تُراجع رسائل يوم الجمعة بوتيرة أقل ويتم الرد عليها في أقرب وقت ممكن.',
    responseTimes: [
      { label: 'رسائل واتساب (خلال ساعات العمل)', value: '15 – 45 دقيقة' },
      { label: 'مراجعة إيصالات التحويل', value: '10 – 60 دقيقة' },
      { label: 'تذاكر الدعم والبريد الإلكتروني', value: 'خلال 24 ساعة' },
    ],
    storeHeading: 'بيانات المتجر',
    businessFields: [
      { label: 'العلامة التجارية', value: 'مفتاحي (Muftahy)' },
      { label: 'المقر والسوق', value: 'القاهرة، مصر' },
    ],
    businessNote:
      'متجر رقمي للمفاتيح وتراخيص البرمجيات الأصلية لخدمة العملاء في مصر.',
    policiesHeading: 'سياسات ذات صلة',
  },
}
