import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Headphones, Info } from 'lucide-react'
import { formatDate } from '@workspace/domain/formatters/date'
import type { CommentResponse } from '@workspace/domain/schemas/ticket'
import { Bubble, BubbleContent } from '@workspace/ui/components/bubble'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from '@workspace/ui/components/message'

interface TicketMessageItemProps {
  comment: CommentResponse
}

export function TicketMessageItem({ comment }: TicketMessageItemProps) {
  const { t } = useTranslation('account')
  const { lang = 'ar' } = useParams<{ lang: string }>()

  const formattedTime = formatDate(comment.created_at, {
    locale: lang,
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  if (comment.author_type === 'system') {
    return (
      <div className="flex justify-center py-1">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-3 py-1 text-[11px] text-muted-foreground shadow-2xs">
          <Info className="size-3 shrink-0" aria-hidden="true" />
          <span>{comment.content}</span>
          <span className="opacity-70 tabular-nums">({formattedTime})</span>
        </div>
      </div>
    )
  }

  const isCustomer = comment.author_type === 'customer'

  return (
    <Message align={isCustomer ? 'end' : 'start'}>
      {!isCustomer && (
        <MessageAvatar
          className="size-8 border border-primary/20 bg-primary/10 text-primary"
          aria-hidden="true"
        >
          <Headphones className="size-4" />
        </MessageAvatar>
      )}

      <MessageContent className="gap-1">
        {!isCustomer && (
          <MessageHeader className="text-primary">
            {comment.author_name || t('support.thread.operatorAuthor')}
          </MessageHeader>
        )}

        <Bubble
          variant={isCustomer ? 'default' : 'outline'}
          align={isCustomer ? 'end' : 'start'}
        >
          <BubbleContent className="whitespace-pre-wrap break-words">
            {comment.content}
          </BubbleContent>
        </Bubble>

        <MessageFooter className="text-[11px] tabular-nums">
          {formattedTime}
        </MessageFooter>
      </MessageContent>
    </Message>
  )
}

