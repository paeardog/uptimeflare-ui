import { MaintenanceConfig, MonitorTarget } from '@/types/config'
import { useTranslation } from 'react-i18next'

export default function MaintenanceAlert({
  maintenance,
  upcoming = false,
}: {
  maintenance: Omit<MaintenanceConfig, 'monitors'> & { monitors?: (MonitorTarget | undefined)[] }
  upcoming?: boolean
}) {
  const { t } = useTranslation('common')
  const tagLabel = upcoming ? t('Upcoming').replace(/[[\]]/g, '').trim() : t('Maintenance')

  return (
    <div className={`alert ${upcoming ? 'alert-upcoming' : 'alert-active'}`}>
      <div className="alert-head">
        <h3 className="alert-title">
          {(upcoming ? `${t('Upcoming').trim()} ` : '') + (maintenance.title || t('Scheduled Maintenance'))}
        </h3>
        <span className="tag">{tagLabel}</span>
      </div>

      <div className="alert-dates">
        <b>{upcoming ? t('Scheduled for') : t('From')}</b>
        <span>{new Date(maintenance.start).toLocaleString()}</span>
        <b>{upcoming ? t('Expected end') : t('To')}</b>
        <span>
          {maintenance.end ? new Date(maintenance.end).toLocaleString() : t('Until further notice')}
        </span>
      </div>

      {maintenance.body ? <p className="alert-body">{maintenance.body}</p> : null}

      {maintenance.monitors && maintenance.monitors.length > 0 && (
        <div className="alert-extra">
          <b>{t('Affected components')}</b>
          <ul>
            {maintenance.monitors.map((comp, compIdx) => (
              <li key={compIdx}>{comp?.name ?? t('MONITOR ID NOT FOUND')}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
