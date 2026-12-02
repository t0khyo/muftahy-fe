import { renderHook, waitFor, act } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cancelGoogleOneTap,
  disableGoogleOneTapAutoSelect,
  GOOGLE_ONE_TAP_DISMISSED_KEY,
  useGoogleAuth,
  useGoogleOneTap,
  type GoogleIdConfiguration,
  type GooglePromptMomentNotification,
} from './use-google-auth'

const mockRequestGoogleState = vi.fn()

vi.mock('@workspace/api/factory', () => ({
  getAuthService: () => ({
    requestGoogleState: mockRequestGoogleState,
  }),
}))

const mockUsePublicSettings = vi.fn()

vi.mock('../../settings/hooks/use-public-settings', () => ({
  usePublicSettings: () => mockUsePublicSettings(),
}))

describe('useGoogleOneTap', () => {
  const initializeMock = vi.fn()
  const promptMock = vi.fn()
  const cancelMock = vi.fn()
  const disableAutoSelectMock = vi.fn()

  beforeEach(() => {
    window.sessionStorage.clear()
    initializeMock.mockReset()
    promptMock.mockReset()
    cancelMock.mockReset()
    disableAutoSelectMock.mockReset()

    mockUsePublicSettings.mockReturnValue({
      data: { google_client_id: 'test-client-id.apps.googleusercontent.com' },
    })

    window.google = {
      accounts: {
        id: {
          initialize: initializeMock,
          prompt: promptMock,
          cancel: cancelMock,
          disableAutoSelect: disableAutoSelectMock,
        },
      },
    }
  })

  afterEach(() => {
    delete window.google
    window.sessionStorage.clear()
  })

  it('initializes and prompts Google One Tap when enabled and invokes onSuccess with credential', async () => {
    const onSuccess = vi.fn()

    const { unmount } = renderHook(() =>
      useGoogleOneTap({
        enabled: true,
        context: 'signup',
        onSuccess,
      })
    )

    await waitFor(() => {
      expect(initializeMock).toHaveBeenCalledTimes(1)
      expect(promptMock).toHaveBeenCalledTimes(1)
    })

    const config = initializeMock.mock.calls[0]?.[0] as GoogleIdConfiguration
    expect(config.client_id).toBe('test-client-id.apps.googleusercontent.com')
    expect(config.context).toBe('signup')
    expect(config.cancel_on_tap_outside).toBe(true)

    config.callback({ credential: 'mock.jwt.credential' })
    expect(onSuccess).toHaveBeenCalledWith('mock.jwt.credential')

    unmount()
    expect(cancelMock).toHaveBeenCalledTimes(1)
  })

  it('does not initialize when disabled or already dismissed in sessionStorage', async () => {
    const onSuccess = vi.fn()

    renderHook(() =>
      useGoogleOneTap({
        enabled: false,
        onSuccess,
      })
    )

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(initializeMock).not.toHaveBeenCalled()

    window.sessionStorage.setItem(GOOGLE_ONE_TAP_DISMISSED_KEY, '1')

    renderHook(() =>
      useGoogleOneTap({
        enabled: true,
        onSuccess,
      })
    )

    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(initializeMock).not.toHaveBeenCalled()
  })

  it('records session dismissal when prompt moment is skipped', async () => {
    promptMock.mockImplementation((listener?: (n: GooglePromptMomentNotification) => void) => {
      listener?.({
        isDisplayMoment: () => false,
        isDisplayed: () => false,
        isNotDisplayed: () => false,
        getNotDisplayedReason: () => '',
        isSkippedMoment: () => true,
        getSkippedReason: () => 'user_cancel',
        isDismissedMoment: () => false,
        getDismissedReason: () => '',
        getMomentType: () => 'skipped',
      })
    })

    renderHook(() =>
      useGoogleOneTap({
        enabled: true,
        onSuccess: vi.fn(),
      })
    )

    await waitFor(() => {
      expect(window.sessionStorage.getItem(GOOGLE_ONE_TAP_DISMISSED_KEY)).toBe('1')
    })
  })

  it('exposes cancelGoogleOneTap and disableGoogleOneTapAutoSelect helpers', () => {
    cancelGoogleOneTap()
    disableGoogleOneTapAutoSelect()

    expect(cancelMock).toHaveBeenCalledTimes(1)
    expect(disableAutoSelectMock).toHaveBeenCalledTimes(1)
  })
})

describe('useGoogleAuth', () => {
  it('prefetches server OAuth state and forwards { code, state } from GIS popup callback', async () => {
    mockRequestGoogleState.mockResolvedValue({ state: 'server-csrf-state-xyz' })
    const initCodeClientMock = vi.fn().mockImplementation((cfg) => ({
      requestCode: () => {
        cfg.callback({ code: 'auth-code-999' })
      },
    }))

    window.google = {
      accounts: {
        oauth2: {
          initCodeClient: initCodeClientMock,
        },
      },
    }

    const onSuccess = vi.fn()
    const { result } = renderHook(() => useGoogleAuth({ onSuccess }))

    await waitFor(() => {
      expect(mockRequestGoogleState).toHaveBeenCalledTimes(1)
    })

    await act(async () => {
      result.current.signInWithGoogle()
    })

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith({
        code: 'auth-code-999',
        state: 'server-csrf-state-xyz',
      })
    })

    delete window.google
  })
})

