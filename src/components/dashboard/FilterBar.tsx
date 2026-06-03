'use client'

import { FilterOptions, FilterParams } from '@/types'

interface FilterBarProps {
  options: FilterOptions
  filters: FilterParams
  onChange: (filters: FilterParams) => void
}

function Select({
  label,
  value,
  options,
  onChange,
  placeholder,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <div className="flex flex-col gap-1 min-w-[140px]">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="text-sm bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer hover:border-gray-300 transition-colors"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  )
}

export function FilterBar({ options, filters, onChange }: FilterBarProps) {
  const update = (key: keyof FilterParams, value: string) => {
    const updated = { ...filters, [key]: value || undefined }
    // Xóa key nếu value rỗng
    if (!value) delete updated[key]
    // Reset cấp dưới khi thay đổi cấp trên
    if (key === 'xa') { delete updated.ap; delete updated.to }
    if (key === 'ap') { delete updated.to }
    onChange(updated)
  }

  const hasFilters = Object.keys(filters).length > 0

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex items-center gap-2 mr-2">
          <div className="w-1.5 h-6 rounded-full bg-blue-500"></div>
          <span className="text-sm font-semibold text-gray-700">Bộ lọc</span>
        </div>

        {options.xas.length > 0 && (
          <Select
            label="Xã"
            value={filters.xa || ''}
            options={options.xas}
            onChange={(v) => update('xa', v)}
            placeholder="Tất cả xã"
          />
        )}

        {options.aps.length > 0 && (
          <Select
            label="Ấp"
            value={filters.ap || ''}
            options={options.aps}
            onChange={(v) => update('ap', v)}
            placeholder="Tất cả ấp"
          />
        )}

        {options.tos.length > 0 && (
          <Select
            label="Tổ"
            value={filters.to || ''}
            options={options.tos}
            onChange={(v) => update('to', v)}
            placeholder="Tất cả tổ"
          />
        )}

        {options.surveyors.length > 0 && (
          <Select
            label="Người khảo sát"
            value={filters.surveyor || ''}
            options={options.surveyors}
            onChange={(v) => update('surveyor', v)}
            placeholder="Tất cả"
          />
        )}

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Từ ngày</label>
          <input
            type="date"
            value={filters.date_from || ''}
            onChange={(e) => update('date_from', e.target.value)}
            className="text-sm bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer hover:border-gray-300 transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Đến ngày</label>
          <input
            type="date"
            value={filters.date_to || ''}
            onChange={(e) => update('date_to', e.target.value)}
            className="text-sm bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer hover:border-gray-300 transition-colors"
          />
        </div>

        {hasFilters && (
          <button
            onClick={() => onChange({})}
            className="text-sm text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-2.5 rounded-xl transition-colors font-medium border border-transparent hover:border-red-200"
          >
            ✕ Xóa bộ lọc
          </button>
        )}
      </div>
    </div>
  )
}
