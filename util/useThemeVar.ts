import { useEffect, useState } from 'react'

export function useThemeVar(name: string, fallback: string) {
  const [value, setValue] = useState(fallback)

  useEffect(() => {
    const read = () => {
      const resolved = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
      setValue(resolved || fallback)
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [name, fallback])

  return value
}
