import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { I18nextProvider } from 'react-i18next'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { i18n } from '@workspace/i18n/config'
import { getUserService } from '@workspace/api/factory'
import { ProfilePage } from './profile-page'
import { AuthProvider } from '../../auth/context/auth-provider'

function renderProfilePage(initialRoute = '/en/account/profile') {
  const lang = initialRoute.startsWith('/ar') ? 'ar' : 'en'
  i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

  const testQueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <QueryClientProvider client={testQueryClient}>
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <AuthProvider>
            <Routes>
              <Route path="/:lang/account/profile" element={<ProfilePage />} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </I18nextProvider>
    </QueryClientProvider>
  )
}

describe('ProfilePage (Design Taste & API Integration)', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    if (!document.elementFromPoint) {
      document.elementFromPoint = vi.fn().mockReturnValue(null)
    }
    const userService = getUserService('storefront')
    vi.spyOn(userService, 'getProfile').mockResolvedValue({
      id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      email: 'customer@example.com',
      full_name: 'Ahmed Mohamed',
      phone: '01012345678',
      is_active: true,
      created_at: '2026-11-01T10:00:00Z',
    })
    vi.spyOn(userService, 'updateProfile').mockImplementation(async (data) => ({
      id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      email: 'customer@example.com',
      full_name: data.full_name ?? 'Ahmed Mohamed',
      phone: data.phone ?? null,
      is_active: true,
      created_at: '2026-11-01T10:00:00Z',
    }))
  })

  it('renders profile hero, personal details, and security card in English', async () => {
    renderProfilePage('/en/account/profile')

    // Wait for mock user profile data to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    // Verified BadgeCheck icon & compact Unverified badge
    expect(screen.getByLabelText('Verified Account')).toBeInTheDocument()
    expect(screen.getByText('Unverified')).toBeInTheDocument()

    // Bento Sections
    expect(screen.getByText('Personal Information')).toBeInTheDocument()
    expect(screen.getByText('Security & Authentication')).toBeInTheDocument()
    expect(screen.queryByText('Account Services')).not.toBeInTheDocument()

    // Email (User ID and technical session tokens are omitted)
    expect(screen.getAllByText('customer@example.com').length).toBe(1)
    expect(screen.queryByText('9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d')).not.toBeInTheDocument()
    expect(screen.queryByText('Active Token Session')).not.toBeInTheDocument()
  })

  it('renders correctly in Arabic RTL', async () => {
    renderProfilePage('/ar/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    expect(screen.getByLabelText('حساب موثق')).toBeInTheDocument()
    expect(screen.getByText('غير مؤكد')).toBeInTheDocument()
    expect(screen.getByText('البيانات الشخصية')).toBeInTheDocument()
    expect(screen.getByText('الأمان وبيانات تسجيل الدخول')).toBeInTheDocument()
    expect(screen.queryByText('خدمات الحساب')).not.toBeInTheDocument()
  })

  it('switches to edit mode, edits name and phone, and updates successfully', async () => {
    const userService = getUserService('storefront')
    const updateSpy = vi.spyOn(userService, 'updateProfile')

    renderProfilePage('/en/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    // Click "Edit Profile"
    const editBtn = screen.getByRole('button', { name: /edit profile/i })
    fireEvent.click(editBtn)

    // Form fields appear
    const nameInput = screen.getByLabelText(/full name/i)
    const phoneInput = screen.getByLabelText(/phone number/i)
    expect(nameInput).toHaveValue('Ahmed Mohamed')

    // Change values
    fireEvent.change(nameInput, { target: { value: 'Ahmed Ali' } })
    fireEvent.change(phoneInput, { target: { value: '01099998888' } })

    // Submit
    const saveBtn = screen.getByRole('button', { name: /save changes/i })
    fireEvent.click(saveBtn)

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith({
        full_name: 'Ahmed Ali',
        phone: '01099998888',
      })
    })

    // Success banner appears
    await waitFor(() => {
      expect(screen.getByText('Profile updated successfully.')).toBeInTheDocument()
    })
  })

  it('does not display technical session token or user ID to customer', async () => {
    renderProfilePage('/en/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    expect(screen.queryByText(/active token session/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/user id/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /copy id/i })).not.toBeInTheDocument()
  })

  it('opens Change Password Dialog on clicking Change Password', async () => {
    renderProfilePage('/en/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    const changePassBtn = screen.getByRole('button', { name: /change password/i })
    fireEvent.click(changePassBtn)

    await waitFor(() => {
      expect(screen.getByText(/we will send a 6-digit verification code/i)).toBeInTheDocument()
    })

    expect(screen.getByLabelText(/^new password$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^confirm new password$/i)).toBeInTheDocument()
  })

  it('opens Email Verification Dialog on clicking Verify Email', async () => {
    renderProfilePage('/en/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Ahmed Mohamed' })).toBeInTheDocument()
    })

    const verifyEmailBtn = screen.getByRole('button', { name: /verify email/i })
    fireEvent.click(verifyEmailBtn)

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /verify your email/i })).toBeInTheDocument()
    })
  })

  it('shows verified email status and hides Verify Email button when profile.email_verified is true', async () => {
    const userService = getUserService('storefront')
    vi.spyOn(userService, 'getProfile').mockResolvedValue({
      id: '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d',
      email: 'googler@example.com',
      full_name: 'Google Buyer',
      phone: null,
      email_verified: true,
      is_active: true,
      created_at: '2026-11-01T10:00:00Z',
    })

    renderProfilePage('/en/account/profile')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Google Buyer' })).toBeInTheDocument()
    })

    expect(screen.getByLabelText('Email Verified')).toBeInTheDocument()
    expect(screen.getByText('Email verified successfully!')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /verify email/i })).not.toBeInTheDocument()
  })
})
