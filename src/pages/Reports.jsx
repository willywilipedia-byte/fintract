import { useState, useMemo } from 'react'
import { Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import { PIE_COLORS } from '../utils/constants'
import { getMonthLabels, getMonthlyData, getCategoryLabel, exportToCSV, downloadFile } from '../utils/helpers'
import styles from './Reports.module.css'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler)

const PERIODS = [
  { label: '1M', months: 1 },
  { label: '3M', months: 3 },
  { label: '6M', months: 6 },
  { label: '1Y', months: 12 },
]

export default function Reports() {
  const { entries, toIDR, formatAmount } = useFinance()
  const { t, lang } = useLang()
  const [period, setPeriod] = useState(6)

  const monthlyData = useMemo(() => {
    const labels = getMonthLabels(period, lang)
    const data = getMonthlyData(entries, period, toIDR)
    return {
      labels,
      datasets: [
        {
          label: t('income'), data: data.map(d => Math.round(d.income / 1000000)),
          borderColor: '#059669', backgroundColor: 'rgba(5,150,105,0.08)',
          tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#059669'
        },
        {
          label: t('expense'), data: data.map(d => Math.round(d.expense / 1000000)),
          borderColor: '#dc2626', backgroundColor: 'rgba(220,38,38,0.08)',
          tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: '#dc2626'
        },
      ]
    }
  }, [entries, period, toIDR, lang, t])

  const categoryData = useMemo(() => {
    const totals = {}
    entries.filter(e => e.entryType === 'expense').forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + toIDR(e.amount, e.currency)
    })
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 8)
    const total = sorted.reduce((s, [, v]) => s + v, 0)
    return { sorted, total }
  }, [entries, toIDR])

  const pieData = useMemo(() => ({
    labels: categoryData.sorted.map(([k]) => getCategoryLabel(k, lang)),
    datasets: [{ data: categoryData.sorted.map(([, v]) => Math.round(v)), backgroundColor: PIE_COLORS, borderWidth: 0 }]
  }), [categoryData, lang])

  const handleExportCSV = () => exportToCSV(entries)

  const handleExportSummary = () => {
    const rates = { IDR: 1, USD: 16000, EUR: 17500, SGD: 12000, MYR: 3600, JPY: 110, GBP: 20500, AUD: 10500 }
    const totalIncome = entries.filter(e => e.entryType === 'income').reduce((s, e) => s + (parseFloat(e.amount) || 0) * (rates[e.currency] || 1), 0)
    const totalExpense = entries.filter(e => e.entryType === 'expense').reduce((s, e) => s + (parseFloat(e.amount) || 0) * (rates[e.currency] || 1), 0)
    const totalLoan = entries.filter(e => e.entryType === 'loan' && e.isActive !== false).reduce((s, e) => s + (parseFloat(e.amount) || 0) * (rates[e.currency] || 1), 0)
    const text = `FINTRACK — RINGKASAN KEUANGAN\nGenerated: ${new Date().toLocaleDateString('id-ID')}\n${'='.repeat(40)}\nTotal Pemasukan : ${formatAmount(totalIncome, 'IDR')}\nTotal Pengeluaran: ${formatAmount(totalExpense, 'IDR')}\nCicilan Bulanan : ${formatAmount(totalLoan, 'IDR')}\nSaldo Bersih    : ${formatAmount(totalIncome - totalExpense - totalLoan, 'IDR')}\n${'='.repeat(40)}\nTotal Entri: ${entries.length}`
    downloadFile('fintrack_summary.txt', 'text/plain', text)
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>📈 {t('reports')}</h1>

      <div className={styles.periodRow}>
        {PERIODS.map(p => (
          <button key={p.months} className={`${styles.periodBtn} ${period === p.months ? styles.periodActive : ''}`} onClick={() => setPeriod(p.months)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className={styles.chartCard}>
        <div className={styles.cardTitle}>{t('cashFlow')}</div>
        <div className={styles.chartWrap}>
          <Line data={monthlyData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } }, scales: { x: { grid: { display: false }, ticks: { font: { size: 10 } } }, y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => v + 'M' } } } }} />
        </div>
      </div>

      {categoryData.sorted.length > 0 && (
        <>
          <div className={styles.chartCard}>
            <div className={styles.cardTitle}>{t('expenseByCategory')}</div>
            <div className={styles.chartWrap} style={{ height: 200 }}>
              <Doughnut data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 10 } } } }, cutout: '65%' }} />
            </div>
          </div>

          <div className={styles.chartCard}>
            <div className={styles.cardTitle}>{t('expenseByCategory')}</div>
            <div className={styles.catList}>
              {categoryData.sorted.map(([k, v], i) => (
                <div key={k} className={styles.catRow}>
                  <div className={styles.catLabel}>{getCategoryLabel(k, lang)}</div>
                  <div className={styles.catBarWrap}>
                    <div className={styles.catBar} style={{ width: Math.round((v / categoryData.total) * 100) + '%', background: PIE_COLORS[i] }} />
                  </div>
                  <div className={styles.catAmt}>{formatAmount(v, 'IDR').replace('Rp ', '')}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className={styles.exportRow}>
        <button className={styles.exportBtn} onClick={handleExportCSV}>📊 {t('exportCSV')}</button>
        <button className={styles.exportBtn} onClick={handleExportSummary}>📄 {t('exportSummary')}</button>
      </div>
    </div>
  )
}
