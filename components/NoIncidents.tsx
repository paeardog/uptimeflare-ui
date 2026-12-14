import { useTranslation } from 'react-i18next'

export default function NoIncidentsAlert() {
  const { t } = useTranslation('common')
  return (
    <div className="alert alert-gray">
      <h3 className="alert-title">{t('No incidents in this month')}</h3>
      <p className="alert-body">{t('There are no incidents for this month')}</p>
    </div>
  )
}
