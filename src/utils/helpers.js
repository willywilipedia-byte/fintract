import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, LOAN_CATEGORIES } from './constants'

export function getCategoryLabel(value, lang) {
  const all = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES, ...LOAN_CATEGORIES]
  const found = all.find(c => c.value === value)
  if (!found) return value
  return lang === 'en' ? found.labelEn : found.labelId
}

export function getDueDiff(dueDate) {
  if (!dueDate) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0)
  return Math.ceil((due - today) / 86400000)
}

export function getMonthLabels(months, lang) {
  const now = new Date()
  const labels = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    labels.push(d.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', { month: 'short', year: months > 6 ? '2-digit' : undefined }))
  }
  return labels
}

export function getMonthlyData(entries, months, toIDR) {
  const now = new Date()
  const result = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const m = d.getMonth(), y = d.getFullYear()
    const inMonth = (e) => {
      const ed = new Date(e.date || e.dueDate)
      return ed.getMonth() === m && ed.getFullYear() === y
    }
    const incomeTotal = entries.filter(e => e.entryType === 'income' && inMonth(e)).reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    const expenseTotal = entries.filter(e => e.entryType === 'expense' && inMonth(e)).reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    const loanTotal = entries.filter(e => e.entryType === 'loan' && e.isActive !== false).reduce((s, e) => s + toIDR(e.amount, e.currency), 0)
    result.push({ income: incomeTotal, expense: expenseTotal, loan: loanTotal })
  }
  return result
}

export function downloadFile(filename, type, content) {
  const a = document.createElement('a')
  a.href = 'data:' + type + ';charset=utf-8,' + encodeURIComponent(content)
  a.download = filename
  a.click()
}

export function exportToCSV(entries) {
  const headers = ['ID', 'Type', 'Description', 'Amount', 'Currency', 'Category', 'Fixed/Variable', 'Date', 'Due Date', 'Notes']
  const rows = entries.map(e => [e.id, e.entryType, e.desc, e.amount, e.currency, e.category, e.type, e.date, e.dueDate || '', e.notes || ''])
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
  downloadFile('fintrack_export.csv', 'text/csv', csv)
}
