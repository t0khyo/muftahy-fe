import { beforeEach, describe, expect, it, vi } from 'vitest'
import { parseJwtPayload, TokenStorage } from './token-storage'

// Helper to create unverified mock JWT tokens
function createMockJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${header}.${body}.signature`
}

describe('parseJwtPayload', () => {
  it('parses valid base64url payloads', () => {
    const token = createMockJwt({ sub: 'user-123', aud: 'customer', exp: 1999999999 })
    const payload = parseJwtPayload(token)
    expect(payload).not.toBeNull()
    expect(payload?.sub).toBe('user-123')
    expect(payload?.aud).toBe('customer')
  })

  it('returns null for malformed tokens', () => {
    expect(parseJwtPayload('invalid')).toBeNull()
    expect(parseJwtPayload('header.invalid-base64-json.sig')).toBeNull()
  })
})

describe('TokenStorage (in-memory + BroadcastChannel)', () => {
  let storageSetItemSpy: ReturnType<typeof vi.fn>

  beforeEach(() => {
    storageSetItemSpy = vi.fn()
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(),
      setItem: storageSetItemSpy,
      removeItem: vi.fn(),
      clear: vi.fn(),
    })
  })

  it('stores access tokens strictly in memory without writing to localStorage', () => {
    const storefront = new TokenStorage('muftahy_storefront_', 'customer')
    const admin = new TokenStorage('muftahy_admin_', 'admin')

    const sfJwt = createMockJwt({ aud: 'customer', exp: Math.floor(Date.now() / 1000) + 900 })
    const adminJwt = createMockJwt({ aud: 'admin', exp: Math.floor(Date.now() / 1000) + 900 })

    storefront.setTokens({ access_token: sfJwt, expires_in: 900 })
    admin.setTokens({ access_token: adminJwt, expires_in: 900 })

    expect(storefront.getAccessToken()).toBe(sfJwt)
    expect(admin.getAccessToken()).toBe(adminJwt)
    expect(storageSetItemSpy).not.toHaveBeenCalled()
  })

  it('returns null once access token expires', () => {
    const storage = new TokenStorage('muftahy_storefront_', 'customer')
    const expiredToken = createMockJwt({
      aud: 'customer',
      exp: Math.floor(Date.now() / 1000) - 600,
    })

    storage.setTokens({ access_token: expiredToken })
    expect(storage.getAccessToken()).toBeNull()
    expect(storage.hasValidToken()).toBe(false)
  })

  it('rejects tokens when audience mismatches expectedAudience', () => {
    const adminStorage = new TokenStorage('muftahy_admin_', 'admin')
    const customerToken = createMockJwt({
      aud: 'customer',
      exp: Math.floor(Date.now() / 1000) + 900,
    })

    adminStorage.setTokens({ access_token: customerToken })
    expect(adminStorage.getAccessToken()).toBeNull()
    expect(adminStorage.hasValidToken()).toBe(false)
  })

  it('notifies subscribers on setTokens, clearTokens, and BroadcastChannel events', () => {
    const listeners: Array<(event: MessageEvent) => void> = []
    const postMessageSpy = vi.fn()

    class MockBroadcastChannel {
      onmessage: ((event: MessageEvent) => void) | null = null
      constructor(_name: string) {
        listeners.push((event: MessageEvent) => {
          this.onmessage?.(event)
        })
      }
      postMessage = postMessageSpy
    }

    vi.stubGlobal('BroadcastChannel', MockBroadcastChannel)

    const storage = new TokenStorage('muftahy_storefront_', 'customer')
    const seen: Array<string | null> = []
    const unsub = storage.onTokensChanged(({ accessToken }) => {
      seen.push(accessToken)
    })

    const jwt1 = createMockJwt({ aud: 'customer', exp: Math.floor(Date.now() / 1000) + 900 })
    storage.setTokens({ access_token: jwt1, expires_in: 900 })
    expect(postMessageSpy).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'TOKEN_UPDATE', accessToken: jwt1 }),
    )

    // Simulate incoming cross-tab LOGOUT broadcast
    const receiver = listeners[listeners.length - 1]
    receiver?.({ data: { type: 'LOGOUT', accessToken: null, expiresAt: null } } as MessageEvent)
    expect(storage.getAccessToken()).toBeNull()
    expect(seen).toEqual([jwt1, null])

    unsub()
    vi.unstubAllGlobals()
  })
})
