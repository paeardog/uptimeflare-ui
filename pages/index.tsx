import { useState, useEffect } from 'react'
import type { useTheme } from '@/util/theme'
import Head from 'next/head'

import { MonitorTarget } from '@/types/config'
import { maintenances, pageConfig } from '@/uptime.config'
import OverallStatus from '@/components/OverallStatus'
import Header from '@/components/Header'
import MonitorList from '@/components/MonitorList'
import MonitorDetail from '@/components/MonitorDetail'
import Footer from '@/components/Footer'
import { useTranslation } from 'react-i18next'
import { CompactedMonitorStateWrapper, getFromStore } from '@/worker/src/store'

export const runtime = 'experimental-edge'

function readMonitorId() {
  const hash = window.location.hash.slice(1)
  try {
    return decodeURIComponent(hash)
  } catch {
    return hash
  }
}

export default function Home({
  theme,
  compactedStateStr,
  monitors,
}: {
  theme: ReturnType<typeof useTheme>
  compactedStateStr: string | null
  monitors: MonitorTarget[]
  tooltip?: string
  statusPageLink?: string
}) {
  const { t } = useTranslation('common')
  let state = new CompactedMonitorStateWrapper(compactedStateStr).uncompact()

  // Specify monitorId in URL hash to view a specific monitor (can be used in iframe)
  const [monitorId, setMonitorId] = useState(readMonitorId)
  useEffect(() => {
    const update = () => setMonitorId(readMonitorId())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  if (monitorId) {
    const monitor = monitors.find((monitor) => monitor.id === monitorId)
    if (!monitor || !state) {
      return (
        <div className="wrap main">
          <p className="empty">{t('Monitor not found', { id: monitorId })}</p>
        </div>
      )
    }
    return (
      <div className="wrap main">
        <div style={{ maxWidth: '810px', margin: '0 auto' }}>
          <MonitorDetail monitor={monitor} state={state} />
        </div>
      </div>
    )
  }

  const total = state.overallUp + state.overallDown
  const tone =
    total === 0
      ? 'unknown'
      : state.overallUp === 0
      ? 'down'
      : state.overallDown === 0
      ? 'up'
      : 'mixed'

  return (
    <>
      <Head>
        <title>{pageConfig.title}</title>
        <link rel="icon" href={pageConfig.favicon ?? '/favicon.png'} />
      </Head>

      <main>
        <Header theme={theme} tone={tone as 'up' | 'down' | 'mixed' | 'unknown'} />

        <div className="wrap main">
          {state.lastUpdate === 0 ? (
            <p className="empty">{t('Monitor State not defined')}</p>
          ) : (
            <>
              <OverallStatus state={state} monitors={monitors} maintenances={maintenances} />
              <MonitorList monitors={monitors} state={state} />
            </>
          )}
        </div>

        <Footer />
      </main>
    </>
  )
}

export async function getServerSideProps() {
  const { workerConfig } = await import('@/uptime.config')
  // Read state as string from storage, to avoid hitting server-side cpu time limit
  const compactedStateStr = await getFromStore(process.env as any, 'state')

  // Only present these values to client
  const monitors = workerConfig.monitors.map((monitor) => {
    return {
      id: monitor.id,
      name: monitor.name,
      method: monitor.method,
      tooltip: monitor.tooltip ?? null,
      statusPageLink: monitor.statusPageLink ?? null,
      hideLatencyChart: monitor.hideLatencyChart ?? false,
    }
  })

  return { props: { compactedStateStr, monitors } }
}
