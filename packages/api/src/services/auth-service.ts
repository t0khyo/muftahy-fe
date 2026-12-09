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

export interface AuthService {
  login(credentials: LoginRequest): Promise<TokenResponse>
  register(payload: RegisterRequest): Promise<RegisterSuccessResponse>
  requestGoogleState(): Promise<GoogleOAuthStateResponse>
  loginWithGoogle(payload: GoogleLoginRequest): Promise<TokenResponse>
  refreshToken(): Promise<TokenResponse>
  logout(): Promise<LogoutResponse>
  requestPasswordReset(payload: PasswordResetRequest): Promise<PasswordResetRequestResponse>
  confirmPasswordReset(payload: PasswordResetConfirm): Promise<PasswordResetConfirmResponse>
  requestOtp(payload: OTPRequest): Promise<OTPRequestResponse>
  verifyOtp(payload: OTPVerify): Promise<OTPVerifyResponse>
  adminLogin(credentials: LoginRequest): Promise<AdminLoginResponse>
  setupAdminMfaEnrollment(payload: AdminMfaChallengeRequest): Promise<AdminMfaEnrollSetupResponse>
  confirmAdminMfaEnrollment(payload: AdminMfaVerifyRequest): Promise<TokenResponse>
  verifyAdminMfa(payload: AdminMfaVerifyRequest): Promise<TokenResponse>
  adminRefreshToken(): Promise<TokenResponse>
  adminLogout(): Promise<LogoutResponse>
  adminPasswordReset(payload: AdminPasswordResetRequest): Promise<AdminPasswordResetResponse>
}
