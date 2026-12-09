import * as React from 'react'
import { renderHook, act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminAuthProvider } from '../context/admin-auth-provider'
import { useAdminAuth } from './use-admin-auth'
import * as apiFactory from '@workspace/api/factory'
import type { AuthService } from '@workspace/api/services/auth-service'
import type { AdminProfileService } from '@workspace/api/services/admin-profile-service'

// Valid JWT payload for testing: { sub: 'usr-1', role: 'admin', aud: 'admin' }
const MOCK_ADMIN_ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3ItMSIsInJvbGUiOiJhZG1pbiIsImF1ZCI6ImFkbWluIn0.mock_signature'

const MOCK_ADMIN_PROFILE = {
  id: 'usr-1',
  email: 'admin1@souqmuftah.com',
  display_name: 'Lead Admin',
  role: 'admin' as const,
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
}

function createMockAuthService(overrides: Partial<Record<keyof AuthService, unknown>> = {}) {
  return {
    login: vi.fn(),
    adminLogin: vi.fn().mockResolvedValue({
      mfa_required: true,
      mfa_enrollment_required: false,
      challenge_token: 'chal-1',
      expires_in: 300,
    }),
    setupAdminMfaEnrollment: vi.fn().mockResolvedValue({
      secret: 'JBSWY3DPEHPK3PXP',
      otpauth_uri: 'otpauth://totp/SouqMuftah:admin1@souqmuftah.com?secret=JBSWY3DPEHPK3PXP',
    }),
    confirmAdminMfaEnrollment: vi.fn().mockResolvedValue({
      access_token: MOCK_ADMIN_ACCESS_TOKEN,
      token_type: 'bearer',
    }),
    verifyAdminMfa: vi.fn().mockResolvedValue({
      access_token: MOCK_ADMIN_ACCESS_TOKEN,
      token_type: 'bearer',
    }),
    register: vi.fn(),
    refreshToken: vi.fn(),
    adminRefreshToken: vi.fn().mockRejectedValue(new Error('No active session')),
    logout: vi.fn(),
    adminLogout: vi.fn().mockResolvedValue(undefined),
    adminPasswordReset: vi.fn(),
    requestGoogleState: vi.fn(),
    googleLogin: vi.fn(),
    verifyEmail: vi.fn(),
    resendOtp: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
    ...overrides,
  } as unknown as AuthService
}

function createMockAdminProfileService(overrides: Partial<Record<keyof AdminProfileService, unknown>> = {}) {
  return {
    getMyProfile: vi.fn().mockResolvedValue(MOCK_ADMIN_PROFILE),
    updateMyProfile: vi.fn(),
    listAdmins: vi.fn().mockResolvedValue([]),
    ...overrides,
  } as unknown as AdminProfileService
}

describe('useAdminAuth hook', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    apiFactory.getTokenStorage('admin').clearTokens({ broadcast: false })
  })

  it('returns unauthenticated default state when rendered outside AdminAuthProvider', () => {
    const { result } = renderHook(() => useAdminAuth())
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.role).toBeNull()
    expect(result.current.mfaChallenge).toBeNull()
  })

  it('provides default unauthenticated state when silent cookie refresh has no session', async () => {
    vi.spyOn(apiFactory, 'getAuthService').mockReturnValue(createMockAuthService())
    vi.spyOn(apiFactory, 'getAdminProfileService').mockReturnValue(createMockAdminProfileService())

    const wrapper = ({ children }: { children: React.ReactNode }) => <AdminAuthProvider>{children}</AdminAuthProvider>
    const { result } = renderHook(() => useAdminAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isInitializing).toBe(false)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.role).toBeNull()
  })

  it('hydrates admin session silently via HttpOnly refresh cookie on mount', async () => {
    const mockAuthService = createMockAuthService({
      adminRefreshToken: vi.fn().mockResolvedValue({
        access_token: MOCK_ADMIN_ACCESS_TOKEN,
        token_type: 'bearer',
      }),
    })
    const mockAdminProfileService = createMockAdminProfileService()

    vi.spyOn(apiFactory, 'getAuthService').mockReturnValue(mockAuthService)
    vi.spyOn(apiFactory, 'getAdminProfileService').mockReturnValue(mockAdminProfileService)

    const wrapper = ({ children }: { children: React.ReactNode }) => <AdminAuthProvider>{children}</AdminAuthProvider>
    const { result } = renderHook(() => useAdminAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isInitializing).toBe(false)
    })

    expect(mockAuthService.adminRefreshToken).toHaveBeenCalledTimes(1)
    expect(mockAdminProfileService.getMyProfile).toHaveBeenCalledTimes(1)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.role).toBe('admin')
    expect(result.current.user?.email).toBe('admin1@souqmuftah.com')
  })

  it('completes login -> MFA verification and clears session via adminLogout', async () => {
    const mockAuthService = createMockAuthService()
    const mockAdminProfileService = createMockAdminProfileService()

    vi.spyOn(apiFactory, 'getAuthService').mockReturnValue(mockAuthService)
    vi.spyOn(apiFactory, 'getAdminProfileService').mockReturnValue(mockAdminProfileService)

    const wrapper = ({ children }: { children: React.ReactNode }) => <AdminAuthProvider>{children}</AdminAuthProvider>
    const { result } = renderHook(() => useAdminAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isInitializing).toBe(false)
    })

    await act(async () => {
      const challenge = await result.current.login({
        email: 'admin1@souqmuftah.com',
        password: 'change-me-immediately-1',
      })
      expect(challenge.mfa_required).toBe(true)
      expect(challenge.challenge_token).toBe('chal-1')
    })

    expect(result.current.mfaChallenge?.challenge_token).toBe('chal-1')
    expect(result.current.isAuthenticated).toBe(false)

    await act(async () => {
      await result.current.verifyAdminMfa({
        challenge_token: 'chal-1',
        code: '123456',
      })
    })

    expect(mockAuthService.verifyAdminMfa).toHaveBeenCalledWith({
      challenge_token: 'chal-1',
      code: '123456',
    })
    expect(result.current.mfaChallenge).toBeNull()
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.role).toBe('admin')
    expect(result.current.user?.email).toBe('admin1@souqmuftah.com')

    await act(async () => {
      await result.current.logout()
    })

    expect(mockAuthService.adminLogout).toHaveBeenCalledTimes(1)
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.role).toBeNull()
    expect(result.current.user).toBeNull()
  })

  it('supports first-login MFA enrollment setup and confirmation', async () => {
    const mockAuthService = createMockAuthService({
      adminLogin: vi.fn().mockResolvedValue({
        mfa_required: true,
        mfa_enrollment_required: true,
        challenge_token: 'chal-enroll',
        expires_in: 300,
      }),
    })
    const mockAdminProfileService = createMockAdminProfileService()

    vi.spyOn(apiFactory, 'getAuthService').mockReturnValue(mockAuthService)
    vi.spyOn(apiFactory, 'getAdminProfileService').mockReturnValue(mockAdminProfileService)

    const wrapper = ({ children }: { children: React.ReactNode }) => <AdminAuthProvider>{children}</AdminAuthProvider>
    const { result } = renderHook(() => useAdminAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isInitializing).toBe(false)
    })

    await act(async () => {
      await result.current.login({
        email: 'admin1@souqmuftah.com',
        password: 'change-me-immediately-1',
      })
    })

    await act(async () => {
      const setup = await result.current.setupAdminMfaEnrollment('chal-enroll')
      expect(setup.secret).toBe('JBSWY3DPEHPK3PXP')
    })

    await act(async () => {
      await result.current.confirmAdminMfaEnrollment({
        challenge_token: 'chal-enroll',
        code: '654321',
      })
    })

    expect(mockAuthService.confirmAdminMfaEnrollment).toHaveBeenCalledWith({
      challenge_token: 'chal-enroll',
      code: '654321',
    })
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.mfaChallenge).toBeNull()
  })
})
