import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import {
  FaDiscord,
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { buildWhatsAppUrl } from '@workspace/domain/schemas/settings'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import { usePublicSettings } from '../../features/settings/hooks/use-public-settings'
import { BrandHorizontalLogo, BrandLogoMark } from '../brand-logo'
import { PaymentMethodLogo } from '../payment-method-logo'
import { ThemeToggle } from '../theme-toggle'
import { LanguageSwitcher } from './language-switcher'

export interface SiteFooterProps {
  className?: string
}

export function SiteFooter({ className = '' }: SiteFooterProps) {
  const { lang } = useParams<{ lang: string }>()
  const currentLang = lang || 'en'
  const isAr = currentLang === 'ar'
  const { t } = useTranslation(['footer', 'common', 'nav'])
  const { data: settings } = usePublicSettings()
  const currentYear = new Date().getFullYear()

  const whatsappUrl = buildWhatsAppUrl(settings?.whatsapp_number)
  const supportEmail = settings?.support_email ?? null
  const socialHandle = settings?.social_handle ?? null
  const socialLinks = settings?.social_links

  const activeSocialItems = [
    socialLinks?.instagram
      ? {
          key: 'instagram',
          href: socialLinks.instagram,
          label: socialHandle ? `Instagram ${socialHandle}` : 'Instagram',
          icon: FaInstagram,
        }
      : null,
    socialLinks?.facebook
      ? {
          key: 'facebook',
          href: socialLinks.facebook,
          label: socialHandle ? `Facebook ${socialHandle}` : 'Facebook',
          icon: FaFacebook,
        }
      : null,
    socialLinks?.x
      ? {
          key: 'x',
          href: socialLinks.x,
          label: socialHandle ? `X ${socialHandle}` : 'X',
          icon: FaXTwitter,
        }
      : null,
    socialLinks?.tiktok
      ? {
          key: 'tiktok',
          href: socialLinks.tiktok,
          label: socialHandle ? `TikTok ${socialHandle}` : 'TikTok',
          icon: FaTiktok,
        }
      : null,
    socialLinks?.youtube
      ? {
          key: 'youtube',
          href: socialLinks.youtube,
          label: socialHandle ? `YouTube ${socialHandle}` : 'YouTube',
          icon: FaYoutube,
        }
      : null,
    socialLinks?.discord
      ? {
          key: 'discord',
          href: socialLinks.discord,
          label: socialHandle ? `Discord ${socialHandle}` : 'Discord',
          icon: FaDiscord,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null)

  const categoryLinks = [
    {
      labelKey: 'nav.software',
      href: `/${currentLang}/products?category=software`,
      fallback: isAr ? 'برامج' : 'Software',
    },
    {
      labelKey: 'nav.subscriptions',
      href: `/${currentLang}/products?category=subscriptions`,
      fallback: isAr ? 'اشتراكات' : 'Subscriptions',
    },
    {
      labelKey: 'nav.giftCards',
      href: `/${currentLang}/products?category=gift-cards`,
      fallback: isAr ? 'بطاقات هدايا' : 'Gift Cards',
    },
    {
      labelKey: 'nav.deals',
      href: `/${currentLang}/products?deals=true`,
      fallback: isAr ? 'عروض خاصة' : 'Deals',
    },
  ]

  const supportLinks: Array<{
    labelKey: string
    href: string
    fallback: string
    isExternal?: boolean
  }> = [
    {
      labelKey: 'footer.howItWorks',
      href: `/${currentLang}#how-it-works`,
      fallback: isAr ? 'خطوات الشراء' : 'How it works',
    },
    {
      labelKey: 'footer.activationHelp',
      href: `/${currentLang}/contact`,
      fallback: isAr ? 'المساعدة في التفعيل' : 'Activation help',
    },
    {
      labelKey: 'footer.faq',
      href: `/${currentLang}#faq`,
      fallback: isAr ? 'الأسئلة الشائعة' : 'FAQ',
    },
    {
      labelKey: 'footer.contact',
      href: `/${currentLang}/contact`,
      fallback: isAr ? 'تواصل معنا' : 'Contact Us',
    },
    ...(supportEmail
      ? [
          {
            labelKey: 'footer.emailUs',
            href: `mailto:${supportEmail}`,
            fallback: isAr ? 'راسلنا عبر البريد' : 'Email Support',
            isExternal: true,
          },
        ]
      : []),
  ]

  const companyAndLegalLinks = [
    {
      labelKey: 'footer.about',
      href: `/${currentLang}/about`,
      fallback: isAr ? 'عن مفتاحي' : 'About Muftahy',
    },
    {
      labelKey: 'footer.terms',
      href: `/${currentLang}/terms`,
      fallback: isAr ? 'شروط الخدمة' : 'Terms of Service',
    },
    {
      labelKey: 'footer.privacy',
      href: `/${currentLang}/privacy`,
      fallback: isAr ? 'سياسة الخصوصية' : 'Privacy Policy',
    },
    {
      labelKey: 'footer.refundPolicy',
      href: `/${currentLang}/refund-policy`,
      fallback: isAr ? 'سياسة الاسترجاع والاستبدال' : 'Refund & Replacement Policy',
    },
    {
      labelKey: 'footer.deliveryPolicy',
      href: `/${currentLang}/delivery-policy`,
      fallback: isAr ? 'سياسة التسليم الرقمي' : 'Digital Delivery Policy',
    },
  ]

  return (
    <footer
      aria-label={t('footer.landmarkLabel', {
        ns: 'footer',
        defaultValue: isAr ? 'تذييل الموقع' : 'Site footer',
      })}
      className={cn(
        'w-full border-t border-border/50 bg-secondary/30 text-muted-foreground',
        className,
      )}
    >
      <div className="site-container">
        {/* Main Content: Spacious 4-column desktop grid */}
        <div className="flex flex-col gap-10 py-10 lg:grid lg:grid-cols-12 lg:gap-10 lg:py-16">
          {/* Column 1: Brand & Direct Contact (Col 1-4 on desktop) */}
          <div className="flex flex-col gap-5 text-start lg:col-span-4">
            <Link
              to={`/${currentLang}`}
              className="inline-flex w-fit items-center rounded-md text-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label={t('appName', {
                ns: 'common',
                defaultValue: 'Muftahy',
              })}
            >
              <BrandHorizontalLogo
                lang={currentLang}
                alt=""
                className="h-9 w-auto shrink-0"
              />
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t('footer.tagline', {
                ns: 'footer',
                defaultValue: isAr
                  ? 'مفاتيح رقمية وتراخيص برمجيات واشتراكات أصلية في مصر.'
                  : 'Genuine digital keys, software licenses, and subscriptions in Egypt.',
              })}
            </p>

            {whatsappUrl ? (
              <div>
                <Button
                  nativeButton={false}
                  variant="outline"
                  className="taste-press min-h-11 w-fit gap-2 px-4 text-foreground"
                  render={
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('footer.chatOnWhatsApp', {
                        ns: 'footer',
                        defaultValue: isAr ? 'راسلنا عبر واتساب' : 'Chat on WhatsApp',
                      })}
                    />
                  }
                >
                  <span>
                    {t('footer.chatOnWhatsApp', {
                      ns: 'footer',
                      defaultValue: isAr ? 'راسلنا عبر واتساب' : 'Chat on WhatsApp',
                    })}
                  </span>
                  <FaWhatsapp className="size-4 shrink-0" aria-hidden="true" />
                </Button>
              </div>
            ) : null}

            {activeSocialItems.length > 0 || socialHandle ? (
              <div className="flex flex-wrap items-center gap-2">
                {activeSocialItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.key}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="taste-lift flex size-10 items-center justify-center rounded-lg border border-border/60 bg-background text-muted-foreground hover:border-foreground/30 hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      aria-label={item.label}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </a>
                  )
                })}

                {socialHandle ? (
                  <span className="ms-1 text-xs font-medium text-muted-foreground select-all">
                    <bdi dir="ltr">{socialHandle}</bdi>
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* 2-Column Grid on Mobile for Navigation Links */}
          <div
            className="grid grid-cols-2 gap-8 lg:contents"
            data-testid="footer-nav-columns"
          >
            {/* Column 2: Categories (Col 5-6 on desktop) */}
            <div className="flex flex-col gap-3 text-start lg:col-span-2">
              <h2 className="text-sm font-semibold text-foreground">
                {t('footer.categories', {
                  ns: 'footer',
                  defaultValue: isAr ? 'الأقسام' : 'Categories',
                })}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {categoryLinks.map((item) => (
                  <li key={item.labelKey}>
                    <Link
                      to={item.href}
                      className="inline-flex min-h-8 items-center rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {t(item.labelKey as never, {
                        ns: 'nav',
                        defaultValue: item.fallback,
                      })}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Support & Help (Col 7-9 on desktop) */}
            <div className="flex flex-col gap-3 text-start lg:col-span-3">
              <h2 className="text-sm font-semibold text-foreground">
                {t('footer.support', {
                  ns: 'footer',
                  defaultValue: isAr ? 'الدعم والمساعدة' : 'Support & Help',
                })}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {supportLinks.map((item) => (
                  <li key={item.labelKey}>
                    {item.isExternal ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-8 items-center rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {t(item.labelKey as never, {
                          ns: 'footer',
                          defaultValue: item.fallback,
                        })}
                      </a>
                    ) : (
                      <Link
                        to={item.href}
                        className="inline-flex min-h-8 items-center rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {t(item.labelKey as never, {
                          ns: 'footer',
                          defaultValue: item.fallback,
                        })}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Company & Legal (Col 10-12 on desktop) */}
            <div className="col-span-2 flex flex-col gap-3 text-start lg:col-span-3">
              <h2 className="text-sm font-semibold text-foreground">
                {t('footer.companyAndLegal', {
                  ns: 'footer',
                  defaultValue: isAr ? 'الشركة والسياسات' : 'Company & Legal',
                })}
              </h2>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {companyAndLegalLinks.map((item) => (
                  <li key={item.labelKey}>
                    <Link
                      to={item.href}
                      className="inline-flex min-h-8 items-center rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      {t(item.labelKey as never, {
                        ns: 'footer',
                        defaultValue: item.fallback,
                      })}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border/50 py-6 text-xs text-muted-foreground sm:flex-row">
          {/* Copyright notice */}
          <div className="flex items-center gap-2 text-center sm:text-start">
            <BrandLogoMark
              className="h-4 w-auto shrink-0 opacity-70"
              idPrefix="footer-sublogo"
            />
            <p>
              © {currentYear}{' '}
              {t('appName', { ns: 'common', defaultValue: 'Muftahy' })}.{' '}
              {t('allRightsReserved', {
                ns: 'footer',
                defaultValue: 'All rights reserved.',
              })}
            </p>
          </div>

          {/* Controls: Accepted Payments, Theme & Language */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div
              className="flex items-center gap-3"
              role="group"
              aria-label={t('acceptedPayments', {
                ns: 'footer',
                defaultValue: isAr ? 'وسائل الدفع المتاحة' : 'Accepted payment methods',
              })}
            >
              <PaymentMethodLogo method="vodafone_cash" size="sm" />
              <PaymentMethodLogo method="instapay" size="sm" />
            </div>
            <div className="hidden h-4 w-px bg-border/60 sm:block" aria-hidden="true" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="h-4 w-px bg-border/60" aria-hidden="true" />
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
