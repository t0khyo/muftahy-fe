import { Fragment } from 'react'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@workspace/ui/lib/utils'

export interface RecoveryStepsProps {
  /** 1-based active step (`1`, `2`, `3`, or `4` when all steps are completed) */
  currentStep: 1 | 2 | 3 | 4
}

export function RecoverySteps({ currentStep }: RecoveryStepsProps) {
  const { t } = useTranslation('auth')

  const steps = [
    { number: 1, label: t('stepEmail') },
    { number: 2, label: t('stepVerify') },
    { number: 3, label: t('stepPassword') },
  ]

  return (
    <nav aria-label={t('forgotPasswordTitle')} className="w-full pt-1 pb-2">
      <ol className="flex items-start justify-between">
        {steps.map((step, index) => {
          const isCompleted = step.number < currentStep
          const isActive = step.number === currentStep
          const state = isCompleted ? 'completed' : isActive ? 'active' : 'inactive'
          const hasNext = index < steps.length - 1

          return (
            <Fragment key={step.number}>
              <li
                data-slot="step-item"
                data-state={state}
                aria-current={isActive ? 'step' : undefined}
                className="flex flex-col items-center gap-2 text-center shrink-0"
              >
                <span
                  data-slot="step-indicator"
                  className={cn(
                    'flex size-9 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-all duration-200',
                    isCompleted && 'bg-foreground text-background border border-foreground',
                    isActive &&
                      'border-2 border-foreground bg-background text-foreground ring-4 ring-foreground/10',
                    !isCompleted &&
                      !isActive &&
                      'border border-border bg-muted/40 text-muted-foreground'
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-4 stroke-[2.5]" aria-hidden="true" />
                  ) : (
                    <span>{step.number}</span>
                  )}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium leading-snug',
                    isActive || isCompleted ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {step.label}
                </span>
              </li>

              {hasNext && (
                <li
                  aria-hidden="true"
                  data-slot="step-separator"
                  className={cn(
                    'mt-4 h-0.5 flex-1 mx-3 rounded-full transition-colors duration-200',
                    isCompleted ? 'bg-foreground/70' : 'bg-border'
                  )}
                />
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
