import * as React from 'react'
import type { Editor } from '@tiptap/react'
import type { VariantProps } from 'class-variance-authority'
import { ChevronDown } from 'lucide-react'
import { Toggle, type toggleVariants } from '@workspace/ui/components/toggle'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { cn } from '@workspace/ui/lib/utils'
import type { FormatAction } from '../types'
import { getShortcutKey } from '../utils'
import { ToolbarButton } from './toolbar-button'
import { ShortcutKey } from './shortcut-key'

export interface ToolbarSectionProps extends VariantProps<typeof toggleVariants> {
  editor: Editor
  actions: FormatAction[]
  activeActions?: string[]
  mainActionCount?: number
  dropdownIcon?: React.ReactNode
  dropdownTooltip: string
  dropdownClassName?: string
}

export function ToolbarSection({
  editor,
  actions,
  activeActions,
  mainActionCount = 0,
  dropdownIcon,
  dropdownTooltip,
  dropdownClassName,
  size = 'sm',
  variant = 'default',
}: ToolbarSectionProps) {
  const { mainActions, dropdownActions } = React.useMemo(() => {
    const allowedValues = activeActions ?? actions.map((action) => action.value)
    const sorted = actions
      .filter((action) => allowedValues.includes(action.value))
      .sort((a, b) => allowedValues.indexOf(a.value) - allowedValues.indexOf(b.value))

    return {
      mainActions: sorted.slice(0, mainActionCount),
      dropdownActions: sorted.slice(mainActionCount),
    }
  }, [actions, activeActions, mainActionCount])

  const isDropdownActive = dropdownActions.some((action) => action.isActive(editor))

  return (
    <>
      {mainActions.map((action) => {
        const shortcutHint = action.shortcuts
          .map((key) => getShortcutKey(key).symbol)
          .join(' ')
        const tooltipLabel = shortcutHint ? `${action.label} (${shortcutHint})` : action.label

        return (
          <ToolbarButton
            key={action.value}
            onClick={() => action.action(editor)}
            disabled={!action.canExecute(editor)}
            isActive={action.isActive(editor)}
            tooltip={tooltipLabel}
            aria-label={action.label}
            size={size}
            variant={variant}
          >
            {action.icon}
          </ToolbarButton>
        )
      })}

      {dropdownActions.length > 0 && (
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  render={
                    <Toggle
                      type="button"
                      size={size}
                      variant={variant}
                      pressed={isDropdownActive}
                      aria-label={dropdownTooltip}
                      className={cn(
                        'h-8 min-w-8 gap-0.5 px-2 text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground',
                        dropdownClassName,
                      )}
                    />
                  }
                >
                  {dropdownIcon ?? <ChevronDown className="size-4" aria-hidden="true" />}
                </DropdownMenuTrigger>
              }
            />
            <TooltipContent>
              <span>{dropdownTooltip}</span>
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="start" className="w-52">
            {dropdownActions.map((action) => (
              <DropdownMenuItem
                key={action.value}
                onClick={() => action.action(editor)}
                disabled={!action.canExecute(editor)}
                className={cn('flex items-center justify-between gap-3', {
                  'bg-accent text-accent-foreground': action.isActive(editor),
                })}
                aria-label={action.label}
              >
                <span className="flex items-center gap-2">
                  {action.icon}
                  <span>{action.label}</span>
                </span>
                <ShortcutKey keys={action.shortcuts} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </>
  )
}
