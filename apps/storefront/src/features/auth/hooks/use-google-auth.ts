import { useCallback, useEffect, useRef, useState } from 'react'
import { getAuthService } from '@workspace/api/factory'
import { usePublicSettings } from '../../settings/hooks/use-public-settings'
import { isInAppBrowser } from '../lib/in-app-browser'

export interface GoogleCredentialResponse {
  credential: string
  select_by?: string
  clientId?: string
}

export interface GooglePromptMomentNotification {
  isDisplayMoment: () => boolean
  isDisplayed: () => boolean
  isNotDisplayed: () => boolean
  getNotDisplayedReason: () => string
  isSkippedMoment: () => boolean
  getSkippedReason: () => string
  isDismissedMoment: () => boolean
  getDismissedReason: () => string
  getMomentType: () => 'display' | 'skipped' | 'dismissed'
}

export interface GoogleIdConfiguration {
  client_id: string
  callback: (response: GoogleCredentialResponse) => void
  auto_select?: boolean
  cancel_on_tap_outside?: boolean
  context?: 'signin' | 'signup' | 'use'
  itp_support?: boolean
  use_fedcm_for_prompt?: boolean
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2?: {
          initCodeClient: (config: {
            client_id: string
            scope: string
            ux_mode?: 'popup' | 'redirect'
            state?: string
            callback: (response: { code?: string; state?: string; error?: string }) => void
            error_callback?: (err: unknown) => void
          }) => {
            requestCode: () => void
          }
        }
        id?: {
          initialize: (config: GoogleIdConfiguration) => void
          prompt: (momentListener?: (notification: GooglePromptMomentNotification) => void) => void
          cancel: () => void
          disableAutoSelect: () => void
        }
      }
    }
  }
}

export const GOOGLE_ONE_TAP_DISMISSED_KEY = 'muftahy_google_one_tap_dismissed'
const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

let gsiScriptPromise: Promise<void> | null = null

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window not available'))
  }
  if (window.google?.accounts?.oauth2 || window.google?.accounts?.id) {
    return Promise.resolve()
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise
  }

  gsiScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SCRIPT_SRC}"]`)
    if (existing) {
      if (window.google?.accounts) {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => {
          gsiScriptPromise = null
          reject(new Error('Failed to load Google Identity Services script'))
        },
        { once: true }
      )
      return
    }

    const script = document.createElement('script')
    script.src = GSI_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      gsiScriptPromise = null
      reject(new Error('Failed to load Google Identity Services script'))
    }
    document.body.appendChild(script)
  })

  return gsiScriptPromise
}

export function cancelGoogleOneTap(): void {
  if (typeof window === 'undefined') return
  window.google?.accounts?.id?.cancel?.()
}

export function disableGoogleOneTapAutoSelect(): void {
  if (typeof window === 'undefined') return
  window.google?.accounts?.id?.disableAutoSelect?.()
}

function isOneTapDismissedForSession(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.sessionStorage.getItem(GOOGLE_ONE_TAP_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function markOneTapDismissedForSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(GOOGLE_ONE_TAP_DISMISSED_KEY, '1')
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

interface UseGoogleAuthOptions {
  onSuccess: (payload: { code: string; state: string }) => void | Promise<void>
  onError?: (error: Error) => void
}

const STATE_REFRESH_INTERVAL_MS = 4 * 60 * 1000

export function useGoogleAuth({ onSuccess, onError }: UseGoogleAuthOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [scriptLoaded, setScriptLoaded] = useState(false)
  const codeClientRef = useRef<{ requestCode: () => void } | null>(null)
  const oauthStateRef = useRef<string>('')
  const oauthStateFetchedAtRef = useRef<number>(0)
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)
  const { data: settings } = usePublicSettings()

  useEffect(() => {
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
  }, [onSuccess, onError])

  const clientId = settings?.google_client_id || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  const isInApp = isInAppBrowser()
  const isAvailable = Boolean(clientId) && !isInApp

  const initCodeClient = useCallback((resolvedClientId: string, resolvedState?: string) => {
    if (!window.google?.accounts?.oauth2) return null
    return window.google.accounts.oauth2.initCodeClient({
      client_id: resolvedClientId,
      scope: 'openid email profile',
      ux_mode: 'popup',
      state: resolvedState || oauthStateRef.current || undefined,
      callback: (response) => {
        setIsLoading(false)
        if (response.code) {
          onSuccessRef.current({
            code: response.code,
            state: response.state || oauthStateRef.current,
          })
        } else if (response.error) {
          onErrorRef.current?.(new Error(response.error))
        }
      },
      error_callback: (err) => {
        setIsLoading(false)
        onErrorRef.current?.(err instanceof Error ? err : new Error('Google OAuth popup closed or failed'))
      },
    })
  }, [])

  const refreshOAuthState = useCallback(async (): Promise<string> => {
    const authService = getAuthService('storefront')
    const { state } = await authService.requestGoogleState()
    oauthStateRef.current = state
    oauthStateFetchedAtRef.current = Date.now()
    if (clientId && window.google?.accounts?.oauth2) {
      codeClientRef.current = initCodeClient(clientId, state)
    }
    return state
  }, [clientId, initCodeClient])

  useEffect(() => {
    if (!isAvailable || !clientId) return
    let active = true

    refreshOAuthState().catch(() => {})

    loadGoogleIdentityScript()
      .then(() => {
        if (!active) return
        setScriptLoaded(true)
        if (!codeClientRef.current || oauthStateRef.current) {
          codeClientRef.current = initCodeClient(clientId, oauthStateRef.current)
        }
      })
      .catch((err) => {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('[useGoogleAuth]', err)
        }
      })

    const onWindowFocus = () => {
      if (Date.now() - oauthStateFetchedAtRef.current >= STATE_REFRESH_INTERVAL_MS || !oauthStateRef.current) {
        refreshOAuthState().catch(() => {})
      }
    }
    window.addEventListener('focus', onWindowFocus)
    const timer = window.setInterval(() => {
      refreshOAuthState().catch(() => {})
    }, STATE_REFRESH_INTERVAL_MS)

    return () => {
      active = false
      window.removeEventListener('focus', onWindowFocus)
      window.clearInterval(timer)
    }
  }, [clientId, initCodeClient, isAvailable, refreshOAuthState])

  const signInWithGoogle = useCallback(() => {
    if (!isAvailable || !clientId) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('[useGoogleAuth] Google Sign-In is unavailable or VITE_GOOGLE_CLIENT_ID is missing.')
      }
      return
    }

    cancelGoogleOneTap()
    setIsLoading(true)

    const startPopup = async () => {
      if (
        !oauthStateRef.current ||
        Date.now() - oauthStateFetchedAtRef.current >= STATE_REFRESH_INTERVAL_MS
      ) {
        await refreshOAuthState()
      }
      await loadGoogleIdentityScript()
      setScriptLoaded(true)
      const client = initCodeClient(clientId, oauthStateRef.current)
      if (client) {
        codeClientRef.current = client
        client.requestCode()
      } else {
        setIsLoading(false)
      }
    }

    startPopup().catch((err) => {
      setIsLoading(false)
      onErrorRef.current?.(err instanceof Error ? err : new Error('Failed to load Google Sign-In'))
    })
  }, [clientId, initCodeClient, isAvailable, refreshOAuthState])

  return {
    signInWithGoogle,
    isAvailable,
    isLoading,
    isInApp,
    scriptLoaded,
  }
}

export interface UseGoogleOneTapOptions {
  enabled: boolean
  context?: 'signin' | 'signup' | 'use'
  onSuccess: (credential: string) => void | Promise<void>
  onError?: (error: Error) => void
}

export function useGoogleOneTap({
  enabled,
  context = 'signin',
  onSuccess,
  onError,
}: UseGoogleOneTapOptions) {
  const { data: settings } = usePublicSettings()
  const onSuccessRef = useRef(onSuccess)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onSuccessRef.current = onSuccess
    onErrorRef.current = onError
  }, [onSuccess, onError])

  const clientId = settings?.google_client_id || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  const isAvailable = Boolean(clientId) && !isInAppBrowser()

  useEffect(() => {
    if (!enabled || !isAvailable || !clientId || isOneTapDismissedForSession()) {
      return
    }

    let cancelled = false

    loadGoogleIdentityScript()
      .then(() => {
        if (cancelled) return
        const googleId = window.google?.accounts?.id
        if (!googleId) return

        googleId.initialize({
          client_id: clientId,
          context,
          cancel_on_tap_outside: true,
          itp_support: true,
          use_fedcm_for_prompt: true,
          callback: (response) => {
            if (response.credential) {
              Promise.resolve(onSuccessRef.current(response.credential)).catch((err) => {
                onErrorRef.current?.(
                  err instanceof Error ? err : new Error('Google One Tap sign-in failed')
                )
              })
            }
          },
        })

        googleId.prompt((notification) => {
          if (cancelled) return
          if (
            notification.isSkippedMoment() ||
            (notification.isDismissedMoment() &&
              notification.getDismissedReason() !== 'credential_returned')
          ) {
            markOneTapDismissedForSession()
          }
        })
      })
      .catch((err) => {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('[useGoogleOneTap]', err)
        }
      })

    return () => {
      cancelled = true
      cancelGoogleOneTap()
    }
  }, [clientId, context, enabled, isAvailable])
}
