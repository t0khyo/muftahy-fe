import { createBrowserRouter } from 'react-router'
import { CatchAllRedirect } from './catch-all-redirect'
import { NotFoundRoute } from '../routes/not-found-route'
import { AccountIndexRoute } from '../routes/account-index-route'
import { AccountLayoutRoute } from '../routes/account-layout-route'
import { OrdersRoute } from '../routes/orders-route'
import { OrderDetailRoute } from '../routes/order-detail-route'
import { KeysRoute } from '../routes/keys-route'
import { SupportRoute } from '../routes/support-route'
import { TicketThreadRoute } from '../routes/ticket-thread-route'
import { CartRoute } from '../routes/cart-route'
import { CheckoutRoute } from '../routes/checkout-route'
import { DesignRoute } from '../routes/design-route'
import { ForgotPasswordRoute } from '../routes/forgot-password-route'
import { HomeRoute } from '../routes/home'
import { LoginRoute } from '../routes/login-route'
import { ProductDetailRoute } from '../routes/product-detail-route'
import { CategoryRoute } from '../routes/category-route'
import { ProductsRoute } from '../routes/products-route'
import { ProfileRoute } from '../routes/profile-route'
import { RegisterRoute } from '../routes/register-route'
import { SearchRoute } from '../routes/search-route'
import { RootLayout } from './root-layout'
import {
  AboutLazyRoute,
  ContactLazyRoute,
  DeliveryPolicyLazyRoute,
  PrivacyLazyRoute,
  RefundPolicyLazyRoute,
  TermsLazyRoute,
} from './static-page-routes'

export const router = createBrowserRouter([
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
        element: <ProductsRoute />,
      },
      {
        path: 'products/:slug',
        element: <ProductDetailRoute />,
      },
      {
        path: 'categories/:slug',
        element: <CategoryRoute />,
      },
      {
        path: 'search',
        element: <SearchRoute />,
      },
      {
        path: 'cart',
        element: <CartRoute />,
      },
      {
        path: 'checkout',
        element: <CheckoutRoute />,
      },
      {
        path: 'design',
        element: <DesignRoute />,
      },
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
        element: <LoginRoute />,
      },
      {
        path: 'register',
        element: <RegisterRoute />,
      },
      {
        path: 'forgot-password',
        element: <ForgotPasswordRoute />,
      },
      {
        path: 'account',
        element: <AccountLayoutRoute />,
        children: [
          {
            index: true,
            element: <AccountIndexRoute />,
          },
          {
            path: 'profile',
            element: <ProfileRoute />,
          },
          {
            path: 'orders',
            element: <OrdersRoute />,
          },
          {
            path: 'orders/:id',
            element: <OrderDetailRoute />,
          },
          {
            path: 'keys',
            element: <KeysRoute />,
          },
          {
            path: 'support',
            element: <SupportRoute />,
          },
          {
            path: 'support/:id',
            element: <TicketThreadRoute />,
          },
        ],
      },
      {
        path: '*',
        element: <NotFoundRoute />,
      },
    ],
  },
  {
    path: '*',
    element: <CatchAllRedirect />,
  },
])
