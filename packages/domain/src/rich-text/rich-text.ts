import DOMPurify from 'dompurify'

export const ALLOWED_RICH_TEXT_TAGS = [
  'p',
  'br',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'code',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'a',
] as const

export const ALLOWED_RICH_TEXT_ATTRS = ['href', 'target', 'rel'] as const

const ALLOWED_URI_REGEXP = /^(?:(?:https?|mailto|tel):|[/#])/i
const HTML_MARKUP_REGEX = /<(?:p|h[2-4]|ul|ol|li|blockquote|hr|br|strong|b|em|i|u|s|code|a)\b/i

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_match, dec: string) => {
      const code = Number.parseInt(dec, 10)
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&#x([0-9a-f]+);/gi, (_match, hex: string) => {
      const code = Number.parseInt(hex, 16)
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Extracts normalized plain text from rich-text HTML or plain text.
 * Pure JS (does not rely on `window`/`DOMParser`) so it works safely in Node and browsers.
 */
export function richTextToPlainText(input: string | null | undefined): string {
  if (!input) {
    return ''
  }

  const withBlockSpaces = input
    .replace(/<\s*(?:br|hr)\s*\/?>/gi, ' ')
    .replace(/<\/\s*(?:p|div|li|h[1-6]|blockquote)\s*>/gi, ' ')
    .replace(/<[^>]*>/g, '')

  return decodeHtmlEntities(withBlockSpaces)
    .replace(/\u00A0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Returns true if the HTML or plain-text value contains no visible text content.
 * Catches empty editor outputs like `<p></p>`, `<p><br></p>`, and `<p>&nbsp;</p>`.
 */
export function isRichTextEmpty(input: string | null | undefined): boolean {
  return richTextToPlainText(input).length === 0
}

let isSanitizeHookRegistered = false

function ensureLinkSecurityHook(): void {
  if (isSanitizeHookRegistered || typeof DOMPurify.addHook !== 'function') {
    return
  }

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const target = node.getAttribute('target')
      if (target === '_blank') {
        node.setAttribute('rel', 'noopener noreferrer')
      } else if (target !== null) {
        node.removeAttribute('target')
      }
    }
  })

  isSanitizeHookRegistered = true
}

/**
 * Sanitizes rich-text HTML using a strict DOMPurify allowlist.
 * Forces `rel="noopener noreferrer"` on links opening in a new tab and blocks unsafe URI schemes.
 */
export function sanitizeRichTextHtml(input: string | null | undefined): string {
  if (!input || isRichTextEmpty(input)) {
    return ''
  }

  if (
    typeof globalThis === 'undefined' ||
    !('window' in globalThis) ||
    typeof DOMPurify.sanitize !== 'function'
  ) {
    const plain = richTextToPlainText(input)
    return plain ? `<p>${escapeHtml(plain)}</p>` : ''
  }

  ensureLinkSecurityHook()

  const sanitized = DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [...ALLOWED_RICH_TEXT_TAGS],
    ALLOWED_ATTR: [...ALLOWED_RICH_TEXT_ATTRS],
    ADD_URI_SAFE_ATTR: ['target', 'rel'],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP,
  })

  return isRichTextEmpty(sanitized) ? '' : sanitized.trim()
}

/**
 * Formats either rich-text HTML or legacy plain-text product descriptions
 * into sanitized HTML suitable for storefront rendering.
 */
export function formatDescriptionHtml(input: string | null | undefined): string {
  if (!input || isRichTextEmpty(input)) {
    return ''
  }

  if (HTML_MARKUP_REGEX.test(input)) {
    return sanitizeRichTextHtml(input)
  }

  const paragraphs = input
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0)
    .map((paragraph) => {
      const lines = paragraph.split(/\r?\n/).map((line) => escapeHtml(line))
      return `<p>${lines.join('<br />')}</p>`
    })

  return sanitizeRichTextHtml(paragraphs.join(''))
}
