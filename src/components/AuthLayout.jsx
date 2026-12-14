import { useI18n } from '../i18n/context'

// Обёртка для входа и регистрации: слева — что даёт HelpHub, справа — форма
export default function AuthLayout({ title, subtitle, children }) {
  const { t } = useI18n()
  return (
    <div className="hh-card auth-wrap">
      <div className="row g-0">
        <div className="col-md-5 d-none d-md-block">
          <div className="auth-side">
            <div className="auth-logo"><img src="/logo.png" alt="HelpHub" /></div>
            <div>
              <h2 className="mb-4">{t('Добрые дела начинаются с одного отклика')}</h2>
              <ul>
                <li><i className="bi bi-check-circle-fill" />{t('Задачи НКО в вашем городе')}</li>
                <li><i className="bi bi-check-circle-fill" />{t('Фото и карта места работы')}</li>
                <li><i className="bi bi-check-circle-fill" />{t('Напоминание на почту за сутки')}</li>
                <li><i className="bi bi-check-circle-fill" />{t('Учёт отработанных часов')}</li>
              </ul>
            </div>
            <small className="text-white-50">{t('Бесплатно для НКО и волонтёров')}</small>
          </div>
        </div>
        <div className="col-md-7">
          <div className="p-4 p-md-5">
            <img className="brand-logo d-md-none mb-3" src="/logo-mark.png" alt="HelpHub" />
            <h1 className="h2 mb-1">{title}</h1>
            {subtitle && <p className="text-muted mb-4">{subtitle}</p>}
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
