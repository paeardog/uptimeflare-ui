import { useEffect, useState } from 'react'

export type ThemeMode = 'system' | 'light' | 'dark'

function preference(): ThemeMode {
  try {
    const value = localStorage.getItem('theme')
    if (value === 'dark' || value === 'light') return value
  } catch {}
  return 'system'
}

export function useTheme() {
  const [mode, setMode] = useState(preference)
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const theme = mode === 'system' ? (query.matches ? 'dark' : 'light') : mode
      document.documentElement.dataset.theme = theme
      document.documentElement.style.colorScheme = theme
    }
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [mode])
  return {
    mode,
    select: (next: ThemeMode) => {
      setMode(next)
      try {
        localStorage.setItem('theme', next)
      } catch {}
    },
  }
}
