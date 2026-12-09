import { describe, expect, it, vi } from 'vitest'
import { NativeFetchClient } from './fetch-client'
import { HttpAuthAdapter } from './http-auth-adapter'
import { TokenStorage } from './token-storage'

describe('HttpAuthAdapter', () => {
  const mockTokenResponse = {
    access_token: 'access-token-123',
    token_type: 'bearer' as const,
    expires_in: 900,
  }

  it('calls POST /auth/login with credentials: include', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => mockTokenResponse,
    })

    const client = new NativeFetchClient({
      baseURL: 'http://localhost:8000/api/v1',
      fetchFn: mockFetch as unknown as typeof fetch,
    })
    const adapter = new HttpAuthAdapter(client)

    const res = await adapter.login({
      email: 'customer@example.com',
      password: 'StrongPassword123',
    })

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          email: 'customer@example.com',
          password: 'StrongPassword123',
        }),
      }),
    )
    expect(res.access_token).toBe('access-token-123')
  })

  it('fetches Google OAuth state with credentials: include', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ state: 'oauth-csrf-state-123' }),
    })

    const client = new NativeFetchClient({
      baseURL: 'http://localhost:8000/api/v1',
      fetchFn: mockFetch as unknown as typeof fetch,
    })
    const adapter = new HttpAuthAdapter(client)

    const res = await adapter.requestGoogleState()
    expect(res.state).toBe('oauth-csrf-state-123')
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/auth/login/google/state',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }),
    )
  })

  it('calls cookie-backed POST /auth/refresh and /auth/logout with X-Requested-With header', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockTokenResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ status: 'success', message: 'Logged out successfully' }),
      })

    const client = new NativeFetchClient({
      baseURL: 'http://localhost:8000/api/v1',
      fetchFn: mockFetch as unknown as typeof fetch,
    })
    const adapter = new HttpAuthAdapter(client)

    const refreshed = await adapter.refreshToken()
    expect(refreshed.access_token).toBe('access-token-123')
    const refreshCall = mockFetch.mock.calls[0]
    expect(refreshCall[0]).toBe('http://localhost:8000/api/v1/auth/refresh')
    expect(refreshCall[1].credentials).toBe('include')
    expect((refreshCall[1].headers as Headers).get('X-Requested-With')).toBe('XMLHttpRequest')
    expect(refreshCall[1].body).toBeUndefined()

    const loggedOut = await adapter.logout()
    expect(loggedOut.message).toBe('Logged out successfully')
    const logoutCall = mockFetch.mock.calls[1]
    expect(logoutCall[0]).toBe('http://localhost:8000/api/v1/auth/logout')
    expect(logoutCall[1].credentials).toBe('include')
    expect((logoutCall[1].headers as Headers).get('X-Requested-With')).toBe('XMLHttpRequest')
  })

  it('calls admin MFA login, enroll, verify, refresh, and logout endpoints', async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          mfa_required: false,
          mfa_enrollment_required: true,
          challenge_token: 'chal-1',
          expires_in: 300,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          otpauth_uri: 'otpauth://totp/Souq%20Muftah:a@b.com?secret=BASE32',
          secret: 'BASE32',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockTokenResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockTokenResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => mockTokenResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ status: 'success', message: 'Logged out' }),
      })

    const client = new NativeFetchClient({
      baseURL: 'http://localhost:8000/api/v1',
      fetchFn: mockFetch as unknown as typeof fetch,
    })
    const adapter = new HttpAuthAdapter(client)

    const challenge = await adapter.adminLogin({ email: 'admin@example.com', password: 'pw' })
    expect(challenge.mfa_enrollment_required).toBe(true)

    const setup = await adapter.setupAdminMfaEnrollment({ challenge_token: 'chal-1' })
    expect(setup.secret).toBe('BASE32')

    const enrolled = await adapter.confirmAdminMfaEnrollment({ challenge_token: 'chal-1', code: '123456' })
    expect(enrolled.access_token).toBe('access-token-123')

    const verified = await adapter.verifyAdminMfa({ challenge_token: 'chal-2', code: '654321' })
    expect(verified.access_token).toBe('access-token-123')

    const refreshed = await adapter.adminRefreshToken()
    expect(refreshed.access_token).toBe('access-token-123')
    expect(mockFetch.mock.calls[4][0]).toBe('http://localhost:8000/api/v1/auth/admin/refresh')

    const loggedOut = await adapter.adminLogout()
    expect(loggedOut.status).toBe('success')
    expect(mockFetch.mock.calls[5][0]).toBe('http://localhost:8000/api/v1/auth/admin/logout')
  })

  it('calls POST /auth/admin/password/reset with bearer token and skipRefreshIfAuthenticated', async () => {
    const tokenStorage = new TokenStorage('muftahy_admin_', 'admin')
    tokenStorage.setTokens({ access_token: 'active-admin-token', expires_in: 900 })

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ status: 'success', message: 'Admin password updated' }),
    })

    const client = new NativeFetchClient({
      baseURL: 'http://localhost:8000/api/v1',
      tokenStorage,
      fetchFn: mockFetch as unknown as typeof fetch,
    })
    const adapter = new HttpAuthAdapter(client)

    const res = await adapter.adminPasswordReset({
      current_password: 'OldPassword123!',
      new_password: 'NewStrongPassword123!',
      totp_code: '654321',
    })

    expect(res.status).toBe('success')
    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(mockFetch.mock.calls[0][0]).toBe('http://localhost:8000/api/v1/auth/admin/password/reset')
    const init = mockFetch.mock.calls[0][1] as RequestInit
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer active-admin-token')
  })
})
