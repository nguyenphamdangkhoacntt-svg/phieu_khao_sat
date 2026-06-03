'use client'

import { useEffect, useState } from 'react'

interface StatCardProps {
  label: string
  value: number | string
  icon: React.ReactNode
  color: string
  delay?: number
  suffix?: string
}

function useCountUp(target: number, duration = 1200, delay = 0) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (target === 0) { setCurrent(0); return }
      const start = Date.now()
      const tick = () => {
        const elapsed = Date.now() - start
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setCurrent(Math.round(eased * target))
        if (progress < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, delay)
    return () => clearTimeout(timeout)
  }, [target, duration, delay])

  return current
}

export function StatCard({ label, value, icon, color, delay = 0, suffix }: StatCardProps) {
  const isNumber = typeof value === 'number'
  const displayValue = isNumber ? useCountUp(value, 1000, delay) : value

  return (
    <div
      className="animate-fade-in"
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
    >
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
            <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
              {isNumber ? displayValue.toLocaleString('vi-VN') : displayValue}
              {suffix && <span className="text-base font-normal text-gray-400 ml-1">{suffix}</span>}
            </p>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: color + '15', color }}
          >
            {icon}
          </div>
        </div>
      </div>
    </div>
  )
}
