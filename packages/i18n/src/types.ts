import type {} from 'i18next'
import type en from './locales/en.json'
import type seoEn from './locales/seo-en.json'

export type SupportedLanguage = 'ar' | 'en'

export type TranslationResources = typeof en & {
  seo: typeof seoEn
}

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: TranslationResources
  }
}

