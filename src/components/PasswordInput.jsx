import { useState } from 'react'
import { useI18n } from '../i18n/context'

// Поле пароля с кнопкой-глазом: показать / скрыть введённый пароль
export default function PasswordInput({ className = 'form-control', ...props }) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  return (
    <div className="input-icon password-input">
      <i className="bi bi-lock" />
      <input {...props} type={shown ? 'text' : 'password'} className={className} />
      <button type="button" className="password-toggle" onClick={() => setShown((v) => !v)}
        aria-label={shown ? t('Скрыть пароль') : t('Показать пароль')} title={shown ? t('Скрыть пароль') : t('Показать пароль')}>
        <i className={`bi bi-${shown ? 'eye-slash' : 'eye'}`} />
      </button>
    </div>
  )
}
