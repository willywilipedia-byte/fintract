import { useState, useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import TransactionItem from '../components/TransactionItem'
import AddModal from '../components/AddModal'
import { getMonthLabels, getMonthlyData } from '../utils/helpers'
import styles from './Dashboard.module.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export default function Dashboard() {
  const { entries, toIDR, formatAmount, getUpcomingDue, settings } = useFinance()
  const { t, lang } = useLang()
  const [modalOpen, setModalOpen] = useState(false)

  const upcomingDue = getUpcomingDue()

  const summary = useMemo(() => {
    const now = new Date()
    const thisMonth = entries.filter(e => {
      const d = new Date(e.date || e.dueDate)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    const totalIncome = thisMonth.filter(e => e.entryType === 'income').reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    const totalExpense = thisMonth.filter(e => e.entryType === 'expense').reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    const totalLoan = entries.filter(e => e.entryType === 'loan' && e.isActive !== false).reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    return { totalIncome, totalExpense, totalLoan, balance: totalIncome - totalExpense - totalLoan }
  }, [entries, toIDR])

  const chartData = useMemo(() => {
    const labels = getMonthLabels(6, lang)
    const data = getMonthlyData(entries, 6, toIDR)
    return {
      labels,
      datasets: [
        { label: t('income'), data: data.map(d => Math.round(d.income / 1000000)), backgroundColor: '#059669', borderRadius: 4 },
        { label: t('expense'), data: data.map(d => Math.round(d.expense / 1000000)), backgroundColor: '#dc2626', borderRadius: 4 },
        { label: t('loans'), data: data.map(d => Math.round(d.loan / 1000000)), backgroundColor: '#d97706', borderRadius: 4 },
      ]
    }
  }, [entries, toIDR, lang, t])

  const recent = useMemo(() => [...entries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8), [entries])

  return (
    <div className={styles.page}>
      {upcomingDue.length > 0 && settings.reminder && (
        <div className={styles.alert}>
          ⚠️ {upcomingDue.length} {t('upcomingDue')}: {upcomingDue.map(l => l.desc).join(', ')}
        </div>
      )}

      <div className={styles.grid}>
        {[
          { label: t('totalIncome'), value: formatAmount(summary.totalIncome, 'IDR'), color: 'green' },
          { label: t('totalExpense'), value: formatAmount(summary.totalExpense, 'IDR'), color: 'red' },
          { label: t('monthlyLoan'), value: formatAmount(summary.totalLoan, 'IDR'), color: 'amber' },
          { label: t('netBalance'), value: formatAmount(summary.balance, 'IDR'), color: 'blue', sub: t('balanceSub') },
        ].map(card => (
          <div key={card.label} className={`${styles.card} ${styles['card_' + card.color]}`}>
            <div className={styles.cardLabel}>{card.label}</div>
            <div className={`${styles.cardValue} ${styles['val_' + card.color]}`}>{card.value}</div>
            {card.sub && <div className={styles.cardSub}>{card.sub}</div>}
          </div>
        ))}
      </div>

      <div className={styles.chartCard}>
        <div className={styles.sectionTitle}>{t('monthlyOverview')}</div>
        <div className={styles.chartWrap}>
          <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 10 } } }, y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => v + 'M' } } } }} />
        </div>
      </div>

      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitle}>{t('recentTx')}</div>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)}>+ {t('add')}</button>
      </div>

      <div className={styles.list}>
        {recent.length === 0
          ? <div className={styles.empty}><div className={styles.emptyIcon}>📋</div><div>{t('noData')}</div></div>
          : recent.map(e => <TransactionItem key={e.id} entry={e} />)
        }
      </div>

      <AddModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
