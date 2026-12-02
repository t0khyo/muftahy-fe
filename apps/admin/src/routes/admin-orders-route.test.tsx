import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '@workspace/i18n/config'
import * as apiFactory from '@workspace/api/factory'
import type { AdminOrderService } from '@workspace/api/services/admin-order-service'
import type { OrderResponse } from '@workspace/domain/schemas/order'
import { createAdminQueryClient } from '../app/query-client'
import * as useAdminAuthModule from '../features/auth/hooks/use-admin-auth'
import { AdminOrdersRoute } from './admin-orders-route'

function makeOrder(
  id: string,
  refCode: string,
  items: OrderResponse['items']
): OrderResponse {
  return {
    id,
    reference_code: refCode,
    status: 'approved',
    subtotal_egp: 250,
    discount_total_egp: 0,
    total_egp: 250,
    payment_method: 'instapay',
    payment_instructions: {
      vodafone_cash_number: '',
      instapay_ipa: '',
      reference_code: refCode,
    },
    payment_deadline: null,
    review_deadline: null,
    wrong_amount_attempts: 0,
    rejection_reason: null,
    items,
    payment_attempts: [],
    created_at: '2026-11-21T07:53:41Z',
  }
}

describe('AdminOrdersRoute preorder awaiting keys tab', () => {
  let testQueryClient: QueryClient

  beforeEach(() => {
    vi.restoreAllMocks()
    testQueryClient = createAdminQueryClient()

    vi.spyOn(useAdminAuthModule, 'useAdminAuth').mockReturnValue({
      user: {
        id: 'usr-1',
        email: 'admin1@souqmuftah.com',
        display_name: 'Lead Admin',
        role: 'admin',
        is_active: true,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
      role: 'admin',
      isAuthenticated: true,
      isLoading: false,
      isInitializing: false,
      login: vi.fn(),
      mfaChallenge: null,
      setupAdminMfaEnrollment: vi.fn(),
      confirmAdminMfaEnrollment: vi.fn(),
      verifyAdminMfa: vi.fn(),
      clearMfaChallenge: vi.fn(),
      logout: vi.fn(),
      refreshProfile: vi.fn(),
    })
  })

  it('filters Awaiting Keys tab to approved orders with unfulfilled non-refunded preorders', async () => {
    const waitingOrder = makeOrder('ord-waiting', 'SM-WAIT', [
      {
        id: 'item-1',
        product_id: 'prod-1',
        product_name: 'Windows 11 Pro',
        unit_price_egp: 250,
        discount_amount_egp: 0,
        final_price_egp: 250,
        is_preorder: true,
        key_serial: null,
        is_refunded: false,
        replacement_entitlement_used: false,
      },
    ])
    const fulfilledPreorder = makeOrder('ord-done', 'SM-DONE', [
      {
        id: 'item-2',
        product_id: 'prod-1',
        product_name: 'Windows 11 Pro',
        unit_price_egp: 250,
        discount_amount_egp: 0,
        final_price_egp: 250,
        is_preorder: true,
        key_serial: 'XXXXX-YYYYY-ZZZZZ',
        is_refunded: false,
        replacement_entitlement_used: false,
      },
    ])

    const getOrders = vi.fn().mockResolvedValue({
      items: [waitingOrder, fulfilledPreorder],
      total: 2,
    })

    vi.spyOn(apiFactory, 'getAdminOrderService').mockReturnValue({
      getOrders,
      getPendingOrders: vi.fn().mockResolvedValue([]),
    } as unknown as AdminOrderService)

    render(
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={testQueryClient}>
          <MemoryRouter initialEntries={['/en/orders']}>
            <Routes>
              <Route path="/:lang/orders" element={<AdminOrdersRoute />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </I18nextProvider>
    )

    expect(await screen.findByText('SM-WAIT')).toBeInTheDocument()
    expect(screen.getByText('SM-DONE')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: /awaiting keys/i }))

    await waitFor(() => {
      expect(getOrders).toHaveBeenCalledWith({ status: 'approved', limit: 50 })
    })

    expect(await screen.findByText('SM-WAIT')).toBeInTheDocument()
    expect(screen.queryByText('SM-DONE')).not.toBeInTheDocument()
    expect(screen.getByText(/1 awaiting key/i)).toBeInTheDocument()
  })
})

