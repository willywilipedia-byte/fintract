import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import { CAT_ICONS } from '../utils/constants'
import { getDueDiff, getCategoryLabel } from '../utils/helpers'
import styles from './TransactionItem.module.css'

export default function TransactionItem({ entry, showDelete = true }) {
  const { deleteEntry, formatAmount } = useFinance()
  const { t, lang } = useLang()

  const diff = entry.entryType === 'loan' ? getDueDiff(entry.dueDate) : null
  const isOverdue = diff !== null && diff < 0
  const isSoon = diff !== null && diff >= 0 && diff <= 3

  const handleDelete = () => {
    if (window.confirm(t('deleteConfirm'))) deleteEntry(entry.id)
  }

  const typeColor = entry.entryType === 'income' ? 'income' : entry.entryType === 'loan' ? 'loan' : 'expense'
  const prefix = entry.entryType === 'income' ? '+' : '−'

  return (
    <div className={`${styles.item} ${isOverdue ? styles.overdueItem : isSoon ? styles.soonItem : ''}`}>
      <div className={`${styles.icon} ${styles[typeColor + 'Icon']}`}>
        {CAT_ICONS[entry.category] || '📌'}
      </div>
      <div className={styles.info}>
        <div className={styles.name}>{entry.desc}</div>
        <div className={styles.meta}>
          {getCategoryLabel(entry.category, lang)}
          {' · '}
          {new Date(entry.date || entry.dueDate).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short' })}
          {entry.type && (
            <span className={`${styles.badge} ${entry.type === 'fixed' ? styles.badgeFixed : styles.badgeVariable}`}>
              {entry.type === 'fixed' ? t('fixed') : t('variable')}
            </span>
          )}
        </div>
      </div>
      <div className={styles.right}>
        <div className={`${styles.amount} ${styles[typeColor + 'Amount']}`}>
          {prefix}{formatAmount(entry.amount, entry.currency)}
          <span className={styles.cur}>{entry.currency !== 'IDR' ? ` ${entry.currency}` : ''}</span>
        </div>
        {diff !== null && (
          <div className={`${styles.due} ${isOverdue ? styles.dueOverdue : isSoon ? styles.dueSoon : styles.dueNormal}`}>
            {isOverdue ? `⚠️ ${t('overdue')} ${Math.abs(diff)} ${t('days')}` : `📅 ${t('dueIn')} ${diff} ${t('days')}`}
          </div>
        )}
      </div>
      {showDelete && (
        <button className={styles.delBtn} onClick={handleDelete} title={t('delete')}>✕</button>
      )}
    </div>
  )
}
