import * as React from 'react'
import type { AdminProfileResponse } from '@workspace/domain/schemas/admin-profile'
import type {
  AdminLoginResponse,
  AdminMfaEnrollSetupResponse,
  AdminMfaVerifyRequest,
  LoginRequest,
} from '@workspace/domain/schemas/auth'

/** Admin auth state backed by HttpOnly refresh cookie and mandatory TOTP MFA. */
export interface AdminAuthContextValue {
  user: AdminProfileResponse | null
  role: 'admin' | null
  isAuthenticated: boolean
  isLoading: boolean
  /** True while cold tab boot checks the host-only `sm_admin_refresh` cookie session. */
  isInitializing: boolean
  mfaChallenge: AdminLoginResponse | null
  login: (credentials: LoginRequest) => Promise<AdminLoginResponse>
  setupAdminMfaEnrollment: (challengeToken: string) => Promise<AdminMfaEnrollSetupResponse>
  confirmAdminMfaEnrollment: (payload: AdminMfaVerifyRequest) => Promise<void>
  verifyAdminMfa: (payload: AdminMfaVerifyRequest) => Promise<void>
  clearMfaChallenge: () => void
  logout: () => Promise<void>
  refreshProfile: () => Promise<AdminProfileResponse | null>
}

export const defaultAdminAuthContextValue: AdminAuthContextValue = {
  user: null,
  role: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: false,
  mfaChallenge: null,
  login: async () => {
    throw new Error('AdminAuthProvider not mounted')
  },
  setupAdminMfaEnrollment: async () => {
    throw new Error('AdminAuthProvider not mounted')
  },
  confirmAdminMfaEnrollment: async () => {},
  verifyAdminMfa: async () => {},
  clearMfaChallenge: () => {},
  logout: async () => {},
  refreshProfile: async () => null,
}

export const AdminAuthContext = React.createContext<AdminAuthContextValue | null>(null)
