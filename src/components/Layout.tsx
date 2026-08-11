import { Outlet } from 'react-router-dom'
import Header from './Header'
import BottomNav from './BottomNav'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F0F6FF]">
      <Header />
      <main className="flex-1 px-4 pt-8 pb-24 safe-top">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
