import * as React from 'react'
import type {
  GoogleLoginRequest,
  LoginRequest,
  RegisterRequest,
  UserProfile,
} from '@workspace/domain/schemas/auth'

/** Storefront auth state hydrated silently via HttpOnly refresh cookie (`isInitializing`). */
export interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  /** True while cold tab boot checks the host-only `sm_customer_refresh` cookie session. */
  isInitializing: boolean
  login: (credentials: LoginRequest) => Promise<UserProfile>
  register: (payload: RegisterRequest) => Promise<{ autoLoginFailed: boolean }>
  loginWithGoogle: (payload: string | GoogleLoginRequest) => Promise<UserProfile>
  logout: () => Promise<void>
  refreshProfile: () => Promise<UserProfile | null>
}

export const defaultAuthContextValue: AuthContextValue = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: false,
  login: async () => {
    throw new Error('AuthProvider not mounted')
  },
  register: async () => ({ autoLoginFailed: false }),
  loginWithGoogle: async () => {
    throw new Error('AuthProvider not mounted')
  },
  logout: async () => {},
  refreshProfile: async () => null,
}

export const AuthContext = React.createContext<AuthContextValue | null>(null)
