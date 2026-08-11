import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PiggyBank, PlusCircle, Wallet, List, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react'

interface OnboardingProps {
  open: boolean
  onClose: () => void
}

const STEPS = [
  {
    icon: PiggyBank,
    color: 'from-primary-500 to-primary-700',
    bg: 'bg-primary-50',
    titleKey: 'onboarding.welcomeTitle',
    descKey: 'onboarding.welcomeDesc',
  },
  {
    icon: Wallet,
    color: 'from-teal-500 to-teal-700',
    bg: 'bg-teal-50',
    titleKey: 'onboarding.budgetTitle',
    descKey: 'onboarding.budgetDesc',
  },
  {
    icon: PlusCircle,
    color: 'from-orange-400 to-orange-600',
    bg: 'bg-orange-50',
    titleKey: 'onboarding.expenseTitle',
    descKey: 'onboarding.expenseDesc',
  },
  {
    icon: PiggyBank,
    color: 'from-purple-400 to-purple-600',
    bg: 'bg-purple-50',
    titleKey: 'onboarding.potsTitle',
    descKey: 'onboarding.potsDesc',
  },
  {
    icon: List,
    color: 'from-green-400 to-green-600',
    bg: 'bg-green-50',
    titleKey: 'onboarding.startTitle',
    descKey: 'onboarding.startDesc',
  },
]

export default function Onboarding({ open, onClose }: OnboardingProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)

  if (!open) return null

  const isLast = step === STEPS.length - 1

  const next = () => {
    if (isLast) onClose()
    else setStep(s => s + 1)
  }

  const prev = () => {
    if (step > 0) setStep(s => s - 1)
  }

  const s = STEPS[step]
  const Icon = s.icon

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div className="relative bg-white rounded-3xl shadow-2xl mx-4 w-full max-w-sm overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="flex justify-between items-center px-4 pt-4">
          <span className="text-xs text-gray-400">{step + 1} / {STEPS.length}</span>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>

        {/* Icon */}
        <div className="flex justify-center mt-6 mb-4">
          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}>
            <Icon size={40} className="text-white" />
          </div>
        </div>

        {/* Text */}
        <div className="px-6 text-center">
          <h2 className={`text-xl font-bold ${step === 0 ? 'text-primary-900' : 'text-gray-900'} mb-2`}>
            {t(s.titleKey)}
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-2">
            {t(s.descKey)}
          </p>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-1.5 my-4">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === step ? 'bg-primary-600 w-6' : 'bg-gray-300'}`}
            />
          ))}
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 px-6 pb-6">
          <button
            onClick={prev}
            disabled={step === 0}
            className="p-2 rounded-xl bg-gray-100 text-gray-400 disabled:opacity-30 active:scale-90 transition-transform"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            className="flex-1 bg-primary-700 text-white rounded-xl py-3 font-medium text-sm flex items-center justify-center gap-2 shadow-md shadow-primary-200 active:scale-95 transition-transform"
          >
            {isLast ? t('onboarding.getStarted') : t('onboarding.next')}
            {!isLast && <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  )
}
