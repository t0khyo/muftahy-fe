import * as React from 'react'
import { renderHook, act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAuthService, getTokenStorage, getUserService } from '@workspace/api/factory'
import { AuthProvider } from '../context/auth-provider'
import { useAuth } from './use-auth'

describe('useAuth hook', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    getTokenStorage('storefront').clearTokens({ broadcast: false })
  })

  it('returns unauthenticated default state when rendered outside AuthProvider', () => {
    const { result } = renderHook(() => useAuth())
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('provides unauthenticated state when silent cookie refresh fails on mount', async () => {
    const authService = getAuthService('storefront')
    vi.spyOn(authService, 'refreshToken').mockRejectedValue(new Error('No session cookie'))

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('authenticates user on login and clears in-memory tokens on logout', async () => {
    const authService = getAuthService('storefront')
    const userService = getUserService('storefront')
    vi.spyOn(authService, 'refreshToken').mockRejectedValue(new Error('No session cookie'))
    vi.spyOn(authService, 'login').mockResolvedValue({
      access_token: 'mock-access',
      token_type: 'bearer',
      expires_in: 3600,
    })
    vi.spyOn(userService, 'getProfile').mockResolvedValue({
      id: '123',
      email: 'customer@example.com',
      full_name: 'Customer Test',
      is_active: true,
      created_at: '2026-01-01T00:00:00Z',
      phone: null,
    })
    const logoutSpy = vi.spyOn(authService, 'logout').mockResolvedValue({
      status: 'success',
      message: 'Logged out successfully',
    })

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.login({
        email: 'customer@example.com',
        password: 'SecurePassword123!',
      })
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('customer@example.com')

    await act(async () => {
      await result.current.logout()
    })

    expect(logoutSpy).toHaveBeenCalledTimes(1)
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
  })

  it('hydrates profile via silent cookie refresh on cold mount', async () => {
    const authService = getAuthService('storefront')
    const userService = getUserService('storefront')
    const refreshSpy = vi.spyOn(authService, 'refreshToken').mockResolvedValue({
      access_token: 'refreshed-access',
      token_type: 'bearer',
      expires_in: 900,
    })
    const getProfileSpy = vi.spyOn(userService, 'getProfile').mockResolvedValue({
      id: '123',
      email: 'hydrated@example.com',
      full_name: 'Hydrated User',
      is_active: true,
      created_at: '2026-01-01T00:00:00Z',
      phone: null,
    })

    const wrapper = ({ children }: { children: React.ReactNode }) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(refreshSpy).toHaveBeenCalledTimes(1)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('hydrated@example.com')
    expect(getProfileSpy).toHaveBeenCalledTimes(1)
  })
})
