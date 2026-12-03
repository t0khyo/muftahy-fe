import * as React from 'react'

export function useThrottle<T extends unknown[]>(
  callback: (...args: T) => void,
  delay: number,
): (...args: T) => void {
  const callbackRef = React.useRef(callback)
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastArgsRef = React.useRef<T | null>(null)

  React.useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return React.useCallback(
    (...args: T) => {
      if (delay <= 0) {
        callbackRef.current(...args)
        return
      }

      lastArgsRef.current = args
      if (timerRef.current) {
        return
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null
        if (lastArgsRef.current) {
          callbackRef.current(...lastArgsRef.current)
          lastArgsRef.current = null
        }
      }, delay)
    },
    [delay],
  )
}
