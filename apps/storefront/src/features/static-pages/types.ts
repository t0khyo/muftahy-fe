import type { SupportedLanguage } from '@workspace/i18n/types'

export type StaticPageSlug =
  | 'terms'
  | 'privacy'
  | 'refund-policy'
  | 'delivery-policy'
  | 'about'
  | 'contact'

export interface PolicyCallout {
  variant: 'info' | 'warning'
  title: string
  body: string
}

export interface PolicySection {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
  callout?: PolicyCallout
}

export interface PolicyDocumentLocale {
  seo: {
    title: string
    description: string
  }
  eyebrow: string
  title: string
  subtitle: string
  summaryHighlights?: string[]
  sections: PolicySection[]
}

export interface PolicyDocument {
  slug: Exclude<StaticPageSlug, 'about' | 'contact'>
  lastUpdatedIso: string
  locales: Record<SupportedLanguage, PolicyDocumentLocale>
}

export interface AboutPillar {
  id: 'genuine' | 'payments' | 'delivery' | 'support'
  title: string
  description: string
}

export interface AboutStep {
  number: string
  title: string
  description: string
}

export interface AboutFactItem {
  id: 'currency' | 'payments' | 'delivery' | 'protection'
  label: string
  value: string
}

export interface AboutContentLocale {
  seo: {
    title: string
    description: string
  }
  eyebrow: string
  title: string
  subtitle: string
  factsHeading: string
  facts: AboutFactItem[]
  storyTitle: string
  storyParagraphs: string[]
  pillarsTitle: string
  pillarsSubtitle: string
  pillars: AboutPillar[]
  stepsTitle: string
  stepsSubtitle: string
  steps: AboutStep[]
  stepsDeliveryLinkLabel: string
  stepsRefundLinkLabel: string
  ctaTitle: string
  ctaSubtitle: string
  primaryCtaLabel: string
  secondaryCtaLabel: string
  policiesHeading: string
}

export interface ContactQuickTopic {
  id: 'activation' | 'order' | 'refund' | 'product'
  label: string
  summary: string
  recommendedChannel: 'whatsapp' | 'tickets'
  channelBadge: string
  prepareItems: string[]
  prefill: string
  policySlug?: 'delivery-policy' | 'refund-policy'
  policyLinkLabel?: string
}

export interface ContactBusinessField {
  label: string
  value: string
  isLtr?: boolean
}

export interface ContactContentLocale {
  seo: {
    title: string
    description: string
  }
  eyebrow: string
  title: string
  subtitle: string
  heroFactLine: string
  routerHeading: string
  routerPrepareLabel: string
  quickTopics: ContactQuickTopic[]
  channelsHeading: string
  channelsSubtitle: string
  hoursHeading: string
  hoursValue: string
  hoursNote: string
  responseTimes: Array<{ label: string; value: string }>
  storeHeading: string
  businessFields: ContactBusinessField[]
  businessNote: string
  policiesHeading: string
}
