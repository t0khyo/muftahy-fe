import * as React from 'react'
import { Toggle } from '@workspace/ui/components/toggle'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'

export interface ToolbarButtonProps extends React.ComponentProps<typeof Toggle> {
  isActive?: boolean
  tooltip?: string
  tooltipSide?: 'top' | 'bottom' | 'left' | 'right'
}

export function ToolbarButton({
  isActive = false,
  children,
  tooltip,
  tooltipSide = 'top',
  className,
  size = 'sm',
  variant = 'default',
  ...props
}: ToolbarButtonProps) {
  const toggleElement = (
    <Toggle
      type="button"
      size={size}
      variant={variant}
      pressed={isActive}
      className={cn(
        'h-8 min-w-8 px-2 text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </Toggle>
  )

  if (!tooltip) {
    return toggleElement
  }

  return (
    <Tooltip>
      <TooltipTrigger render={toggleElement} />
      <TooltipContent side={tooltipSide}>
        <span>{tooltip}</span>
      </TooltipContent>
    </Tooltip>
  )
}
