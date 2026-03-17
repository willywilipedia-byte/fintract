import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import { CURRENCIES } from '../utils/constants'
import { downloadFile } from '../utils/helpers'
import styles from './Settings.module.css'

export default function Settings() {
  const { settings, saveSettings, clearAll, entries } = useFinance()
  const { t, lang, toggle } = useLang()

  const update = (key, val) => saveSettings({ ...settings, [key]: val })

  const handleClear = () => {
    if (window.confirm(t('clearConfirm'))) clearAll()
  }

  const handleExportAll = () => {
    const data = JSON.stringify({ entries, settings, exportedAt: new Date().toISOString() }, null, 2)
    downloadFile('fintrack_backup.json', 'application/json', data)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>⚙️ {t('settings')}</h1>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>{lang === 'id' ? 'Preferensi' : 'Preferences'}</div>

        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <div className={styles.itemTitle}>{t('language')}</div>
          </div>
          <button className={styles.langToggle} onClick={toggle}>
            {lang === 'id' ? '🇮🇩 Indonesia' : '🇺🇸 English'}
          </button>
        </div>

        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <div className={styles.itemTitle}>{t('defaultCurrency')}</div>
          </div>
          <select className={styles.select} value={settings.defaultCurrency || 'IDR'} onChange={e => update('defaultCurrency', e.target.value)}>
            {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <div className={styles.itemTitle}>{t('dueDateReminder')}</div>
            <div className={styles.itemSub}>{t('reminderSub')}</div>
          </div>
          <button
            className={`${styles.toggle} ${settings.reminder ? styles.toggleOn : ''}`}
            onClick={() => update('reminder', !settings.reminder)}
          >
            <span className={styles.toggleThumb} />
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>{lang === 'id' ? 'Data' : 'Data'}</div>

        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <div className={styles.itemTitle}>{t('exportAll')}</div>
            <div className={styles.itemSub}>{entries.length} {t('entries')}</div>
          </div>
          <button className={styles.actionBtn} onClick={handleExportAll}>↓ JSON</button>
        </div>

        <div className={styles.item}>
          <div className={styles.itemLeft}>
            <div className={styles.itemTitle} style={{ color: 'var(--red)' }}>{t('clearAllData')}</div>
            <div className={styles.itemSub} style={{ color: 'var(--red)', opacity: 0.7 }}>{lang === 'id' ? 'Tidak bisa dikembalikan' : 'Cannot be undone'}</div>
          </div>
          <button className={`${styles.actionBtn} ${styles.dangerBtn}`} onClick={handleClear}>🗑 {t('delete')}</button>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerText}>FinTrack v1.0.0</div>
        <div className={styles.footerSub}>{t('dataStoredLocally')}</div>
      </div>
    </div>
  )
}
