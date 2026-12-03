import * as React from 'react'
import { StaticPageSkeleton } from '../features/static-pages/components/static-page-skeleton'

const LazyTerms = React.lazy(() =>
  import('../routes/terms-route').then((m) => ({ default: m.TermsRoute })),
)
const LazyPrivacy = React.lazy(() =>
  import('../routes/privacy-route').then((m) => ({ default: m.PrivacyRoute })),
)
const LazyRefundPolicy = React.lazy(() =>
  import('../routes/refund-policy-route').then((m) => ({ default: m.RefundPolicyRoute })),
)
const LazyDeliveryPolicy = React.lazy(() =>
  import('../routes/delivery-policy-route').then((m) => ({ default: m.DeliveryPolicyRoute })),
)
const LazyAbout = React.lazy(() =>
  import('../routes/about-route').then((m) => ({ default: m.AboutRoute })),
)
const LazyContact = React.lazy(() =>
  import('../routes/contact-route').then((m) => ({ default: m.ContactRoute })),
)

export function TermsLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyTerms />
    </React.Suspense>
  )
}

export function PrivacyLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyPrivacy />
    </React.Suspense>
  )
}

export function RefundPolicyLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyRefundPolicy />
    </React.Suspense>
  )
}

export function DeliveryPolicyLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyDeliveryPolicy />
    </React.Suspense>
  )
}

export function AboutLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyAbout />
    </React.Suspense>
  )
}

export function ContactLazyRoute() {
  return (
    <React.Suspense fallback={<StaticPageSkeleton />}>
      <LazyContact />
    </React.Suspense>
  )
}
