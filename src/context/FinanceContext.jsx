import { createContext, useContext, useState, useCallback } from 'react'

const FinanceContext = createContext(null)

const RATES = { IDR: 1, USD: 16000, EUR: 17500, SGD: 12000, MYR: 3600, JPY: 110, GBP: 20500, AUD: 10500 }

export function FinanceProvider({ children }) {
  const [entries, setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ft_entries') || '[]') } catch { return [] }
  })
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ft_settings') || '{"defaultCurrency":"IDR","reminder":true}') } catch { return { defaultCurrency: 'IDR', reminder: true } }
  })

  const saveEntries = (data) => {
    setEntries(data)
    localStorage.setItem('ft_entries', JSON.stringify(data))
  }

  const saveSettings = (data) => {
    setSettings(data)
    localStorage.setItem('ft_settings', JSON.stringify(data))
  }

  const addEntry = useCallback((entry) => {
    const newEntry = { ...entry, id: Date.now().toString(), createdAt: new Date().toISOString() }
    saveEntries([...entries, newEntry])
  }, [entries])

  const deleteEntry = useCallback((id) => {
    saveEntries(entries.filter(e => e.id !== id))
  }, [entries])

  const updateEntry = useCallback((id, data) => {
    saveEntries(entries.map(e => e.id === id ? { ...e, ...data } : e))
  }, [entries])

  const clearAll = useCallback(() => {
    saveEntries([])
  }, [])

  const toIDR = useCallback((amount, currency) => {
    return (parseFloat(amount) || 0) * (RATES[currency] || 1)
  }, [])

  const formatAmount = useCallback((amount, currency) => {
    const SYMBOLS = { IDR: 'Rp', USD: '$', EUR: '€', SGD: 'S$', MYR: 'RM', JPY: '¥', GBP: '£', AUD: 'A$' }
    const sym = SYMBOLS[currency] || currency
    const n = parseFloat(amount) || 0
    if (currency === 'IDR' || currency === 'JPY') {
      return sym + ' ' + Math.round(n).toLocaleString('id-ID')
    }
    return sym + ' ' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
  }, [])

  const getUpcomingDue = useCallback(() => {
    const today = new Date()
    return entries.filter(e => {
      if (e.entryType !== 'loan' || !e.dueDate || e.isActive === false) return false
      const due = new Date(e.dueDate)
      const diff = Math.ceil((due - today) / 86400000)
      return diff >= 0 && diff <= 3
    })
  }, [entries])

  return (
    <FinanceContext.Provider value={{
      entries, settings, addEntry, deleteEntry, updateEntry, clearAll,
      toIDR, formatAmount, getUpcomingDue, saveSettings, RATES
    }}>
      {children}
    </FinanceContext.Provider>
  )
}

export const useFinance = () => useContext(FinanceContext)
