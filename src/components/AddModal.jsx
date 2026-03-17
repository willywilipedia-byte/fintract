import { useState, useEffect } from 'react'
import { useFinance } from '../context/FinanceContext'
import { useLang } from '../context/LangContext'
import { CURRENCIES, INCOME_CATEGORIES, EXPENSE_CATEGORIES, LOAN_CATEGORIES } from '../utils/constants'
import styles from './AddModal.module.css'

const TABS = ['income', 'expense', 'loan']

function formatRibuan(val) {
  if (!val && val !== 0) return ''
  const raw = val.toString().replace(/\./g, '')
  const num = parseInt(raw)
  if (isNaN(num)) return ''
  return num.toLocaleString('id-ID')
}

function parseRibuan(val) {
  return val.toString().replace(/\./g, '')
}

export default function AddModal({ open, onClose, defaultType = 'income' }) {
  const { addEntry, settings } = useFinance()
  const { t, lang } = useLang()
  const [type, setType] = useState(defaultType)
  const [form, setForm] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setType(defaultType)
      setForm({ date: new Date().toISOString().split('T')[0], currency: settings.defaultCurrency || 'IDR' })
      setError('')
    }
  }, [open, defaultType, settings.defaultCurrency])

  const cats = type === 'income' ? INCOME_CATEGORIES : type === 'expense' ? EXPENSE_CATEGORIES : LOAN_CATEGORIES
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleAmountChange = (key, val) => {
    const raw = parseRibuan(val)
    if (/^\d*$/.test(raw)) set(key, raw)
  }

  const handleSubmit = () => {
    if (!form.desc?.trim()) return setError(lang === 'id' ? 'Keterangan wajib diisi' : 'Description is required')
    if (!form.amount || parseFloat(form.amount) <= 0) return setError(lang === 'id' ? 'Jumlah harus lebih dari 0' : 'Amount must be greater than 0')
    addEntry({
      entryType: type,
      desc: form.desc.trim(),
      amount: parseFloat(form.amount),
      currency: form.currency || 'IDR',
      category: form.category || cats[0].value,
      type: form.fixedType || 'fixed',
      date: form.date || new Date().toISOString().split('T')[0],
      dueDate: form.dueDate || null,
      totalDebt: parseFloat(form.totalDebt) || 0,
      remainingDebt: parseFloat(form.remainingDebt) || 0,
      installmentsLeft: parseInt(form.installmentsLeft) || 0,
      notes: form.notes || '',
      isActive: true,
    })
    onClose()
  }

  if (!open) return null

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>{t('addTransaction')}</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.tabs}>
          {TABS.map(tab => (
            <button key={tab} className={`${styles.tab} ${type === tab ? styles.tabActive : ''}`} onClick={() => setType(tab)}>
              {tab === 'income' ? '💰 ' : tab === 'expense' ? '💸 ' : '🏦 '}{t(tab)}
            </button>
          ))}
        </div>

        <div className={styles.body}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.field}>
            <label className={styles.label}>{t('description')}</label>
            <input className={styles.input} value={form.desc || ''} onChange={e => set('desc', e.target.value)} placeholder={lang === 'id' ? 'Contoh: Gaji, Listrik, KPR...' : 'e.g. Salary, Electric bill...'} />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>{t('amount')}</label>
              <input
                className={styles.input}
                type="text"
                inputMode="numeric"
                value={formatRibuan(form.amount)}
                onChange={e => handleAmountChange('amount', e.target.value)}
                placeholder="0"
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>{t('currency')}</label>
              <select className={styles.select} value={form.currency || 'IDR'} onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>{t('category')}</label>
              <select className={styles.select} value={form.category || cats[0].value} onChange={e => set('category', e.target.value)}>
                {cats.map(c => <option key={c.value} value={c.value}>{lang === 'en' ? c.labelEn : c.labelId}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>{t('type')}</label>
              <select className={styles.select} value={form.fixedType || 'fixed'} onChange={e => set('fixedType', e.target.value)}>
                <option value="fixed">{t('fixed')}</option>
                <option value="variable">{t('variable')}</option>
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>{t('date')}</label>
              <input className={styles.input} type="date" value={form.date || ''} onChange={e => set('date', e.target.value)} />
            </div>
            {type === 'loan' && (
              <div className={styles.field}>
                <label className={styles.label}>{t('dueDate')}</label>
                <input className={styles.input} type="date" value={form.dueDate || ''} onChange={e => set('dueDate', e.target.value)} />
              </div>
            )}
          </div>

          {type === 'loan' && (
            <>
              <div className={styles.row}>
                <div className={styles.field}>
                  <label className={styles.label}>{t('totalDebt')}</label>
                  <input
                    className={styles.input}
                    type="text"
                    inputMode="numeric"
                    value={formatRibuan(form.totalDebt)}
                    onChange={e => handleAmountChange('totalDebt', e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>{t('remainingDebt')}</label>
                  <input
                    className={styles.input}
                    type="text"
                    inputMode="numeric"
                    value={formatRibuan(form.remainingDebt)}
                    onChange={e => handleAmountChange('remainingDebt', e.target.value)}
                    placeholder="0"
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>{t('installmentsLeft')}</label>
                <input className={styles.input} type="number" min="0" value={form.installmentsLeft || ''} onChange={e => set('installmentsLeft', e.target.value)} placeholder="12" />
              </div>
            </>
          )}

          <div className={styles.field}>
            <label className={styles.label}>{t('notes')} <span className={styles.optional}>({t('optional')})</span></label>
            <input className={styles.input} value={form.notes || ''} onChange={e => set('notes', e.target.value)} placeholder="..." />
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>{t('cancel')}</button>
          <button className={styles.saveBtn} onClick={handleSubmit}>💾 {t('save')}</button>
        </div>
      </div>
    </div>
  )
}