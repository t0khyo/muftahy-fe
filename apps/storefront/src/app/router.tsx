import * as React from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router'
import { CatchAllRedirect } from './catch-all-redirect'
import { HomeRoute } from '../routes/home'
import { RootLayout } from './root-layout'
import {
  AccountIndexLazyRoute,
  AccountLayoutLazyRoute,
  CartLazyRoute,
  CategoryLazyRoute,
  CheckoutLazyRoute,
  ForgotPasswordLazyRoute,
  KeysLazyRoute,
  LoginLazyRoute,
  NotFoundLazyRoute,
  OrderDetailLazyRoute,
  OrdersLazyRoute,
  ProductDetailLazyRoute,
  ProductsLazyRoute,
  ProfileLazyRoute,
  RegisterLazyRoute,
  SearchLazyRoute,
  SupportLazyRoute,
  TicketThreadLazyRoute,
} from './lazy-routes'
import {
  AboutLazyRoute,
  ContactLazyRoute,
  DeliveryPolicyLazyRoute,
  PrivacyLazyRoute,
  RefundPolicyLazyRoute,
  TermsLazyRoute,
} from './static-page-routes'

/**
 * Builds the storefront route table, omitting the internal '/design' showcase outside dev mode.
 */
export function createStorefrontRoutes(isDev = import.meta.env.DEV): RouteObject[] {
  const devOnlyRoutes: RouteObject[] = []

  if (import.meta.env.DEV && isDev) {
    const LazyDesignRoute = React.lazy(() =>
      import('../routes/design-route').then((m) => ({ default: m.DesignRoute })),
    )
    devOnlyRoutes.push({
      path: 'design',
      element: (
        <React.Suspense fallback={null}>
          <LazyDesignRoute />
        </React.Suspense>
      ),
    })
  }

  return [
    {
      path: '/',
      element: <CatchAllRedirect />,
    },
    {
      path: '/:lang',
      element: <RootLayout />,
      children: [
        {
          index: true,
          element: <HomeRoute />,
        },
        {
          path: 'products',
          element: <ProductsLazyRoute />,
        },
        {
          path: 'products/:slug',
          element: <ProductDetailLazyRoute />,
        },
        {
          path: 'categories/:slug',
          element: <CategoryLazyRoute />,
        },
        {
          path: 'search',
          element: <SearchLazyRoute />,
        },
        {
          path: 'cart',
          element: <CartLazyRoute />,
        },
        {
          path: 'checkout',
          element: <CheckoutLazyRoute />,
        },
        ...devOnlyRoutes,
        {
          path: 'terms',
          element: <TermsLazyRoute />,
        },
        {
          path: 'privacy',
          element: <PrivacyLazyRoute />,
        },
        {
          path: 'refund-policy',
          element: <RefundPolicyLazyRoute />,
        },
        {
          path: 'delivery-policy',
          element: <DeliveryPolicyLazyRoute />,
        },
        {
          path: 'about',
          element: <AboutLazyRoute />,
        },
        {
          path: 'contact',
          element: <ContactLazyRoute />,
        },
        {
          path: 'login',
          element: <LoginLazyRoute />,
        },
        {
          path: 'register',
          element: <RegisterLazyRoute />,
        },
        {
          path: 'forgot-password',
          element: <ForgotPasswordLazyRoute />,
        },
        {
          path: 'account',
          element: <AccountLayoutLazyRoute />,
          children: [
            {
              index: true,
              element: <AccountIndexLazyRoute />,
            },
            {
              path: 'profile',
              element: <ProfileLazyRoute />,
            },
            {
              path: 'orders',
              element: <OrdersLazyRoute />,
            },
            {
              path: 'orders/:id',
              element: <OrderDetailLazyRoute />,
            },
            {
              path: 'keys',
              element: <KeysLazyRoute />,
            },
            {
              path: 'support',
              element: <SupportLazyRoute />,
            },
            {
              path: 'support/:id',
              element: <TicketThreadLazyRoute />,
            },
          ],
        },
        {
          path: '*',
          element: <NotFoundLazyRoute />,
        },
      ],
    },
    {
      path: '*',
      element: <CatchAllRedirect />,
    },
  ]
}

export const router = createBrowserRouter(createStorefrontRoutes())
