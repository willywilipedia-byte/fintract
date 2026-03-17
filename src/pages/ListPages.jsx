import { useState, useMemo } from 'react'
import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import TransactionItem from '../components/TransactionItem'
import AddModal from '../components/AddModal'
import styles from './ListPage.module.css'

function SummaryCard({ label, value, color }) {
  return (
    <div className={`${styles.sumCard} ${styles['sum_' + color]}`}>
      <div className={styles.sumLabel}>{label}</div>
      <div className={`${styles.sumValue} ${styles['val_' + color]}`}>{value}</div>
    </div>
  )
}

export function IncomePage() {
  const { entries, toIDR, formatAmount } = useFinance()
  const { t } = useLang()
  const [modalOpen, setModalOpen] = useState(false)

  const incomes = useMemo(() => entries.filter(e => e.entryType === 'income').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [entries])
  const fixed = useMemo(() => incomes.filter(e => e.type === 'fixed').reduce((s, e) => s + toIDR(e.amount, e.currency), 0), [incomes, toIDR])
  const variable = useMemo(() => incomes.filter(e => e.type !== 'fixed').reduce((s, e) => s + toIDR(e.amount, e.currency), 0), [incomes, toIDR])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>💰 {t('income')}</h1>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)}>+ {t('add')}</button>
      </div>
      <div className={styles.summaryRow}>
        <SummaryCard label={t('fixedIncome')} value={formatAmount(fixed, 'IDR')} color="green" />
        <SummaryCard label={t('variableIncome')} value={formatAmount(variable, 'IDR')} color="purple" />
      </div>
      <div className={styles.list}>
        {incomes.length === 0
          ? <div className={styles.empty}><div className={styles.emptyIcon}>💰</div><div>{t('noIncome')}</div></div>
          : incomes.map(e => <TransactionItem key={e.id} entry={e} />)
        }
      </div>
      <AddModal open={modalOpen} onClose={() => setModalOpen(false)} defaultType="income" />
    </div>
  )
}

export function ExpensePage() {
  const { entries, toIDR, formatAmount } = useFinance()
  const { t } = useLang()
  const [modalOpen, setModalOpen] = useState(false)

  const expenses = useMemo(() => entries.filter(e => e.entryType === 'expense').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [entries])
  const fixed = useMemo(() => expenses.filter(e => e.type === 'fixed').reduce((s, e) => s + toIDR(e.amount, e.currency), 0), [expenses, toIDR])
  const variable = useMemo(() => expenses.filter(e => e.type !== 'fixed').reduce((s, e) => s + toIDR(e.amount, e.currency), 0), [expenses, toIDR])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>💸 {t('expense')}</h1>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)}>+ {t('add')}</button>
      </div>
      <div className={styles.summaryRow}>
        <SummaryCard label={t('fixedExpense')} value={formatAmount(fixed, 'IDR')} color="red" />
        <SummaryCard label={t('variableExpense')} value={formatAmount(variable, 'IDR')} color="red" />
      </div>
      <div className={styles.list}>
        {expenses.length === 0
          ? <div className={styles.empty}><div className={styles.emptyIcon}>💸</div><div>{t('noExpense')}</div></div>
          : expenses.map(e => <TransactionItem key={e.id} entry={e} />)
        }
      </div>
      <AddModal open={modalOpen} onClose={() => setModalOpen(false)} defaultType="expense" />
    </div>
  )
}

export function LoansPage() {
  const { entries, toIDR, formatAmount } = useFinance()
  const { t, lang } = useLang()
  const [modalOpen, setModalOpen] = useState(false)

  const loans = useMemo(() => entries.filter(e => e.entryType === 'loan').sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)), [entries])

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>🏦 {t('loans')}</h1>
        <button className={styles.addBtn} onClick={() => setModalOpen(true)}>+ {t('add')}</button>
      </div>
      <div className={styles.list}>
        {loans.length === 0
          ? <div className={styles.empty}><div className={styles.emptyIcon}>🏦</div><div>{t('noLoan')}</div></div>
          : loans.map(e => (
            <div key={e.id} className={styles.loanCard}>
              <TransactionItem entry={e} />
              {e.totalDebt > 0 && e.remainingDebt >= 0 && (
                <div className={styles.progress}>
                  <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{ width: Math.min(100, Math.round(((e.totalDebt - e.remainingDebt) / e.totalDebt) * 100)) + '%' }} />
                  </div>
                  <div className={styles.progressLabels}>
                    <span>{Math.min(100, Math.round(((e.totalDebt - e.remainingDebt) / e.totalDebt) * 100))}% {t('paidOff')}</span>
                    <span>{formatAmount(e.remainingDebt, e.currency)} {t('remaining')}</span>
                  </div>
                  {e.installmentsLeft > 0 && <div className={styles.installLeft}>{e.installmentsLeft} {t('installLeft')}</div>}
                </div>
              )}
            </div>
          ))
        }
      </div>
      <AddModal open={modalOpen} onClose={() => setModalOpen(false)} defaultType="loan" />
    </div>
  )
}
