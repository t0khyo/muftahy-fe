import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCartService } from '@workspace/api/factory'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import type { CartCheckoutRequest, CartResponse } from '@workspace/domain/schemas/cart'
import type { ProductVariant } from '@workspace/domain/schemas/product'
import { i18n } from '@workspace/i18n/config'
import { toast } from '@workspace/ui/components/sonner'
import { track, type AnalyticsItem } from '../../../lib/analytics'
import { useAuth } from '../../auth/hooks/use-auth'
import { MAX_CART_ITEM_QUANTITY, useCartStore } from '../stores/cart-store'

export const CART_QUERY_KEY = ['cart'] as const

function recalculateCartTotals(
  cart: CartResponse,
  items: CartResponse['items'],
): CartResponse {
  const subtotal_egp = items.reduce(
    (acc, item) => acc + Number(item.unit_price) * item.quantity,
    0,
  )
  const item_count = items.reduce((acc, item) => acc + item.quantity, 0)
  return {
    ...cart,
    items,
    subtotal_egp,
    item_count,
  }
}

function mergeCartPreservingOrder(
  currentCart: CartResponse | undefined,
  serverCart: CartResponse,
): CartResponse {
  if (!currentCart || currentCart.items.length === 0) {
    return serverCart
  }

  const serverById = new Map(serverCart.items.map((item) => [item.id, item]))
  const orderedItems = currentCart.items
    .map((item) => serverById.get(item.id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))

  const seenIds = new Set(orderedItems.map((item) => item.id))
  for (const item of serverCart.items) {
    if (!seenIds.has(item.id)) {
      orderedItems.push(item)
    }
  }

  return {
    ...serverCart,
    items: orderedItems,
  }
}

export interface UnifiedCartItem {
  id: string
  product_id: string
  product_name: string
  quantity: number
  is_preorder: boolean
  unit_price: number
  category?: string
  variant?: ProductVariant | null
  coverImage?: string
  slug?: string
  name?: string | { en: string; ar: string }
}

export interface UnifiedCart {
  items: UnifiedCartItem[]
  subtotal_egp: number
  item_count: number
  isLoading: boolean
  isError: boolean
}

export function useCart(): UnifiedCart {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const guestItems = useCartStore((s) => s.items)
  const syncGuestCart = useCartStore((s) => s.syncGuestCart)

  useEffect(() => {
    if (isAuthenticated && guestItems.length > 0) {
      syncGuestCart(cartService).then(({ synced }) => {
        if (synced > 0) {
          queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
        }
      })
    }
  }, [isAuthenticated, guestItems.length, syncGuestCart, cartService, queryClient])

  const cartQuery = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: () => cartService.getCart(),
    enabled: isAuthenticated,
  })

  if (isAuthenticated) {
    const data = cartQuery.data
    return {
      items: (data?.items ?? []).map((item) => ({
        ...item,
        coverImage: item.thumbnail_url ?? undefined,
        slug: item.slug,
      })),
      subtotal_egp: data?.subtotal_egp ?? 0,
      item_count: data?.item_count ?? 0,
      isLoading: cartQuery.isLoading,
      isError: cartQuery.isError,
    }
  }

  const subtotal = guestItems.reduce((acc, i) => acc + i.unit_price * i.quantity, 0)
  const count = guestItems.reduce((acc, i) => acc + i.quantity, 0)

  return {
    items: guestItems.map((i) => ({
      id: i.id,
      product_id: i.product_id,
      product_name: i.product_name,
      quantity: i.quantity,
      is_preorder: i.is_preorder,
      unit_price: i.unit_price,
      category: i.category,
      variant: i.variant,
      coverImage: i.coverImage,
      slug: i.slug,
      name: i.name,
    })),
    subtotal_egp: subtotal,
    item_count: count,
    isLoading: false,
    isError: false,
  }
}

export function useAddToCart() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const addGuestItem = useCartStore((s) => s.addItem)

  return useMutation({
    onMutate: ({
      productId,
      quantity = 1,
      productName,
      unitPrice,
      isPreorder = false,
      slug,
      coverImage,
      category,
      variant,
    }: {
      productId: string
      quantity?: number
      productName?: string
      unitPrice?: number
      isPreorder?: boolean
      slug?: string
      coverImage?: string
      category?: string
      variant?: ProductVariant | null
    }) => {
      if (!isAuthenticated) {
        addGuestItem({
          product_id: productId,
          product_name: productName,
          quantity,
          unit_price: unitPrice,
          is_preorder: isPreorder,
          slug,
          coverImage,
          category,
          variant: variant ?? undefined,
        })
      }
    },
    mutationFn: async ({
      productId,
      quantity = 1,
    }: {
      productId: string
      quantity?: number
      productName?: string
      unitPrice?: number
      isPreorder?: boolean
      slug?: string
      coverImage?: string
      category?: string
      variant?: ProductVariant | null
    }) => {
      if (isAuthenticated) {
        return cartService.addItem(productId, quantity)
      }
      return null
    },
    onSuccess: (updatedCart, vars) => {
      if (isAuthenticated) {
        if (updatedCart) {
          queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, (currentCart) =>
            mergeCartPreservingOrder(currentCart, updatedCart),
          )
        } else {
          queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
        }
      }

      const unitPrice = Number(vars.unitPrice ?? 0)
      const quantity = vars.quantity ?? 1
      track('add_to_cart', {
        currency: 'EGP',
        value: (unitPrice * quantity).toFixed(2),
        items: [
          {
            item_id: vars.productId,
            item_name: vars.productName ?? vars.productId,
            item_category: vars.category,
            price: unitPrice.toFixed(2),
            quantity,
          },
        ],
      })
    },
    onError: (err, vars) => {
      if (err instanceof ApiClientError && err.status === 422) {
        toast.error(i18n.t('cart:quantityLimitExceeded'))
        useCartStore.getState().updateQuantity(vars.productId, MAX_CART_ITEM_QUANTITY)
        if (isAuthenticated) {
          const currentCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY)
          if (currentCart) {
            const clampedItems = currentCart.items.map((item) =>
              item.product_id === vars.productId
                ? { ...item, quantity: Math.min(MAX_CART_ITEM_QUANTITY, item.quantity) }
                : item,
            )
            queryClient.setQueryData<CartResponse>(
              CART_QUERY_KEY,
              recalculateCartTotals(currentCart, clampedItems),
            )
          }
        }
      }
    },
  })
}

export function useUpdateCartItemQuantity() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const updateGuestQuantity = useCartStore((s) => s.updateQuantity)
  const latestSeqByItemRef = useRef<Map<string, number>>(new Map())

  return useMutation({
    onMutate: async ({
      itemId,
      quantity,
      maxStock,
    }: {
      itemId: string
      quantity: number
      maxStock?: number
    }) => {
      const nextQty = Math.min(MAX_CART_ITEM_QUANTITY, Math.max(1, quantity))
      if (!isAuthenticated) {
        updateGuestQuantity(itemId, nextQty, maxStock)
        return { previousCart: undefined, seq: undefined }
      }

      const seq = (latestSeqByItemRef.current.get(itemId) ?? 0) + 1
      latestSeqByItemRef.current.set(itemId, seq)

      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
      const previousCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY)

      if (previousCart) {
        const nextItems = previousCart.items.map((item) =>
          item.id === itemId ? { ...item, quantity: nextQty } : item,
        )
        queryClient.setQueryData<CartResponse>(
          CART_QUERY_KEY,
          recalculateCartTotals(previousCart, nextItems),
        )
      }

      return { previousCart, seq }
    },
    mutationFn: async ({
      itemId,
      quantity,
    }: {
      itemId: string
      quantity: number
      maxStock?: number
    }) => {
      if (isAuthenticated) {
        return cartService.updateItemQuantity(itemId, Math.max(1, quantity))
      }
      return null
    },
    onSuccess: (updatedCart, vars, context) => {
      if (!isAuthenticated || !updatedCart) return
      if (
        context?.seq !== undefined &&
        latestSeqByItemRef.current.get(vars.itemId) !== context.seq
      ) {
        return
      }
      queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, (currentCart) =>
        mergeCartPreservingOrder(currentCart, updatedCart),
      )
    },
    onError: (err, vars, context) => {
      if (!isAuthenticated) return
      if (
        context?.seq !== undefined &&
        latestSeqByItemRef.current.get(vars.itemId) !== context.seq
      ) {
        return
      }
      if (err instanceof ApiClientError && err.status === 422) {
        toast.error(i18n.t('cart:quantityLimitExceeded'))
        const currentCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY)
        if (currentCart) {
          const clampedItems = currentCart.items.map((item) =>
            item.id === vars.itemId ? { ...item, quantity: MAX_CART_ITEM_QUANTITY } : item,
          )
          queryClient.setQueryData<CartResponse>(
            CART_QUERY_KEY,
            recalculateCartTotals(currentCart, clampedItems),
          )
        }
        return
      }
      if (context?.previousCart) {
        queryClient.setQueryData(CART_QUERY_KEY, context.previousCart)
      }
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
    },
  })
}

export function useRemoveCartItem() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const removeGuestItem = useCartStore((s) => s.removeItem)

  return useMutation({
    onMutate: async (itemId: string) => {
      if (!isAuthenticated) {
        const guestTarget = useCartStore
          .getState()
          .items.find((item) => item.id === itemId || item.product_id === itemId)
        const removedSnapshot: { item: AnalyticsItem; total: string } | undefined = guestTarget
          ? {
              item: {
                item_id: guestTarget.product_id,
                item_name: guestTarget.product_name,
                item_category: guestTarget.category,
                price: Number(guestTarget.unit_price).toFixed(2),
                quantity: guestTarget.quantity,
              },
              total: (Number(guestTarget.unit_price) * guestTarget.quantity).toFixed(2),
            }
          : undefined
        removeGuestItem(itemId)
        return { previousCart: undefined, removedSnapshot }
      }

      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
      const previousCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY)
      const serverTarget = previousCart?.items.find(
        (item) => item.id === itemId || item.product_id === itemId,
      )
      const removedSnapshot: { item: AnalyticsItem; total: string } | undefined = serverTarget
        ? {
            item: {
              item_id: serverTarget.product_id,
              item_name: serverTarget.product_name,
              price: Number(serverTarget.unit_price).toFixed(2),
              quantity: serverTarget.quantity,
            },
            total: (Number(serverTarget.unit_price) * serverTarget.quantity).toFixed(2),
          }
        : undefined

      if (previousCart) {
        const nextItems = previousCart.items.filter(
          (item) => item.id !== itemId && item.product_id !== itemId,
        )
        queryClient.setQueryData<CartResponse>(
          CART_QUERY_KEY,
          recalculateCartTotals(previousCart, nextItems),
        )
      }

      return { previousCart, removedSnapshot }
    },
    mutationFn: async (itemId: string) => {
      if (isAuthenticated) {
        return cartService.removeItem(itemId)
      }
      return null
    },
    onSuccess: (updatedCart, _itemId, context) => {
      if (isAuthenticated) {
        if (updatedCart) {
          queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, (currentCart) =>
            mergeCartPreservingOrder(currentCart, updatedCart),
          )
        } else {
          queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
        }
      }

      if (context?.removedSnapshot) {
        track('remove_from_cart', {
          currency: 'EGP',
          value: context.removedSnapshot.total,
          items: [context.removedSnapshot.item],
        })
      }
    },
    onError: (_err, _itemId, context) => {
      if (isAuthenticated) {
        if (context?.previousCart) {
          queryClient.setQueryData(CART_QUERY_KEY, context.previousCart)
        }
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
      }
    },
  })
}

export function useClearCart() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const clearGuest = useCartStore((s) => s.clear)

  return useMutation({
    onMutate: async () => {
      clearGuest()
      if (!isAuthenticated) {
        return { previousCart: undefined }
      }

      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY })
      const previousCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY)

      if (previousCart) {
        queryClient.setQueryData<CartResponse>(
          CART_QUERY_KEY,
          recalculateCartTotals(previousCart, []),
        )
      }

      return { previousCart }
    },
    mutationFn: async (itemIds: string[]) => {
      if (!isAuthenticated || itemIds.length === 0) {
        return null
      }
      const results = await Promise.all(itemIds.map((id) => cartService.removeItem(id)))
      return results[results.length - 1] ?? null
    },
    onSuccess: (updatedCart) => {
      if (isAuthenticated) {
        if (updatedCart) {
          queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, updatedCart)
        } else {
          queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
        }
      }
    },
    onError: (_err, _itemIds, context) => {
      if (isAuthenticated) {
        if (context?.previousCart) {
          queryClient.setQueryData(CART_QUERY_KEY, context.previousCart)
        }
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
      }
    },
  })
}

export function useApplyPromoCode() {
  const cartService = getCartService('storefront')
  return useMutation({
    mutationFn: (promoCode: string) => cartService.validatePromo(promoCode),
  })
}

export function useCheckout() {
  const queryClient = useQueryClient()
  const cartService = getCartService('storefront')
  const clearGuest = useCartStore((s) => s.clear)

  return useMutation({
    mutationFn: (payload?: CartCheckoutRequest) => cartService.checkout(payload),
    onSuccess: () => {
      clearGuest()
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY })
    },
  })
}
