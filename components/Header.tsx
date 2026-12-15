import Link from 'next/link'
import type { ThemeMode, useTheme } from '@/util/theme'
import { pageConfig } from '@/uptime.config'
import { PageConfigLink } from '@/types/config'
import { useTranslation } from 'react-i18next'

type Tone = 'up' | 'down' | 'mixed' | 'unknown'

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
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

export default function Header({
  tone,
  theme: { mode: theme, select: selectTheme },
}: {
  tone?: Tone
  theme: ReturnType<typeof useTheme>
}) {
  const { t } = useTranslation('common')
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
          <svg className="brand-mark" data-tone={tone} viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="10" fill="currentColor" />
            <path
              d="M5 17h5l4-9 5 16 3-7h5"
              fill="none"
              stroke="var(--card)"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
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
