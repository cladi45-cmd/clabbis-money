interface ProgressBarProps {
  spent: number
  budget: number
  color: string
}

export default function ProgressBar({ spent, budget, color }: ProgressBarProps) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0
  const isOverBudget = spent > budget

  return (
    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color} ${isOverBudget ? '!bg-red-500' : ''}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
