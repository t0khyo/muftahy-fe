import { Check, MessageCircle, ShieldCheck, Zap } from "lucide-react"
import { isRichTextEmpty } from "@workspace/domain/rich-text/rich-text"
import { buildWhatsAppUrl } from "@workspace/domain/schemas/settings"
import type { ProductResponse } from "@workspace/domain/schemas/product"
import { usePublicSettings } from "../../../settings/hooks/use-public-settings"
import { ProductDescriptionContent } from "./product-description-content"

export interface DetailInfoSectionsProps {
  product: ProductResponse
  lang: string
}

export function DetailInfoSections({ product, lang }: DetailInfoSectionsProps) {
  const isRtl = lang === "ar"
  const { data: settings } = usePublicSettings()

  const message = isRtl
    ? `مرحباً، لدي استفسار بخصوص ${product.name}`
    : `Hi, I have a question about ${product.name}`
  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number, message)

  return (
    <div className="w-full max-w-3xl space-y-10 text-start">
      {/* 1. License Overview & Description */}
      <section aria-labelledby="heading-about" className="space-y-4">
        <h2
          id="heading-about"
          className="text-xl font-bold text-foreground sm:text-2xl"
        >
          {lang === "ar" ? "حول الترخيص" : "About this license"}
        </h2>
        {!isRichTextEmpty(product.description) && (
          <ProductDescriptionContent content={product.description} />
        )}

        <ul className="space-y-2.5 pt-2">
          <li className="flex items-start gap-3 text-sm text-foreground sm:text-[15px]">
            <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-3.5" aria-hidden="true" />
            </div>
            <span>
              {lang === "ar"
                ? "مفتاح ترخيص رقمي رسمي أصلي 100%"
                : "100% Genuine official digital license key"}
            </span>
          </li>
          <li className="flex items-start gap-3 text-sm text-foreground sm:text-[15px]">
            <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-3.5" aria-hidden="true" />
            </div>
            <span>
              {lang === "ar"
                ? "تفعيل دائم لمدى الحياة لجهاز حاسوب واحد"
                : "Permanent lifetime activation for 1 PC"}
            </span>
          </li>
          <li className="flex items-start gap-3 text-sm text-foreground sm:text-[15px]">
            <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-3.5" aria-hidden="true" />
            </div>
            <span>
              {lang === "ar"
                ? "تحديثات نظام التشغيل والتطبيقات الرسمية من مايكروسوفت"
                : "Official updates directly from Microsoft"}
            </span>
          </li>
        </ul>
      </section>

      {/* 2. Digital Key Delivery & Activation */}
      <section aria-labelledby="heading-delivery" className="space-y-4">
        <h2
          id="heading-delivery"
          className="text-xl font-bold text-foreground sm:text-2xl"
        >
          {lang === "ar" ? "التسليم والتفعيل" : "Delivery & Activation"}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-border/40 bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Zap className="size-4 shrink-0" />
              <span>
                {lang === "ar" ? "التسليم الرقمي" : "Digital Fulfillment"}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {product.stock_status === "preorder"
                ? lang === "ar"
                  ? "هذا المنتج تحت الطلب المسبق. سيتم تسليم المفتاح فور توفر المخزون الجديد."
                  : "This item is on preorder. The key will be dispatched as soon as the restock arrives."
                : lang === "ar"
                  ? "يظهر المفتاح فوراً في حسابك وعلى الشاشة بعد تأكيد عملية الدفع."
                  : "Keys are revealed on-screen immediately upon payment approval."}
            </p>
          </div>
          <div className="space-y-2 rounded-xl border border-border/40 bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <ShieldCheck className="size-4 shrink-0" />
              <span>
                {lang === "ar" ? "الضمان والاستبدال" : "Warranty & Guarantee"}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {lang === "ar"
                ? "نضمن صلاحية جميع المفاتيح بنسبة 100%. في حال واجهت أي مشاكل، يتم استبدال المفتاح فوراً."
                : "All keys are guaranteed 100% valid. I b n case of any activation issue, an instant replacement is provided."}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Need Help / WhatsApp */}
      {whatsappUrl && (
        <section
          aria-labelledby="heading-support"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/40 bg-secondary/30 p-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <h3
              id="heading-support"
              className="text-base font-semibold text-foreground"
            >
              {lang === "ar" ? "هل لديك أي استفسار؟" : "Have a question?"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {lang === "ar"
                ? "فريق الدعم الفني متواجد عبر واتساب للمساعدة في خطوات التفعيل والطلب."
                : "Our support team is available on WhatsApp to assist with order and activation steps."}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-success px-4 py-2.5 text-xs font-medium text-success-foreground transition-colors hover:bg-success/90 sm:text-sm"
          >
            <MessageCircle className="size-4" />
            <span>
              {lang === "ar" ? "تواصل عبر واتساب" : "Chat on WhatsApp"}
            </span>
          </a>
        </section>
      )}
    </div>
  )
}
