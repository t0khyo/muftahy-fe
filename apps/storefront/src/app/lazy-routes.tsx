import * as React from 'react'
import { DetailSkeleton } from '../features/products/components/detail/detail-skeleton'

function RouteLoadingFallback() {
  return (
    <div
      className="site-container py-16 flex justify-center items-center"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="size-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
    </div>
  )
}

const LazyProductsRoute = React.lazy(() =>
  import('../routes/products-route').then((m) => ({ default: m.ProductsRoute })),
)
const LazyCategoryRoute = React.lazy(() =>
  import('../routes/category-route').then((m) => ({ default: m.CategoryRoute })),
)
const LazyProductDetailRoute = React.lazy(() =>
  import('../routes/product-detail-route').then((m) => ({ default: m.ProductDetailRoute })),
)
const LazySearchRoute = React.lazy(() =>
  import('../routes/search-route').then((m) => ({ default: m.SearchRoute })),
)
const LazyCartRoute = React.lazy(() =>
  import('../routes/cart-route').then((m) => ({ default: m.CartRoute })),
)
const LazyCheckoutRoute = React.lazy(() =>
  import('../routes/checkout-route').then((m) => ({ default: m.CheckoutRoute })),
)
const LazyLoginRoute = React.lazy(() =>
  import('../routes/login-route').then((m) => ({ default: m.LoginRoute })),
)
const LazyRegisterRoute = React.lazy(() =>
  import('../routes/register-route').then((m) => ({ default: m.RegisterRoute })),
)
const LazyForgotPasswordRoute = React.lazy(() =>
  import('../routes/forgot-password-route').then((m) => ({ default: m.ForgotPasswordRoute })),
)
const LazyNotFoundRoute = React.lazy(() =>
  import('../routes/not-found-route').then((m) => ({ default: m.NotFoundRoute })),
)
const LazyAccountLayoutRoute = React.lazy(() =>
  import('../routes/account-layout-route').then((m) => ({ default: m.AccountLayoutRoute })),
)
const LazyAccountIndexRoute = React.lazy(() =>
  import('../routes/account-index-route').then((m) => ({ default: m.AccountIndexRoute })),
)
const LazyProfileRoute = React.lazy(() =>
  import('../routes/profile-route').then((m) => ({ default: m.ProfileRoute })),
)
const LazyOrdersRoute = React.lazy(() =>
  import('../routes/orders-route').then((m) => ({ default: m.OrdersRoute })),
)
const LazyOrderDetailRoute = React.lazy(() =>
  import('../routes/order-detail-route').then((m) => ({ default: m.OrderDetailRoute })),
)
const LazyKeysRoute = React.lazy(() =>
  import('../routes/keys-route').then((m) => ({ default: m.KeysRoute })),
)
const LazySupportRoute = React.lazy(() =>
  import('../routes/support-route').then((m) => ({ default: m.SupportRoute })),
)
const LazyTicketThreadRoute = React.lazy(() =>
  import('../routes/ticket-thread-route').then((m) => ({ default: m.TicketThreadRoute })),
)

export function ProductsLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyProductsRoute />
    </React.Suspense>
  )
}

export function CategoryLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyCategoryRoute />
    </React.Suspense>
  )
}

export function ProductDetailLazyRoute() {
  return (
    <React.Suspense fallback={<DetailSkeleton />}>
      <LazyProductDetailRoute />
    </React.Suspense>
  )
}

export function SearchLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazySearchRoute />
    </React.Suspense>
  )
}

export function CartLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyCartRoute />
    </React.Suspense>
  )
}

export function CheckoutLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyCheckoutRoute />
    </React.Suspense>
  )
}

export function LoginLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyLoginRoute />
    </React.Suspense>
  )
}

export function RegisterLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyRegisterRoute />
    </React.Suspense>
  )
}

export function ForgotPasswordLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyForgotPasswordRoute />
    </React.Suspense>
  )
}

export function NotFoundLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyNotFoundRoute />
    </React.Suspense>
  )
}

export function AccountLayoutLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyAccountLayoutRoute />
    </React.Suspense>
  )
}

export function AccountIndexLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyAccountIndexRoute />
    </React.Suspense>
  )
}

export function ProfileLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyProfileRoute />
    </React.Suspense>
  )
}

export function OrdersLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyOrdersRoute />
    </React.Suspense>
  )
}

export function OrderDetailLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyOrderDetailRoute />
    </React.Suspense>
  )
}

export function KeysLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyKeysRoute />
    </React.Suspense>
  )
}

export function SupportLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazySupportRoute />
    </React.Suspense>
  )
}

export function TicketThreadLazyRoute() {
  return (
    <React.Suspense fallback={<RouteLoadingFallback />}>
      <LazyTicketThreadRoute />
    </React.Suspense>
  )
}
