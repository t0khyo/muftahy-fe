import { getShortcutKeys } from '../utils'

export interface ShortcutKeyProps {
  keys: string[]
}

export function ShortcutKey({ keys }: ShortcutKeyProps) {
  if (keys.length === 0) {
    return null
  }

  const resolved = getShortcutKeys(keys)

  return (
    <span
      dir="ltr"
      aria-label={resolved.map((k) => k.readable).join(' + ')}
      className="inline-flex items-center gap-0.5 text-xs tracking-wider text-muted-foreground"
    >
      {resolved.map((shortcut) => (
        <kbd
          key={shortcut.readable}
          className="inline-block min-w-4 rounded px-1 py-0.5 text-center font-sans text-[11px] font-medium text-muted-foreground"
        >
          {shortcut.symbol}
        </kbd>
      ))}
    </span>
  )
}
