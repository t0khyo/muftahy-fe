import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  Headphones,
  Paperclip,
  Send,
  Loader2,
  AlertCircle,
  FileText,
  Lock,
  Sparkles,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { Card } from '@workspace/ui/components/card'
import { Button } from '@workspace/ui/components/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '@workspace/ui/components/input-group'
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from '@workspace/ui/components/alert'
import {
  Field,
  FieldLabel,
} from '@workspace/ui/components/field'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@workspace/ui/components/message-scroller'
import { Skeleton } from '@workspace/ui/components/skeleton'
import { formatDate } from '@workspace/domain/formatters/date'
import { useTicketDetail, useAddTicketComment } from '../hooks/use-tickets'
import { KeyRevealBlock } from '../components/keys/key-reveal-block'
import { TicketStatusBadge } from '../components/support/ticket-status-badge'
import { TicketMessageItem } from '../components/support/ticket-message-item'

export function TicketThreadPage() {
  const { t } = useTranslation('account')
  const { lang = 'ar', id = '' } = useParams<{ lang: string; id: string }>()
  const { ticket, isLoading, isError, refetch } = useTicketDetail(id)
  const { mutateAsync: addComment, isPending: isAddingComment } = useAddTicketComment(id)

  const [message, setMessage] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const submitComment = async () => {
    if (!message.trim() || isAddingComment) return

    setErrorMsg(null)
    try {
      await addComment(message.trim())
      setMessage('')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('errors.sendMessageFailed')
      setErrorMsg(msg)
    }
  }

  const handleSendComment = async (e: FormEvent) => {
    e.preventDefault()
    await submitComment()
  }

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void submitComment()
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44 rounded-lg" />
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (isError || !ticket) {
    return (
      <Alert variant="destructive" className="flex flex-col items-center justify-center p-8 text-center space-y-4">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <AlertTitle className="font-heading text-lg font-semibold text-foreground">
          {t('common.error', 'Ticket not found or access denied')}
        </AlertTitle>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t('common.retry', 'Try again')}
          </Button>
          <Button size="sm" render={<Link to={`/${lang}/account/support`} />}>
            {t('support.thread.backToTickets')}
          </Button>
        </div>
      </Alert>
    )
  }

  const formattedDate = formatDate(ticket.created_at, {
    locale: lang,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="space-y-6">
      {/* Back to Support */}
      <div>
        <Link
          to={`/${lang}/account/support`}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span>{t('support.thread.backToTickets')}</span>
        </Link>
      </div>

      {/* Ticket Meta Header Card */}
      <Card className="p-4 sm:p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="font-mono text-base sm:text-lg font-bold text-foreground">
                {t('support.ticketNumber', { id: ticket.id.slice(0, 8) })}
              </h2>
              <TicketStatusBadge status={ticket.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {t('support.createdOn', { date: formattedDate })}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-muted/40 p-3 text-xs border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-muted-foreground block text-[11px]">
              {t('support.thread.keyUnderReview')}
            </span>
            <span
              dir="ltr"
              className="inline-block font-mono font-semibold text-foreground"
            >
              {ticket.key_serial}
            </span>
          </div>
        </div>
      </Card>

      {/* Outcome Banner: Replacement Key */}
      {ticket.replacement_key_serial && (
        <Card className="border-emerald-500/40 bg-emerald-500/5 p-4 sm:p-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-5 w-5 shrink-0" />
              <h3 className="font-heading text-base font-bold">
                {t('support.thread.replacementBannerTitle')}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              {t('support.thread.replacementBannerDesc')}
            </p>

            <KeyRevealBlock
              serial={ticket.replacement_key_serial}
              className="border-emerald-500/30 bg-background"
            />
          </div>
        </Card>
      )}

      {/* Outcome Banner: Refund */}
      {ticket.outcome === 'refund' && (
        <Alert className="border-sky-500/30 bg-sky-500/5 text-foreground">
          <RotateCcw className="size-4 text-sky-600 dark:text-sky-400" />
          <AlertTitle className="text-sm font-semibold">
            {t('support.thread.refundBannerTitle')}
          </AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground">
            {t('support.thread.refundBannerDesc')}
          </AlertDescription>
        </Alert>
      )}

      {/* Outcome Banner: Refused */}
      {ticket.outcome === 'refused' && (
        <Alert variant="destructive">
          <XCircle className="size-4" />
          <AlertTitle className="text-sm font-semibold">
            {t('support.thread.refusedBannerTitle')}
          </AlertTitle>
          <AlertDescription className="text-xs">
            {t('support.thread.refusedBannerDesc')}
          </AlertDescription>
        </Alert>
      )}

      {/* Attachments Section (If Any) */}
      {ticket.attachments.length > 0 && (
        <Card className="p-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-foreground">
              {t('support.dialog.attachments')} ({ticket.attachments.length})
            </span>
            <div className="flex flex-wrap gap-2">
              {ticket.attachments.map((att) => (
                <div
                  key={att.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs text-foreground"
                >
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="truncate max-w-[200px]">{att.file_name}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Conversation Messages Thread */}
      <Card className="overflow-hidden p-0 gap-0">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20"
              aria-hidden="true"
            >
              <Headphones className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">
                {t('support.thread.operatorAuthor')}
              </h3>
              <p className="text-xs text-muted-foreground truncate">
                {t('support.title')}
              </p>
            </div>
          </div>
          <TicketStatusBadge status={ticket.status} />
        </div>

        {/* Message Scroller Chat Canvas */}
        <div className="bg-muted/25 h-[360px] sm:h-[420px]">
          <MessageScrollerProvider autoScroll>
            <MessageScroller>
              <MessageScrollerViewport className="px-3 py-4 sm:px-5">
                <MessageScrollerContent className="gap-4">
                  {ticket.comments.map((comment) => (
                    <MessageScrollerItem
                      key={comment.id}
                      messageId={comment.id}
                      scrollAnchor={comment.author_type === 'customer'}
                    >
                      <TicketMessageItem comment={comment} />
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>

        {/* Chat Composer or Locked Notice */}
        <div className="border-t border-border bg-card p-3 sm:px-4 sm:py-3">
          {ticket.is_locked ? (
            <Alert className="bg-muted/60 border-border text-muted-foreground">
              <Lock className="size-4" />
              <AlertDescription className="text-xs">
                {t('support.thread.ticketLocked')}
              </AlertDescription>
            </Alert>
          ) : (
            <form onSubmit={handleSendComment} className="flex flex-col gap-2">
              {errorMsg && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />
                  <AlertDescription className="text-xs">{errorMsg}</AlertDescription>
                </Alert>
              )}
              <Field className="gap-0">
                <FieldLabel htmlFor="reply_content" className="sr-only">
                  {t('support.thread.replyBoxLabel')}
                </FieldLabel>
                <InputGroup className="rounded-2xl bg-background dark:bg-input/30 has-disabled:opacity-100 has-disabled:bg-background dark:has-disabled:bg-input/30">
                  <InputGroupTextarea
                    id="reply_content"
                    rows={1}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={t('support.thread.replyPlaceholder')}
                    disabled={isAddingComment}
                    className="min-h-10 max-h-32 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground"
                  />
                  <InputGroupAddon align="block-end" className="justify-between px-2.5 pb-2">
                    <InputGroupButton
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled
                      aria-label={t('support.dialog.attachments')}
                      title={t('support.dialog.attachments')}
                      className="rounded-full"
                    >
                      <Paperclip />
                    </InputGroupButton>
                    <InputGroupButton
                      type="submit"
                      variant="default"
                      size="icon-sm"
                      disabled={!message.trim() || isAddingComment}
                      aria-label={isAddingComment ? t('support.thread.sending') : t('support.thread.sendReply')}
                      className="rounded-full"
                    >
                      {isAddingComment ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Send className="rtl:-scale-x-100" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </form>
          )}
        </div>
      </Card>
    </div>
  )
}
