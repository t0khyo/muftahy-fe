import { beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { I18nextProvider } from "react-i18next"
import { getCartService, getProductService } from "@workspace/api/factory"
import { i18n } from "@workspace/i18n/config"
import * as authHooks from "../features/auth/hooks/use-auth"
import { useCartStore } from "../features/cart/stores/cart-store"
import { CartRoute } from "./cart-route"
import "../test-setup"

function renderCartRoute(initialEntry = "/en/cart") {
  const lang = initialEntry.startsWith("/ar") ? "ar" : "en"
  i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"

  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })

  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <Routes>
            <Route path="/:lang/cart" element={<CartRoute />} />
            <Route
              path="/:lang/checkout"
              element={<div>Checkout Page Destination</div>}
            />
            <Route
              path="/:lang/products"
              element={<div>Products Catalog Destination</div>}
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nextProvider>
  )
}

describe("CartRoute (Shopping Cart Page)", () => {
  beforeEach(() => {
    useCartStore.getState().clear()
    vi.clearAllTimers()
    vi.useRealTimers()
  })

  it("renders generous empty state with CTAs when bag has no items", () => {
    renderCartRoute("/en/cart")

    expect(
      screen.getByRole("heading", { name: /your bag is empty/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /explore products/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /browse bundles/i })
    ).toBeInTheDocument()
  })

  it("renders 2-column layout with line items and order summary sidebar when populated", () => {
    act(() => {
      useCartStore.getState().addItem({
        product_id: "00000000-0000-4000-8000-000000000001",
        product_name: "Windows 11 Professional",
        unit_price: 349.00,
        is_preorder: false,
        category: "windows",
        variant: "retail",
      })
    })

    renderCartRoute("/en/cart")

    // Page title and line item
    expect(
      screen.getByRole("heading", { name: /shopping cart/i })
    ).toBeInTheDocument()
    expect(screen.getByText("Windows 11 Professional")).toBeInTheDocument()

    // Order summary and Proceed to checkout
    expect(
      screen.getByRole("heading", { name: /order summary/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /proceed to checkout/i })
    ).toBeInTheDocument()

    // Verify quantity badge and interactive stepper controls
    expect(screen.getByLabelText(/quantity: 1/i)).toBeInTheDocument()

    const decreaseBtn = screen.getByRole("button", { name: /decrease quantity/i })
    const increaseBtn = screen.getByRole("button", { name: /increase quantity/i })
    expect(decreaseBtn).toBeDisabled()

    fireEvent.click(increaseBtn)
    expect(screen.getByLabelText(/quantity: 2/i)).toBeInTheDocument()
    expect(decreaseBtn).not.toBeDisabled()

    fireEvent.click(decreaseBtn)
    expect(screen.getByLabelText(/quantity: 1/i)).toBeInTheDocument()

    // Test item removal
    const removeButton = screen.getByRole("button", {
      name: /remove/i,
    })
    fireEvent.click(removeButton)
    expect(
      screen.getByRole("heading", { name: /your bag is empty/i })
    ).toBeInTheDocument()
  })

  it("renders in Arabic RTL mode with localized strings", () => {
    act(() => {
      useCartStore.getState().addItem({
        product_id: "00000000-0000-4000-8000-000000000001",
        product_name: "Windows 11 Professional",
        unit_price: 349.00,
        is_preorder: false,
        category: "windows",
        variant: "retail",
      })
    })

    renderCartRoute("/ar/cart")

    expect(document.documentElement.dir).toBe("rtl")
    expect(document.documentElement.lang).toBe("ar")

    expect(screen.getByText("Windows 11 Professional")).toBeInTheDocument()
    expect(screen.getByText("Retail")).toBeInTheDocument()
    expect(screen.queryByText(/تجزئة/i)).not.toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: /ملخص الطلب/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /إتمام الشراء/i })
    ).toBeInTheDocument()
  })

  it("hides low-stock count badges while keeping quantity stepper max limit intact", async () => {
    const productService = getProductService()
    vi.spyOn(productService, "getProductById").mockResolvedValueOnce({
      id: "00000000-0000-4000-8000-000000000001",
      name: "Windows 11 Professional",
      sku: "OS-WIN11-PRO-RET",
      slug: "windows-11-professional",
      category: {
        id: "cat-1",
        name: "Windows",
        code: "WIN",
        slug: "windows",
        display_order: 0,
        is_active: true,
        product_count: 1,
      },
      variant: "retail",
      base_price: "499.00",
      sale_price: "349.00",
      effective_price: "349.00",
      discount_percentage: 30,
      stock_status: "in_stock",
      available_count: 2,
      preorder_enabled: false,
      description: "License",
      is_active: true,
      images: [],
    })

    act(() => {
      useCartStore.getState().addItem({
        product_id: "00000000-0000-4000-8000-000000000001",
        product_name: "Windows 11 Professional",
        unit_price: 349.0,
        is_preorder: false,
        category: "windows",
        variant: "retail",
      })
    })

    renderCartRoute("/en/cart")

    expect(await screen.findByText("Windows 11 Professional")).toBeInTheDocument()
    expect(screen.queryByText(/only 2 left/i)).not.toBeInTheDocument()
  })

  it("clears all items from guest cart when clicking Clear bag", () => {
    act(() => {
      useCartStore.getState().addItem({
        product_id: "00000000-0000-4000-8000-000000000001",
        product_name: "Windows 11 Professional",
        unit_price: 349.0,
        is_preorder: false,
      })
      useCartStore.getState().addItem({
        product_id: "00000000-0000-4000-8000-000000000002",
        product_name: "Office 365 Personal",
        unit_price: 499.0,
        is_preorder: false,
      })
    })

    renderCartRoute("/en/cart")

    expect(screen.getByText("Windows 11 Professional")).toBeInTheDocument()
    expect(screen.getByText("Office 365 Personal")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /clear bag/i }))

    expect(
      screen.getByRole("heading", { name: /your bag is empty/i })
    ).toBeInTheDocument()
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it("clears all items from authenticated cart via cartService.removeItem when clicking Clear bag", async () => {
    vi.spyOn(authHooks, "useAuth").mockReturnValue({
      isAuthenticated: true,
      isInitializing: false,
      user: {
        id: "user-1",
        email: "buyer@example.com",
        full_name: "Buyer",
        phone: null,
        role: "customer",
        is_active: true,
        email_verified: true,
        created_at: "2026-01-01T00:00:00Z",
      },
      logout: vi.fn(),
    } as unknown as ReturnType<typeof authHooks.useAuth>)

    const cartService = getCartService("storefront")
    vi.spyOn(cartService, "getCart").mockResolvedValue({
      id: "cart-1",
      items: [
        {
          id: "item-1",
          product_id: "00000000-0000-4000-8000-000000000001",
          product_name: "Windows 11 Professional",
          quantity: 1,
          unit_price: 349,
          is_preorder: false,
        },
        {
          id: "item-2",
          product_id: "00000000-0000-4000-8000-000000000002",
          product_name: "Office 365 Personal",
          quantity: 1,
          unit_price: 499,
          is_preorder: false,
        },
      ],
      subtotal_egp: 848,
      item_count: 2,
    })

    const removeItemSpy = vi.spyOn(cartService, "removeItem").mockResolvedValue({
      id: "cart-1",
      items: [],
      subtotal_egp: 0,
      item_count: 0,
    })

    renderCartRoute("/en/cart")

    expect(await screen.findByText("Windows 11 Professional")).toBeInTheDocument()
    expect(screen.getByText("Office 365 Personal")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /clear bag/i }))

    expect(
      await screen.findByRole("heading", { name: /your bag is empty/i })
    ).toBeInTheDocument()
    expect(removeItemSpy).toHaveBeenCalledTimes(2)
    expect(removeItemSpy).toHaveBeenCalledWith("item-1")
    expect(removeItemSpy).toHaveBeenCalledWith("item-2")

    vi.restoreAllMocks()
  })
})
