'use client'

import { useState, useEffect, useCallback } from 'react'
import { FilterBar } from '@/components/dashboard/FilterBar'
import { StatCard } from '@/components/dashboard/StatCard'
import { RankingTable } from '@/components/dashboard/RankingTable'
import { SurveyorBarChart, ApBarChart, ApPieChart, ToBarChart, DailyLineChart } from '@/components/charts/Charts'
import type { FilterParams, StatsOverview, SurveyorStat, ApStat, ToStat, DailyStat, FilterOptions } from '@/types'
import { format, parseISO } from 'date-fns'

interface StatsData {
  overview: StatsOverview
  surveyors: SurveyorStat[]
  aps: ApStat[]
  tos: ToStat[]
  daily: DailyStat[]
  filterOptions: FilterOptions
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  try { return format(parseISO(dateStr), 'dd/MM/yyyy') } catch { return dateStr }
}

export default function DashboardPage() {
  const [filters, setFilters] = useState<FilterParams>({})
  const [data, setData] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async (currentFilters: FilterParams) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      Object.entries(currentFilters).forEach(([k, v]) => {
        if (v) params.set(k, v)
      })
      const res = await fetch(`/api/stats?${params.toString()}`)
      if (!res.ok) throw new Error('Không thể tải dữ liệu')
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setData(json)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData(filters)
  }, [filters, fetchData])

  const handleFilterChange = (newFilters: FilterParams) => {
    setFilters(newFilters)
  }

  // --- LOGIC HIỂN THỊ ĐÃ ĐƯỢC CẬP NHẬT ---
  const hasData = data ? data.overview.total_surveys > 0 : false;
  const hasActiveFilters = Object.keys(filters).length > 0;
  
  // Trạng thái 1: Chưa từng upload dữ liệu (không có data VÀ không có bộ lọc)
  const isCompletelyEmpty = !loading && !error && !hasData && !hasActiveFilters;
  
  // Trạng thái 2: Đã có dữ liệu gốc (cho phép render FilterBar)
  const shouldShowContent = data && !isCompletelyEmpty;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f4f6fb' }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                </svg>
              </div>
              <div>
                <h1 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
                  Khảo Sát Hộ Dân
                </h1>
                <p className="text-xs text-gray-400">Theo dõi tiến độ khảo sát</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {loading && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  Đang tải...
                </div>
              )}
              <a
                href="/admin"
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2 rounded-lg transition-colors font-medium"
              >
                Upload Excel
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Giao diện "Chưa có dữ liệu" - Chỉ hiện khi db trống hoàn toàn */}
        {isCompletelyEmpty && (
          <div className="bg-white rounded-2xl p-16 text-center shadow-sm border border-gray-100">
            <div className="text-6xl mb-4">📂</div>
            <h2 className="text-xl font-bold text-gray-700 mb-2" style={{ fontFamily: 'Lexend, sans-serif' }}>
              Chưa có dữ liệu
            </h2>
            <p className="text-gray-500 text-sm mb-6">Upload file Excel để bắt đầu xem thống kê</p>
            <a
              href="/admin"
              className="inline-block bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Upload ngay →
            </a>
          </div>
        )}

        {/* Nội dung chính: Filter + Charts */}
        {shouldShowContent && (
          <>
            <div className="animate-fade-in">
              <FilterBar
                options={data.filterOptions}
                filters={filters}
                onChange={handleFilterChange}
              />
            </div>

            {hasData ? (
              <>
                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  <StatCard
                    label="Tổng khảo sát"
                    value={data.overview.total_surveys}
                    delay={0}
                    icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>}
                    color="#2563eb"
                  />
                  <StatCard
                    label="Người khảo sát"
                    value={data.overview.total_surveyors}
                    delay={80}
                    icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>}
                    color="#10b981"
                  />
                  <StatCard
                    label="Ấp"
                    value={data.overview.total_aps}
                    delay={160}
                    icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>}
                    color="#f59e0b"
                  />
                  <StatCard
                    label="Xã"
                    value={data.overview.total_xas}
                    delay={240}
                    icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>}
                    color="#8b5cf6"
                  />
                  <StatCard
                    label="Cập nhật gần nhất"
                    value={formatDate(data.overview.latest_update)}
                    delay={320}
                    icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
                    color="#f43f5e"
                  />
                </div>

                {/* Charts row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in delay-200 mt-6">
                  <SurveyorBarChart data={data.surveyors} />
                  <RankingTable data={data.surveyors} />
                </div>

                {/* Charts row 2 */}
                {data.aps.length > 0 && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in delay-300 mt-6">
                    <ApBarChart data={data.aps} />
                    <ApPieChart data={data.aps} />
                  </div>
                )}

                {/* Charts row 3 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in delay-400 mt-6">
                  {data.tos.length > 0 && <ToBarChart data={data.tos} />}
                  {data.daily.length > 0 && <DailyLineChart data={data.daily} />}
                </div>
              </>
            ) : (
              /* Giao diện khi lọc không ra kết quả (vẫn giữ được thanh Filter phía trên) */
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100 animate-fade-in mt-6">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-gray-600 font-medium">Không tìm thấy dữ liệu phù hợp với thời gian này.</p>
                <button 
                  onClick={() => setFilters({})}
                  className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium underline"
                >
                  Xóa bộ lọc
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 border-t border-gray-100 mt-8">
        Hệ thống theo dõi khảo sát hộ dân · {new Date().getFullYear()}
      </footer>
    </div>
  )
}