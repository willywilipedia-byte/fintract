import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { FinanceProvider } from './context/FinanceContext'
import { LangProvider } from './context/LangContext'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import { IncomePage, ExpensePage, LoansPage } from './pages/ListPages'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import styles from './App.module.css'

export default function App() {
  return (
    <LangProvider>
      <FinanceProvider>
        <BrowserRouter>
          <div className={styles.app}>
            <div className={styles.content}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/income" element={<IncomePage />} />
                <Route path="/expense" element={<ExpensePage />} />
                <Route path="/loans" element={<LoansPage />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </div>
            <BottomNav />
          </div>
        </BrowserRouter>
      </FinanceProvider>
    </LangProvider>
  )
}
