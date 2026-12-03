// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  formatDescriptionHtml,
  isRichTextEmpty,
  richTextToPlainText,
  sanitizeRichTextHtml,
} from './rich-text'

describe('rich-text utilities', () => {
  describe('richTextToPlainText & isRichTextEmpty', () => {
    it('treats null, empty strings, and empty editor paragraphs as empty', () => {
      expect(isRichTextEmpty(null)).toBe(true)
      expect(isRichTextEmpty(undefined)).toBe(true)
      expect(isRichTextEmpty('')).toBe(true)
      expect(isRichTextEmpty('   ')).toBe(true)
      expect(isRichTextEmpty('<p></p>')).toBe(true)
      expect(isRichTextEmpty('<p><br></p>')).toBe(true)
      expect(isRichTextEmpty('<p><br /></p>')).toBe(true)
      expect(isRichTextEmpty('<p>&nbsp;</p>')).toBe(true)
      expect(isRichTextEmpty('<p><strong>  </strong></p>')).toBe(true)
    })

    it('extracts plain text cleanly across block boundaries and lists', () => {
      const html =
        '<h2>Features</h2><p><strong>Genuine</strong> license key.</p><ul><li>Instant delivery</li><li>Lifetime &amp; official updates</li></ul>'
      expect(isRichTextEmpty(html)).toBe(false)
      expect(richTextToPlainText(html)).toBe(
        'Features Genuine license key. Instant delivery Lifetime & official updates',
      )
    })

    it('preserves plain-text strings and Arabic RTL content with Western digits', () => {
      expect(richTextToPlainText('مفتاح ويندوز 11 أصلي')).toBe('مفتاح ويندوز 11 أصلي')
      expect(richTextToPlainText('<p>تفعيل لجهاز واحد 100%</p>')).toBe('تفعيل لجهاز واحد 100%')
    })
  })

  describe('sanitizeRichTextHtml', () => {
    it('preserves allowlisted formatting tags and adds rel="noopener noreferrer" to _blank links', () => {
      const dirty =
        '<h2>Overview</h2><p>Includes <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strike</s>, and <code>WIN11</code>.</p><ul><li>Item 1</li></ul><blockquote>Note</blockquote><hr><a href="https://example.com" target="_blank">Official site</a>'
      const clean = sanitizeRichTextHtml(dirty)

      expect(clean).toContain('<h2>Overview</h2>')
      expect(clean).toContain('<strong>bold</strong>')
      expect(clean).toContain('<em>italic</em>')
      expect(clean).toContain('<u>underline</u>')
      expect(clean).toContain('<s>strike</s>')
      expect(clean).toContain('<code>WIN11</code>')
      expect(clean).toContain('<ul><li>Item 1</li></ul>')
      expect(clean).toContain('<blockquote>Note</blockquote>')
      expect(clean).toContain('<hr>')
      expect(clean).toContain('href="https://example.com"')
      expect(clean).toContain('target="_blank"')
      expect(clean).toContain('rel="noopener noreferrer"')
    })

    it('strips XSS payloads, event handlers, disallowed tags, inline styles, and dangerous hrefs', () => {
      const xss =
        '<p style="color:red" onclick="alert(1)">Hello</p><script>alert("xss")</script><img src="x" onerror="alert(1)" /><iframe src="https://evil.test"></iframe><a href="javascript:alert(1)">Click</a><a href="data:text/html,<script>alert(1)</script>">Bad</a>'
      const clean = sanitizeRichTextHtml(xss)

      expect(clean).not.toContain('<script')
      expect(clean).not.toContain('<img')
      expect(clean).not.toContain('<iframe')
      expect(clean).not.toContain('onerror')
      expect(clean).not.toContain('onclick')
      expect(clean).not.toContain('style=')
      expect(clean).not.toContain('javascript:')
      expect(clean).not.toContain('data:')
      expect(clean).toContain('<p>Hello</p>')
      expect(clean).toContain('<a>Click</a>')
    })

    it('returns empty string when input sanitizes to no visible text', () => {
      expect(sanitizeRichTextHtml('<script>alert(1)</script>')).toBe('')
      expect(sanitizeRichTextHtml('<p><br></p>')).toBe('')
    })
  })

  describe('formatDescriptionHtml', () => {
    it('wraps legacy plain text paragraphs and line breaks cleanly', () => {
      const legacy = 'Line 1\nLine 2\n\nSecond paragraph with < & >'
      expect(formatDescriptionHtml(legacy)).toBe(
        '<p>Line 1<br>Line 2</p><p>Second paragraph with &lt; &amp; &gt;</p>',
      )
    })

    it('sanitizes existing rich HTML without double-wrapping', () => {
      const html = '<p>مفتاح <strong>أصلي</strong> 100%</p>'
      expect(formatDescriptionHtml(html)).toBe('<p>مفتاح <strong>أصلي</strong> 100%</p>')
    })
  })
})
