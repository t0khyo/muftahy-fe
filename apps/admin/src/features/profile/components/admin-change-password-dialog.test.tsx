import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ApiClientError } from '@workspace/api/adapters/http/fetch-client'
import * as apiFactory from '@workspace/api/factory'
import type { AuthService } from '@workspace/api/services/auth-service'
import { i18n } from '@workspace/i18n/config'
import { toast } from '@workspace/ui/components/sonner'
import { I18nProvider } from '../../../app/i18n-provider'
import * as useAdminAuthModule from '../../auth/hooks/use-admin-auth'
import { AdminChangePasswordDialog } from './admin-change-password-dialog'

const mockNavigate = vi.fn()
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('AdminChangePasswordDialog', () => {
  const mockAdminPasswordReset = vi.fn()
  const mockLogout = vi.fn().mockResolvedValue(undefined)
  const mockOnOpenChange = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    i18n.changeLanguage('en')
    mockAdminPasswordReset.mockResolvedValue({
      status: 'success',
      message: 'Admin password updated successfully.',
    })
    mockLogout.mockResolvedValue(undefined)

    vi.spyOn(apiFactory, 'getAuthService').mockReturnValue({
      adminPasswordReset: mockAdminPasswordReset,
    } as unknown as AuthService)

    vi.spyOn(useAdminAuthModule, 'useAdminAuth').mockReturnValue({
      user: {
        id: 'usr-1',
        email: 'operator@souqmuftah.com',
        display_name: 'Lead Operator',
        role: 'admin',
        is_active: true,
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
      role: 'admin',
      isAuthenticated: true,
      isLoading: false,
      isInitializing: false,
      mfaChallenge: null,
      login: vi.fn(),
      setupAdminMfaEnrollment: vi.fn(),
      confirmAdminMfaEnrollment: vi.fn(),
      verifyAdminMfa: vi.fn(),
      clearMfaChallenge: vi.fn(),
      logout: mockLogout,
      refreshProfile: vi.fn(),
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    i18n.changeLanguage('en')
  })

  function renderDialog(initialPath = '/en/profile') {
    return render(
      <I18nProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route
              path="/:lang/profile"
              element={
                <AdminChangePasswordDialog
                  email="operator@souqmuftah.com"
                  open={true}
                  onOpenChange={mockOnOpenChange}
                />
              }
            />
          </Routes>
        </MemoryRouter>
      </I18nProvider>,
    )
  }

  it('validates mismatched passwords and incomplete TOTP code without calling API', async () => {
    renderDialog()

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'OldPassword123!' },
    })
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'DifferentPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/6-digit authenticator code/i), {
      target: { value: '123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /update password/i }))

    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument()
    expect(await screen.findByText(/verification code must be 6 digits/i)).toBeInTheDocument()
    expect(mockAdminPasswordReset).not.toHaveBeenCalled()
  })

  it('shows current password incorrect message on 401 AUTHENTICATION_FAILED', async () => {
    mockAdminPasswordReset.mockRejectedValueOnce(
      new ApiClientError(401, 'AUTHENTICATION_FAILED', 'Current password is incorrect'),
    )

    renderDialog()

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'WrongOldPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/6-digit authenticator code/i), {
      target: { value: '123456' },
    })

    fireEvent.click(screen.getByRole('button', { name: /update password/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/current password is incorrect/i)
    expect(mockLogout).not.toHaveBeenCalled()
  })

  it('shows MFA invalid error and clears OTP code on 401 MFA_INVALID_CODE', async () => {
    mockAdminPasswordReset.mockRejectedValueOnce(
      new ApiClientError(401, 'MFA_INVALID_CODE', 'Invalid or replayed TOTP verification code'),
    )

    renderDialog()

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'OldPassword123!' },
    })
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'NewStrongPass123!' },
    })
    const otpInput = screen.getByLabelText(/6-digit authenticator code/i)
    fireEvent.change(otpInput, { target: { value: '000000' } })

    fireEvent.click(screen.getByRole('button', { name: /update password/i }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/invalid or already used verification code/i)
    await waitFor(() => {
      expect(otpInput).toHaveValue('')
    })
  })

  it('locks submit button with countdown on 429 RATE_LIMIT_EXCEEDED', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mockAdminPasswordReset.mockRejectedValueOnce(
      new ApiClientError(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests', undefined, 5),
    )

    renderDialog()

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'OldPassword123!' },
    })
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/6-digit authenticator code/i), {
      target: { value: '123456' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /update password/i }))
    })

    expect(screen.getByRole('alert')).toBeInTheDocument()
    const disabledBtn = await screen.findByRole('button', { name: /5/ })
    expect(disabledBtn).toBeDisabled()

    await act(async () => {
      vi.advanceTimersByTime(5000)
    })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /update password/i })).toBeEnabled()
    })
  })

  it('submits payload, closes dialog, logs out, toasts success, and redirects to login', async () => {
    const successSpy = vi.spyOn(toast, 'success')
    renderDialog('/en/profile')

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'OldPassword123!' },
    })
    fireEvent.change(screen.getByLabelText(/^new password$/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'NewStrongPass123!' },
    })
    fireEvent.change(screen.getByLabelText(/6-digit authenticator code/i), {
      target: { value: '654321' },
    })

    fireEvent.click(screen.getByRole('button', { name: /update password/i }))

    await waitFor(() => {
      expect(mockAdminPasswordReset).toHaveBeenCalledWith({
        current_password: 'OldPassword123!',
        new_password: 'NewStrongPass123!',
        totp_code: '654321',
      })
      expect(mockOnOpenChange).toHaveBeenCalledWith(false)
      expect(mockLogout).toHaveBeenCalledTimes(1)
      expect(successSpy).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/en/login?email=operator%40souqmuftah.com', {
        replace: true,
      })
    })
  })

  it('renders localized Arabic copy and keeps password and TOTP inputs LTR', async () => {
    await i18n.changeLanguage('ar')
    renderDialog('/ar/profile')

    expect(await screen.findByText(/تغيير كلمة مرور المشرف/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/كلمة المرور الحالية/i)).toHaveAttribute('dir', 'ltr')
    expect(screen.getByLabelText(/^كلمة المرور الجديدة$/i)).toHaveAttribute('dir', 'ltr')
  })
})

