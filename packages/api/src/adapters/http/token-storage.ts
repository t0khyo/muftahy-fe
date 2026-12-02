export interface JwtPayload {
  aud?: string
  exp?: number
  sub?: string
  [key: string]: unknown
}

export function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length < 2 || !parts[1]) return null
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) {
      base64 += '='
    }
    const jsonStr =
      typeof atob === 'function'
        ? atob(base64)
        : typeof Buffer !== 'undefined'
          ? Buffer.from(base64, 'base64').toString('utf-8')
          : null
    if (!jsonStr) return null
    return JSON.parse(jsonStr) as JwtPayload
  } catch {
    return null
  }
}

export interface StoredTokens {
  access_token: string
  token_type?: string
  expires_in?: number
}

export interface TokenSyncEvent {
  type: 'TOKEN_UPDATE' | 'LOGOUT'
  accessToken: string | null
  expiresAt: number | null
}

type TokenChangeListener = (tokens: { accessToken: string | null }) => void

export class TokenStorage {
  private readonly prefix: string
  private readonly expectedAudience?: string
  private readonly listeners = new Set<TokenChangeListener>()
  private readonly channel: BroadcastChannel | null = null
  private accessToken: string | null = null
  private expiresAt: number | null = null

  constructor(prefix: 'muftahy_storefront_' | 'muftahy_admin_' | string, expectedAudience?: string) {
    this.prefix = prefix
    this.expectedAudience = expectedAudience

    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`${this.prefix}auth_sync`)
      this.channel.onmessage = (event: MessageEvent<TokenSyncEvent>) => {
        const msg = event.data
        if (!msg || typeof msg !== 'object') return

        if (msg.type === 'LOGOUT') {
          this.clearTokens({ broadcast: false })
          return
        }

        if (msg.type === 'TOKEN_UPDATE' && msg.accessToken) {
          this.accessToken = msg.accessToken
          this.expiresAt = msg.expiresAt
          this.notifyListeners()
        }
      }
    }
  }

  private notifyListeners(): void {
    const current = this.getAccessToken()
    for (const listener of this.listeners) {
      listener({ accessToken: current })
    }
  }

  getPrefix(): string {
    return this.prefix
  }

  getAccessToken(): string | null {
    const token = this.accessToken
    if (!token) return null

    const payload = parseJwtPayload(token)
    if (payload) {
      // Check audience mismatch: if audience is present and does not match expected, wipe memory
      if (this.expectedAudience && payload.aud && payload.aud !== this.expectedAudience) {
        this.clearTokens({ broadcast: false })
        return null
      }

      if (payload.exp && Date.now() >= payload.exp * 1000) {
        return null
      }
    }

    if (this.expiresAt !== null && Date.now() >= this.expiresAt) {
      return null
    }

    return token
  }

  hasValidToken(): boolean {
    return this.getAccessToken() !== null
  }

  getExpectedAudience(): string | undefined {
    return this.expectedAudience
  }

  getAudience(): string | null {
    const token = this.getAccessToken()
    if (!token) return null
    const payload = parseJwtPayload(token)
    return payload?.aud ?? null
  }

  setTokens(tokens: StoredTokens, options?: { broadcast?: boolean }): void {
    const payload = parseJwtPayload(tokens.access_token)
    if (this.expectedAudience && payload?.aud && payload.aud !== this.expectedAudience) {
      this.clearTokens({ broadcast: false })
      return
    }

    const expiresInSeconds =
      tokens.expires_in ?? (payload?.exp ? payload.exp - Math.floor(Date.now() / 1000) : 900)
    const expiresAt = Date.now() + Math.max(0, expiresInSeconds) * 1000

    this.accessToken = tokens.access_token
    this.expiresAt = expiresAt

    if (options?.broadcast !== false) {
      this.channel?.postMessage({
        type: 'TOKEN_UPDATE',
        accessToken: this.accessToken,
        expiresAt: this.expiresAt,
      } satisfies TokenSyncEvent)
    }

    this.notifyListeners()
  }

  clearTokens(options?: { broadcast?: boolean }): void {
    this.accessToken = null
    this.expiresAt = null

    if (options?.broadcast !== false) {
      this.channel?.postMessage({
        type: 'LOGOUT',
        accessToken: null,
        expiresAt: null,
      } satisfies TokenSyncEvent)
    }

    this.notifyListeners()
  }

  onTokensChanged(callback: TokenChangeListener): () => void {
    this.listeners.add(callback)
    return () => {
      this.listeners.delete(callback)
    }
  }
}
