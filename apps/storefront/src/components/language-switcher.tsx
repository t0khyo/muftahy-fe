import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import type { SupportedLanguage } from '@workspace/i18n/config'
import { useLanguageSwitch } from './use-language-switch'

export interface LanguageSwitcherProps {
  className?: string
}

export function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const { currentLang, switchLanguage } = useLanguageSwitch()
  const nextLang: SupportedLanguage = currentLang === 'ar' ? 'en' : 'ar'
  const nextShortLabel = currentLang === 'ar' ? 'EN' : 'ع'
  const accessibleLabel =
    currentLang === 'ar' ? 'Switch to English (EN)' : 'التبديل إلى العربية (ع)'

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => switchLanguage(nextLang)}
      aria-label={accessibleLabel}
      className={cn(
        'h-8 px-2.5 text-xs font-semibold rounded-lg text-muted-foreground hover:text-foreground transition-colors cursor-pointer',
        className
      )}
    >
      <span className={currentLang === 'en' ? 'font-arabic text-sm' : 'font-sans text-xs tracking-wider'}>
        {nextShortLabel}
      </span>
    </Button>
  )
}

