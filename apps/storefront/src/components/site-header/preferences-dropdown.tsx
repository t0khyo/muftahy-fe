import { useTranslation } from 'react-i18next'
import { Cog, Globe, Moon, Sun } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import type { SupportedLanguage } from '@workspace/i18n/config'
import { useTheme, type Theme } from '../../app/theme-context'
import { useLanguageSwitch } from '../use-language-switch'

function GlobeMoonIcon({ className = '' }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <Globe className="size-4 shrink-0" />
      <Moon className="absolute -bottom-0.5 -end-0.5 size-2.5 shrink-0 rounded-full bg-background fill-current p-px" />
    </span>
  )
}

export function PreferencesDropdown() {
  const { t } = useTranslation(['header', 'common'])
  const { theme, setTheme } = useTheme()
  const { currentLang, switchLanguage } = useLanguageSwitch()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="size-8 text-foreground/80 hover:text-foreground cursor-pointer"
            aria-label={t('preferences', { ns: 'header' })}
            title={t('preferences', { ns: 'header' })}
          >
            <GlobeMoonIcon className="size-4 shrink-0" />
          </Button>
        }
      />

      <DropdownMenuContent align="end" className="w-48 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('language', { ns: 'header' })}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={currentLang}
            onValueChange={(value) => switchLanguage(value as SupportedLanguage)}
          >
            <DropdownMenuRadioItem value="ar" className="cursor-pointer text-xs font-medium">
              {t('arabic', { ns: 'header' })}
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="en" className="cursor-pointer text-xs font-medium">
              {t('english', { ns: 'header' })}
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1 border-border/60" />

        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('theme', { ns: 'header' })}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) => setTheme(value as Theme)}
          >
            <DropdownMenuRadioItem value="light" className="cursor-pointer gap-2 text-xs font-medium">
              <Sun className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{t('theme.light', { ns: 'common' })}</span>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark" className="cursor-pointer gap-2 text-xs font-medium">
              <Moon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{t('theme.dark', { ns: 'common' })}</span>
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="system" className="cursor-pointer gap-2 text-xs font-medium">
              <Cog className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{t('theme.system', { ns: 'common' })}</span>
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
