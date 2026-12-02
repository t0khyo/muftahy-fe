import * as React from 'react'
import type {
  GoogleLoginRequest,
  LoginRequest,
  RegisterRequest,
  UserProfile,
} from '@workspace/domain/schemas/auth'
import { getAuthService, getTokenStorage, getUserService } from '@workspace/api/factory'
import { queryClient } from '../../../app/query-client'
import { disableGoogleOneTapAutoSelect } from '../hooks/use-google-auth'
import { AuthContext, type AuthContextValue } from './auth-context'

export interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = React.useState<UserProfile | null>(null)
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(false)
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const [isInitializing, setIsInitializing] = React.useState<boolean>(true)

  const authService = React.useMemo(() => getAuthService('storefront'), [])
  const userService = React.useMemo(() => getUserService('storefront'), [])
  const tokenStorage = React.useMemo(() => getTokenStorage('storefront'), [])

  const refreshProfile = React.useCallback(async (): Promise<UserProfile | null> => {
    try {
      const profile = await userService.getProfile()
      setUser(profile)
      setIsAuthenticated(true)
      return profile
    } catch {
      setUser(null)
      setIsAuthenticated(false)
      tokenStorage.clearTokens()
      return null
    }
  }, [userService, tokenStorage])

  const isAuthenticatedRef = React.useRef(isAuthenticated)
  const isLocalAuthInFlightRef = React.useRef(false)
  React.useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated
  }, [isAuthenticated])

  // Cold-boot silent session hydration via HttpOnly refresh cookie (under navigator.locks)
  React.useEffect(() => {
    let mounted = true

    async function hydrate() {
      isLocalAuthInFlightRef.current = true
      const runSilentRefresh = async () => {
        if (!tokenStorage.getAccessToken()) {
          const tokens = await authService.refreshToken()
          tokenStorage.setTokens(tokens)
        }
        return userService.getProfile()
      }

      try {
        const profile =
          typeof navigator !== 'undefined' && navigator.locks?.request
            ? await navigator.locks.request('muftahy_storefront_refresh_lock', runSilentRefresh)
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
  }, [authService, tokenStorage, userService])

  // Listen to cross-tab BroadcastChannel auth synchronization
  React.useEffect(() => {
    const unsubscribe = tokenStorage.onTokensChanged(({ accessToken }) => {
      if (!accessToken) {
        setUser(null)
        setIsAuthenticated(false)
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
    async (credentials: LoginRequest): Promise<UserProfile> => {
      setIsLoading(true)
      isLocalAuthInFlightRef.current = true
      try {
        const tokens = await authService.login(credentials)
        tokenStorage.setTokens(tokens)
        const profile = await userService.getProfile()
        setUser(profile)
        setIsAuthenticated(true)
        return profile
      } finally {
        isLocalAuthInFlightRef.current = false
        setIsLoading(false)
      }
    },
    [authService, tokenStorage, userService],
  )

  const register = React.useCallback(
    async (payload: RegisterRequest): Promise<{ autoLoginFailed: boolean }> => {
      setIsLoading(true)
      isLocalAuthInFlightRef.current = true
      try {
        await authService.register(payload)
        try {
          const tokens = await authService.login({
            email: payload.email,
            password: payload.password,
          })
          tokenStorage.setTokens(tokens)
          const profile = await userService.getProfile()
          setUser(profile)
          setIsAuthenticated(true)
          return { autoLoginFailed: false }
        } catch {
          return { autoLoginFailed: true }
        }
      } finally {
        isLocalAuthInFlightRef.current = false
        setIsLoading(false)
      }
    },
    [authService, tokenStorage, userService],
  )

  const loginWithGoogle = React.useCallback(
    async (payload: string | GoogleLoginRequest): Promise<UserProfile> => {
      setIsLoading(true)
      isLocalAuthInFlightRef.current = true
      try {
        const requestPayload: GoogleLoginRequest =
          typeof payload === 'string' ? { code: payload } : payload
        const tokens = await authService.loginWithGoogle(requestPayload)
        tokenStorage.setTokens(tokens)
        const profile = await userService.getProfile()
        setUser(profile)
        setIsAuthenticated(true)
        return profile
      } finally {
        isLocalAuthInFlightRef.current = false
        setIsLoading(false)
      }
    },
    [authService, tokenStorage, userService],
  )

  const logout = React.useCallback(async (): Promise<void> => {
    setIsLoading(true)
    try {
      await authService.logout().catch(() => {})
    } finally {
      disableGoogleOneTapAutoSelect()
      tokenStorage.clearTokens()
      queryClient.clear()
      setUser(null)
      setIsAuthenticated(false)
      setIsLoading(false)
    }
  }, [authService, tokenStorage])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      isInitializing,
      login,
      register,
      loginWithGoogle,
      logout,
      refreshProfile,
    }),
    [user, isAuthenticated, isLoading, isInitializing, login, register, loginWithGoogle, logout, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
