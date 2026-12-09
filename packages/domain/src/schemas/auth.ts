import { z } from 'zod'

/**
 * Common regex and primitives
 */
export const emailSchema = z.string().trim().email('Invalid email address').toLowerCase()

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Verification code must be exactly 6 digits')

export const preferredLocaleSchema = z.enum(['en-US', 'ar-EG'])
export type PreferredLocale = z.infer<typeof preferredLocaleSchema>

/**
 * Authentication Requests
 */
export const loginRequestSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
})

export type LoginRequest = z.infer<typeof loginRequestSchema>

export const registerRequestSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(255),
  phone: z.string().trim().max(20).nullable().optional(),
})

export type RegisterRequest = z.infer<typeof registerRequestSchema>

export const updateProfileRequestSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(255).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  preferred_locale: preferredLocaleSchema.optional(),
})

export type UpdateProfileRequest = z.infer<typeof updateProfileRequestSchema>

export const googleLoginRequestSchema = z
  .object({
    code: z.string().trim().min(1, 'Authorization code is required').optional(),
    state: z.string().trim().min(1).optional(),
    credential: z.string().trim().min(1, 'Google credential is required').optional(),
  })
  .refine((data) => Boolean(data.code || data.credential), {
    message: 'Either authorization code or Google credential is required',
  })

export type GoogleLoginRequest = z.infer<typeof googleLoginRequestSchema>

export const googleOAuthStateResponseSchema = z.object({
  state: z.string().min(1),
})

export type GoogleOAuthStateResponse = z.infer<typeof googleOAuthStateResponseSchema>

export const passwordResetRequestSchema = z.object({
  email: emailSchema,
})

export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>

export const passwordResetConfirmSchema = z
  .object({
    email: emailSchema.optional(),
    code: otpCodeSchema.optional(),
    token: z.string().trim().min(1).optional(),
    new_password: passwordSchema,
  })
  .refine((data) => Boolean(data.token || (data.email && data.code)), {
    message: 'Either reset token or email and verification code must be provided',
  })

export type PasswordResetConfirm = z.infer<typeof passwordResetConfirmSchema>

export const otpPurposeSchema = z.enum(['verification', 'password_reset'])
export type OTPPurpose = z.infer<typeof otpPurposeSchema>

export const otpRequestSchema = z.object({
  email: emailSchema,
  purpose: otpPurposeSchema.optional().default('verification'),
})

export type OTPRequest = z.infer<typeof otpRequestSchema>

export const otpVerifySchema = z.object({
  email: emailSchema,
  code: otpCodeSchema,
  purpose: otpPurposeSchema.optional().default('verification'),
})

export type OTPVerify = z.infer<typeof otpVerifySchema>

/**
 * Authentication Responses & Models
 */
export const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.literal('bearer'),
  expires_in: z.number().int().positive(),
})

export type TokenResponse = z.infer<typeof tokenResponseSchema>

export const adminLoginResponseSchema = z.object({
  mfa_required: z.boolean(),
  mfa_enrollment_required: z.boolean(),
  challenge_token: z.string().min(1),
  expires_in: z.number().int().positive(),
})

export type AdminLoginResponse = z.infer<typeof adminLoginResponseSchema>

export const adminMfaChallengeSchema = z.object({
  challenge_token: z.string().trim().min(1),
})

export type AdminMfaChallengeRequest = z.infer<typeof adminMfaChallengeSchema>

export const adminMfaEnrollSetupResponseSchema = z.object({
  otpauth_uri: z.string().min(1),
  secret: z.string().min(1),
})

export type AdminMfaEnrollSetupResponse = z.infer<typeof adminMfaEnrollSetupResponseSchema>

export const adminMfaVerifySchema = z.object({
  challenge_token: z.string().trim().min(1),
  code: otpCodeSchema,
})

export type AdminMfaVerifyRequest = z.infer<typeof adminMfaVerifySchema>

export const adminPasswordResetSchema = z.object({
  current_password: z.string().min(1, 'Current password is required').max(128),
  new_password: passwordSchema,
  totp_code: otpCodeSchema,
})

export type AdminPasswordResetRequest = z.infer<typeof adminPasswordResetSchema>

export const adminPasswordResetResponseSchema = z.object({
  status: z.string(),
  message: z.string(),
})

export type AdminPasswordResetResponse = z.infer<typeof adminPasswordResetResponseSchema>

export const registerSuccessResponseSchema = z.object({
  status: z.string(),
  message: z.string(),
  user_id: z.string(),
})

export type RegisterSuccessResponse = z.infer<typeof registerSuccessResponseSchema>

export const logoutResponseSchema = z.object({
  status: z.string(),
  message: z.string(),
})

export type LogoutResponse = z.infer<typeof logoutResponseSchema>

export const passwordResetRequestResponseSchema = z.object({
  message: z.string(),
  reset_token: z.string().nullable().optional(),
})

export type PasswordResetRequestResponse = z.infer<typeof passwordResetRequestResponseSchema>

export const passwordResetConfirmResponseSchema = z.object({
  status: z.string(),
  message: z.string(),
})

export type PasswordResetConfirmResponse = z.infer<typeof passwordResetConfirmResponseSchema>

export const otpRequestResponseSchema = z.object({
  message: z.string(),
  cooldown_seconds: z.number().int().nonnegative().optional(),
})

export type OTPRequestResponse = z.infer<typeof otpRequestResponseSchema>

export const otpVerifyResponseSchema = z.object({
  message: z.string(),
  otp_token: z.string().nullable().optional(),
})

export type OTPVerifyResponse = z.infer<typeof otpVerifyResponseSchema>

export const userProfileSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  full_name: z.string().min(1),
  phone: z.string().nullable().optional(),
  preferred_locale: preferredLocaleSchema.optional(),
  email_verified: z.boolean().optional(),
  is_active: z.boolean().optional().default(true),
  created_at: z.string(),
})

export type UserProfile = z.infer<typeof userProfileSchema>

/**
 * API Errors
 */
export const apiErrorCodeSchema = z.enum([
  'AUTHENTICATION_FAILED',
  'EMAIL_ALREADY_EXISTS',
  'INVALID_CREDENTIALS',
  'PERMISSION_DENIED',
  'RATE_LIMIT_EXCEEDED',
  'ENTITY_NOT_FOUND',
  'CATEGORY_CODE_ALREADY_EXISTS',
  'CATEGORY_CODE_IMMUTABLE_WITH_PRODUCTS',
  'CATEGORY_HAS_PRODUCTS',
  'SKU_ALREADY_EXISTS',
  'INVALID_SKU_FORMAT',
  'SKU_CATEGORY_MISMATCH',
  'SLUG_ALREADY_EXISTS',
  'SLUG_COLLISION_RETRY_EXHAUSTED',
  'IMAGE_NOT_PROVIDED',
  'IMAGE_LIMIT_EXCEEDED',
  'IMAGE_OWNERSHIP_MISMATCH',
  'FILE_TOO_LARGE',
  'INVALID_IMAGE_FORMAT',
  'IMAGE_TOO_LARGE',
  'INVALID_DATE_RANGE',
  'MFA_REQUIRED',
  'MFA_INVALID_CODE',
  'MFA_CHALLENGE_EXPIRED',
  'MFA_CHALLENGE_LOCKED',
  'CSRF_VALIDATION_FAILED',
  'TOKEN_REVOKED',
  'TICKET_REFUNDED',
])

export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>

export const apiErrorResponseSchema = z.object({
  error_code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional().default({}),
  retry_after: z.number().int().nonnegative().optional(),
})

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>
