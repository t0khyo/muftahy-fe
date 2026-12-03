import './product-description-content.css'
import * as React from 'react'
import { cn } from '@workspace/ui/lib/utils'
import { formatDescriptionHtml, isRichTextEmpty } from '@workspace/domain/rich-text/rich-text'

export interface ProductDescriptionContentProps {
  content: string | null | undefined
  className?: string
}

export function ProductDescriptionContent({
  content,
  className,
}: ProductDescriptionContentProps) {
  const isEmpty = isRichTextEmpty(content)
  const safeHtml = React.useMemo(
    () => (isEmpty ? '' : formatDescriptionHtml(content)),
    [content, isEmpty],
  )

  if (!safeHtml) {
    return null
  }

  return (
    <div
      className={cn('rich-text-content text-start', className)}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  )
}
