import { useNavigate } from 'react-router-dom'
import { PiggyBank, Settings, Clock } from 'lucide-react'

export default function Header() {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 bg-primary-700 text-white shadow-lg safe-top">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <PiggyBank size={28} className="text-white" />
          <h1 className="text-lg font-bold tracking-tight">Clabbi's Money</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/history')} className="p-1 active:scale-90 transition-transform">
            <Clock size={20} className="text-white/80" />
          </button>
          <button onClick={() => navigate('/settings')} className="p-1 active:scale-90 transition-transform">
            <Settings size={20} className="text-white/80" />
          </button>
        </div>
      </div>
    </header>
  )
}
