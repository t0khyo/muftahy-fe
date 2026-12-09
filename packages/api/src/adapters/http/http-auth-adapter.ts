import type {
  AdminLoginResponse,
  AdminMfaChallengeRequest,
  AdminMfaEnrollSetupResponse,
  AdminMfaVerifyRequest,
  AdminPasswordResetRequest,
  AdminPasswordResetResponse,
  GoogleLoginRequest,
  GoogleOAuthStateResponse,
  LoginRequest,
  LogoutResponse,
  OTPRequest,
  OTPRequestResponse,
  OTPVerify,
  OTPVerifyResponse,
  PasswordResetConfirm,
  PasswordResetConfirmResponse,
  PasswordResetRequest,
  PasswordResetRequestResponse,
  RegisterRequest,
  RegisterSuccessResponse,
  TokenResponse,
} from '@workspace/domain/schemas/auth'
import type { AuthService } from '../../services/auth-service'
import type { NativeFetchClient } from './fetch-client'

const CSRF_HEADERS = {
  'X-Requested-With': 'XMLHttpRequest',
}

export class HttpAuthAdapter implements AuthService {
  private readonly client: NativeFetchClient

  constructor(client: NativeFetchClient) {
    this.client = client
  }

  async login(credentials: LoginRequest): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/login', {
      method: 'POST',
      body: credentials,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async register(payload: RegisterRequest): Promise<RegisterSuccessResponse> {
    return this.client.request<RegisterSuccessResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    })
  }

  async requestGoogleState(): Promise<GoogleOAuthStateResponse> {
    return this.client.request<GoogleOAuthStateResponse>('/auth/login/google/state', {
      method: 'POST',
      credentials: 'include',
      skipAuth: true,
    })
  }

  async loginWithGoogle(payload: GoogleLoginRequest): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/login/google', {
      method: 'POST',
      body: payload,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async refreshToken(): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
      skipAuth: true,
    })
  }

  async logout(): Promise<LogoutResponse> {
    return this.client.request<LogoutResponse>('/auth/logout', {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
    })
  }

  async requestPasswordReset(payload: PasswordResetRequest): Promise<PasswordResetRequestResponse> {
    return this.client.request<PasswordResetRequestResponse>('/auth/password/reset-request', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    })
  }

  async confirmPasswordReset(payload: PasswordResetConfirm): Promise<PasswordResetConfirmResponse> {
    return this.client.request<PasswordResetConfirmResponse>('/auth/password/reset-confirm', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    })
  }

  async requestOtp(payload: OTPRequest): Promise<OTPRequestResponse> {
    return this.client.request<OTPRequestResponse>('/auth/otp/request', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    })
  }

  async verifyOtp(payload: OTPVerify): Promise<OTPVerifyResponse> {
    return this.client.request<OTPVerifyResponse>('/auth/otp/verify', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    })
  }

  async adminLogin(credentials: LoginRequest): Promise<AdminLoginResponse> {
    return this.client.request<AdminLoginResponse>('/auth/admin/login', {
      method: 'POST',
      body: credentials,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async setupAdminMfaEnrollment(
    payload: AdminMfaChallengeRequest,
  ): Promise<AdminMfaEnrollSetupResponse> {
    return this.client.request<AdminMfaEnrollSetupResponse>('/auth/admin/mfa/enroll/setup', {
      method: 'POST',
      body: payload,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async confirmAdminMfaEnrollment(payload: AdminMfaVerifyRequest): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/admin/mfa/enroll/confirm', {
      method: 'POST',
      body: payload,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async verifyAdminMfa(payload: AdminMfaVerifyRequest): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/admin/mfa/verify', {
      method: 'POST',
      body: payload,
      credentials: 'include',
      skipAuth: true,
    })
  }

  async adminRefreshToken(): Promise<TokenResponse> {
    return this.client.request<TokenResponse>('/auth/admin/refresh', {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
      skipAuth: true,
    })
  }

  async adminLogout(): Promise<LogoutResponse> {
    return this.client.request<LogoutResponse>('/auth/admin/logout', {
      method: 'POST',
      credentials: 'include',
      headers: CSRF_HEADERS,
    })
  }

  async adminPasswordReset(payload: AdminPasswordResetRequest): Promise<AdminPasswordResetResponse> {
    return this.client.request<AdminPasswordResetResponse>('/auth/admin/password/reset', {
      method: 'POST',
      body: payload,
      skipRefreshIfAuthenticated: true,
    })
  }
}
