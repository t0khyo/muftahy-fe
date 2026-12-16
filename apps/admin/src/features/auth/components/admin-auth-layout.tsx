import * as React from 'react'
import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Globe, Moon, Sun } from 'lucide-react'
import { Button } from '@workspace/ui/components/button'
import { useTheme } from '../../../app/theme-context'
import { cn } from '@workspace/ui/lib/utils'
import { BrandHorizontalLogo } from '../../../components/brand-logo'

export interface AdminAuthLayoutProps {
  children: React.ReactNode
  className?: string
}

export function AdminAuthLayout({ children, className }: AdminAuthLayoutProps) {
  const { lang = 'en' } = useParams<{ lang: string }>()
  const { t } = useTranslation('admin')
  const { theme, setTheme } = useTheme()

  const otherLang = lang === 'ar' ? 'en' : 'ar'
  const otherLangLabel = lang === 'ar' ? 'English' : 'العربية'

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="flex min-h-svh w-full flex-col justify-between bg-muted/40 p-6 md:p-10 text-foreground">
      {/* Top utility bar */}
      <header className="flex w-full items-center justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          aria-label={t('common.toggleTheme', 'Toggle theme')}
          className="h-8 w-8 p-0"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Button
          nativeButton={false}
          variant="ghost"
          size="sm"
          render={<Link to={`/${otherLang}/login`} />}
          className="h-8 gap-1.5 text-xs"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{otherLangLabel}</span>
        </Button>
      </header>

      {/* Centered login-03 container */}
      <main className="my-auto flex w-full flex-col items-center justify-center py-6">
        <div className={cn('auth-enter flex w-full max-w-sm flex-col gap-6', className)}>
          <div className="flex items-center justify-center">
            <BrandHorizontalLogo
              lang={lang}
              alt={t('title', 'Muftahy')}
              className="h-8 w-auto"
            />
          </div>
          {children}
        </div>
      </main>

      {/* Footer info */}
      <footer className="text-center text-xs text-muted-foreground">
        <p>© 2026 Muftahy · {t('subtitle', 'Store Management Console')}</p>
      </footer>
    </div>
  )
}
