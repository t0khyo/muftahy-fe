import { useLayoutEffect } from 'react'
import { serializeJsonLd } from '../../seo/serialize'

export interface JsonLdProps {
  data: Record<string, unknown> | null
}

/**
 * Renders safe JSON-LD script tags and removes any Worker-injected edge JSON-LD
 * once React commits client-side structured data.
 */
export function JsonLd({ data }: JsonLdProps) {
  useLayoutEffect(() => {
    for (const element of document.head.querySelectorAll('[data-edge-meta="jsonld"]')) {
      element.remove()
    }
  }, [data])

  if (!data) {
    return null
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
