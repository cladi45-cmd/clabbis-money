import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Onboarding from './components/Onboarding'
import DashboardPage from './pages/DashboardPage'
import AddExpensePage from './pages/AddExpensePage'
import BudgetPage from './pages/BudgetPage'
import PotsPage from './pages/PotsPage'
import HistoryPage from './pages/HistoryPage'
import TransactionsPage from './pages/TransactionsPage'
import CategoriesPage from './pages/CategoriesPage'
import SettingsPage from './pages/SettingsPage'

const ONBOARD_KEY = 'clabbi_onboarded'

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    // Show onboarding on first visit
    if (!localStorage.getItem(ONBOARD_KEY)) {
      setShowOnboarding(true)
    }
  }, [])

  // Allow any component to trigger onboarding by clearing the flag
  useEffect(() => {
    const handler = () => {
      localStorage.removeItem(ONBOARD_KEY)
      setShowOnboarding(true)
    }
    // @ts-expect-error custom event for cross-component communication
    window.addEventListener('clabbi-show-onboarding', handler)
    return () => window.removeEventListener('clabbi-show-onboarding', handler)
  }, [])

  const handleOnboardingClose = () => {
    setShowOnboarding(false)
    localStorage.setItem(ONBOARD_KEY, '1')
  }

  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/add-expense" element={<AddExpensePage />} />
          <Route path="/budget" element={<BudgetPage />} />
          <Route path="/pots" element={<PotsPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      <Onboarding open={showOnboarding} onClose={handleOnboardingClose} />
    </>
  )
}
