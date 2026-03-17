import { useLocation, useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import styles from './BottomNav.module.css'

const NAV = [
  { path: '/', icon: '📊', labelKey: 'dashboard' },
  { path: '/income', icon: '💰', labelKey: 'income' },
  { path: '/expense', icon: '💸', labelKey: 'expense' },
  { path: '/loans', icon: '🏦', labelKey: 'loans' },
  { path: '/reports', icon: '📈', labelKey: 'reports' },
  { path: '/settings', icon: '⚙️', labelKey: 'settings' },
]

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useLang()

  return (
    <nav className={styles.nav}>
      {NAV.map(item => (
        <button
          key={item.path}
          className={`${styles.item} ${location.pathname === item.path ? styles.active : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className={styles.icon}>{item.icon}</span>
          <span className={styles.label}>{t(item.labelKey)}</span>
        </button>
      ))}
    </nav>
  )
}
