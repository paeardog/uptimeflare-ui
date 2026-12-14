import Link from 'next/link'
import { useEffect, useState } from 'react'
import { pageConfig } from '@/uptime.config'
import { PageConfigLink } from '@/types/config'
import { useTranslation } from 'react-i18next'

type ThemeMode = 'system' | 'light' | 'dark'
type Tone = 'up' | 'down' | 'mixed' | 'unknown'

function resolveDark(mode: ThemeMode) {
  return (
    mode === 'dark' ||
    (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  )
}

function applyTheme(mode: ThemeMode) {
  const dark = resolveDark(mode)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z" />
    </svg>
  )
}

function SystemIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export default function Header({ tone }: { tone?: Tone }) {
  const { t } = useTranslation('common')
  const [theme, setTheme] = useState<ThemeMode>('system')

  useEffect(() => {
    const stored = localStorage.getItem('theme')
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      setTheme(stored)
      applyTheme(stored)
    }
  }, [])

  const selectTheme = (mode: ThemeMode) => {
    setTheme(mode)
    localStorage.setItem('theme', mode)
    applyTheme(mode)
  }

  const links = [{ label: t('Incidents'), link: '/incidents' }, ...(pageConfig.links || [])]

  const linkToElement = (link: PageConfigLink, i: number) => (
    <a
      key={i}
      href={link.link}
      target={link.link.startsWith('/') ? undefined : '_blank'}
      rel={link.link.startsWith('/') ? undefined : 'noreferrer'}
      className="nav-link"
      data-active={link.highlight ? true : undefined}
    >
      {link.label}
    </a>
  )

  const modes: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'system', label: t('System theme'), icon: <SystemIcon /> },
    { mode: 'light', label: t('Light'), icon: <SunIcon /> },
    { mode: 'dark', label: t('Dark'), icon: <MoonIcon /> },
  ]

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <div className="brand">
          {tone ? <span className="brand-dot" data-tone={tone} /> : null}
          <div style={{ minWidth: 0 }}>
            <Link href="/" className="site-title">
              {pageConfig.title ?? 'Status'}
            </Link>
            {pageConfig.description ? (
              <div className="site-desc">{pageConfig.description}</div>
            ) : null}
          </div>
        </div>

        <div className="header-side">
          <nav className="nav">{links.map(linkToElement)}</nav>
          <div className="theme-switch" role="group" aria-label={t('Theme')}>
            {modes.map((item) => (
              <button
                key={item.mode}
                type="button"
                className="theme-btn"
                data-active={theme === item.mode ? true : undefined}
                onClick={() => selectTheme(item.mode)}
                title={item.label}
                aria-label={item.label}
                aria-pressed={theme === item.mode}
              >
                {item.icon}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
