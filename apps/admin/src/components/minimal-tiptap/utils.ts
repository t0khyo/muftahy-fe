import type { Editor } from '@tiptap/react'

interface ShortcutKeyResult {
  symbol: string
  readable: string
}

export const isClient = (): boolean => typeof window !== 'undefined'

export const isMacOS = (): boolean =>
  isClient() && /Mac|iPhone|iPad|iPod/i.test(window.navigator.platform)

export function getShortcutKey(key: string): ShortcutKeyResult {
  const mac = isMacOS()
  switch (key.toLowerCase()) {
    case 'mod':
      return mac ? { symbol: '⌘', readable: 'Command' } : { symbol: 'Ctrl', readable: 'Control' }
    case 'alt':
      return mac ? { symbol: '⌥', readable: 'Option' } : { symbol: 'Alt', readable: 'Alt' }
    case 'shift':
      return mac ? { symbol: '⇧', readable: 'Shift' } : { symbol: 'Shift', readable: 'Shift' }
    default:
      return { symbol: key, readable: key }
  }
}

export function getShortcutKeys(keys: string[]): ShortcutKeyResult[] {
  return keys.map(getShortcutKey)
}

export function getOutput(editor: Editor): string {
  return editor.isEmpty ? '' : editor.getHTML()
}

const BLOCKED_PROTOCOLS = new Set(['javascript:', 'file:', 'vbscript:', 'data:'])

export function isUrl(
  text: string,
  options: { requireHostname: boolean } = { requireHostname: false },
): boolean {
  if (!text || text.includes('\n')) return false

  try {
    const url = new URL(text)
    if (BLOCKED_PROTOCOLS.has(url.protocol)) {
      return false
    }
    if (url.hostname) {
      return true
    }

    return (
      !options.requireHostname &&
      (url.protocol === 'mailto:' || url.protocol === 'tel:')
    )
  } catch {
    return false
  }
}

export function sanitizeUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined

  const lower = trimmed.toLowerCase()
  for (const blocked of BLOCKED_PROTOCOLS) {
    if (lower.startsWith(blocked)) {
      return undefined
    }
  }

  if (/^(\/|#)/.test(trimmed)) {
    return trimmed
  }

  if (isUrl(trimmed)) {
    return trimmed
  }

  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    const withProtocol = `https://${trimmed}`
    return isUrl(withProtocol, { requireHostname: true }) ? withProtocol : undefined
  }

  return undefined
}
