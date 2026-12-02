import * as React from 'react'
import type { AdminProfileResponse } from '@workspace/domain/schemas/admin-profile'
import type {
  AdminLoginResponse,
  AdminMfaEnrollSetupResponse,
  AdminMfaVerifyRequest,
  LoginRequest,
  TokenResponse,
} from '@workspace/domain/schemas/auth'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import {
  getAdminProfileService,
  getAuthService,
  getTokenStorage,
} from '@workspace/api/factory'
import { queryClient } from '../../../app/query-client'
import { AdminAuthContext, type AdminAuthContextValue } from './admin-auth-context'

export interface AdminAuthProviderProps {
  children: React.ReactNode
}

export function AdminAuthProvider({ children }: AdminAuthProviderProps) {
  const [user, setUser] = React.useState<AdminProfileResponse | null>(null)
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(false)
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const [isInitializing, setIsInitializing] = React.useState<boolean>(true)
  const [mfaChallenge, setMfaChallenge] = React.useState<AdminLoginResponse | null>(null)

  const authService = React.useMemo(() => getAuthService('admin'), [])
  const adminProfileService = React.useMemo(() => getAdminProfileService(), [])
  const tokenStorage = React.useMemo(() => getTokenStorage('admin'), [])

  const isAuthenticatedRef = React.useRef(isAuthenticated)
  const isLocalAuthInFlightRef = React.useRef(false)
  React.useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated
  }, [isAuthenticated])

  const completeAdminSession = React.useCallback(
    async (tokens: TokenResponse): Promise<void> => {
      tokenStorage.setTokens(tokens)
      if (tokenStorage.getAudience() !== 'admin') {
        tokenStorage.clearTokens()
        throw new ApiClientError(
          403,
          'PERMISSION_DENIED',
          'Access denied: not an administrator token',
        )
      }
      const profile = await adminProfileService.getMyProfile()
      setUser(profile)
      setIsAuthenticated(true)
      setMfaChallenge(null)
    },
    [adminProfileService, tokenStorage],
  )

  const refreshProfile = React.useCallback(async (): Promise<AdminProfileResponse | null> => {
    try {
      if (tokenStorage.getAudience() !== 'admin') {
        throw new Error('Invalid audience for admin app')
      }
      const profile = await adminProfileService.getMyProfile()
      setUser(profile)
      setIsAuthenticated(true)
      return profile
    } catch {
      setUser(null)
      setIsAuthenticated(false)
      tokenStorage.clearTokens()
      return null
    }
  }, [adminProfileService, tokenStorage])

  // Cold-boot silent session hydration via host-only sm_admin_refresh cookie
  React.useEffect(() => {
    let mounted = true

    async function hydrate() {
      isLocalAuthInFlightRef.current = true
      const runSilentRefresh = async () => {
        if (!tokenStorage.getAccessToken()) {
          const tokens = await authService.adminRefreshToken()
          tokenStorage.setTokens(tokens)
        }
        if (tokenStorage.getAudience() !== 'admin') {
          throw new Error('Token audience is not admin')
        }
        return adminProfileService.getMyProfile()
      }

      try {
        const profile =
          typeof navigator !== 'undefined' && navigator.locks?.request
            ? await navigator.locks.request('muftahy_admin_refresh_lock', runSilentRefresh)
            : await runSilentRefresh()
        if (mounted) {
          setUser(profile)
          setIsAuthenticated(true)
        }
      } catch {
        if (mounted) {
          tokenStorage.clearTokens({ broadcast: false })
          setUser(null)
          setIsAuthenticated(false)
        }
      } finally {
        isLocalAuthInFlightRef.current = false
        if (mounted) {
          setIsInitializing(false)
        }
      }
    }

    hydrate()

    return () => {
      mounted = false
    }
  }, [authService, tokenStorage, adminProfileService])

  // Cross-tab BroadcastChannel synchronization
  React.useEffect(() => {
    const unsubscribe = tokenStorage.onTokensChanged(({ accessToken }) => {
      if (!accessToken) {
        setUser(null)
        setIsAuthenticated(false)
        setMfaChallenge(null)
        queryClient.clear()
      } else if (!isAuthenticatedRef.current && !isLocalAuthInFlightRef.current) {
        refreshProfile()
      }
    })

    return () => {
      unsubscribe()
    }
  }, [tokenStorage, refreshProfile])

  const login = React.useCallback(
    async (credentials: LoginRequest): Promise<AdminLoginResponse> => {
      setIsLoading(true)
      try {
        const challenge = await authService.adminLogin(credentials)
        setMfaChallenge(challenge)
        return challenge
      } finally {
        setIsLoading(false)
      }
    },
    [authService],
  )

  const setupAdminMfaEnrollment = React.useCallback(
    async (challengeToken: string): Promise<AdminMfaEnrollSetupResponse> => {
      return authService.setupAdminMfaEnrollment({ challenge_token: challengeToken })
    },
    [authService],
  )

  const confirmAdminMfaEnrollment = React.useCallback(
    async (payload: AdminMfaVerifyRequest): Promise<void> => {
      setIsLoading(true)
      isLocalAuthInFlightRef.current = true
      try {
        const tokens = await authService.confirmAdminMfaEnrollment(payload)
        await completeAdminSession(tokens)
      } finally {
        isLocalAuthInFlightRef.current = false
        setIsLoading(false)
      }
    },
    [authService, completeAdminSession],
  )

  const verifyAdminMfa = React.useCallback(
    async (payload: AdminMfaVerifyRequest): Promise<void> => {
      setIsLoading(true)
      isLocalAuthInFlightRef.current = true
      try {
        const tokens = await authService.verifyAdminMfa(payload)
        await completeAdminSession(tokens)
      } finally {
        isLocalAuthInFlightRef.current = false
        setIsLoading(false)
      }
    },
    [authService, completeAdminSession],
  )

  const clearMfaChallenge = React.useCallback(() => {
    setMfaChallenge(null)
  }, [])

  const logout = React.useCallback(async (): Promise<void> => {
    setIsLoading(true)
    try {
      await authService.adminLogout().catch(() => {})
    } finally {
      tokenStorage.clearTokens()
      setMfaChallenge(null)
      queryClient.clear()
      setUser(null)
      setIsAuthenticated(false)
      setIsLoading(false)
    }
  }, [authService, tokenStorage])

  const value = React.useMemo<AdminAuthContextValue>(
    () => ({
      user,
      role: isAuthenticated ? 'admin' : null,
      isAuthenticated,
      isLoading,
      isInitializing,
      mfaChallenge,
      login,
      setupAdminMfaEnrollment,
      confirmAdminMfaEnrollment,
      verifyAdminMfa,
      clearMfaChallenge,
      logout,
      refreshProfile,
    }),
    [
      user,
      isAuthenticated,
      isLoading,
      isInitializing,
      mfaChallenge,
      login,
      setupAdminMfaEnrollment,
      confirmAdminMfaEnrollment,
      verifyAdminMfa,
      clearMfaChallenge,
      logout,
      refreshProfile,
    ],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
