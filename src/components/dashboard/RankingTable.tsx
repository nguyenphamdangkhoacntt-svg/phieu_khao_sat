'use client'
import { useState } from 'react'
import { SurveyorStat } from '@/types'

interface RankingTableProps {
  data: SurveyorStat[]
  pageSize?: number
}

const MEDAL = ['🥇', '🥈', '🥉']
const TOP3_COLORS = ['#f59e0b', '#94a3b8', '#c2714a']
const TOP3_BG = ['#fef9ec', '#f8fafc', '#fdf4ee']

export function RankingTable({ data, pageSize = 10 }: RankingTableProps) {
  const [currentPage, setCurrentPage] = useState(1)

  const maxCount = data[0]?.count || 1
  const totalPages = Math.ceil(data.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const pagedData = data.slice(startIndex, startIndex + pageSize)

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
        <p className="text-3xl mb-2">📊</p>
        <p className="text-sm text-gray-400">Chưa có dữ liệu</p>
      </div>
    )
  }

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  // Generate page numbers to display (show max 5 pages around current)
  const getPageNumbers = () => {
    const pages: (number | '...')[] = []
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1)
    }
    pages.push(1)
    if (currentPage > 3) pages.push('...')
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push('...')
    pages.push(totalPages)
    return pages
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-1 h-6 rounded-full bg-amber-400 flex-shrink-0" />
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
            Bảng xếp hạng
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Tiến độ theo người khảo sát</p>
        </div>
        <span className="text-xs text-gray-400">
          {startIndex + 1}–{Math.min(startIndex + pageSize, data.length)} / {data.length}
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-50">
        {pagedData.map((item, index) => {
          const globalIndex = startIndex + index
          const barWidth = Math.round((item.count / maxCount) * 100)
          const isTop3 = globalIndex < 3
          const initial = item.surveyor_name.charAt(item.surveyor_name.lastIndexOf(' ') + 1) || item.surveyor_name.charAt(0)

          return (
            <div
              key={item.surveyor_name}
              className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
            >
              {/* Rank */}
              <div className="w-8 text-center flex-shrink-0">
                {isTop3 ? (
                  <span className="text-lg leading-none">{MEDAL[globalIndex]}</span>
                ) : (
                  <span className="text-xs font-semibold text-gray-300">{globalIndex + 1}</span>
                )}
              </div>

              {/* Avatar */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  backgroundColor: isTop3 ? TOP3_BG[globalIndex] : '#f1f5f9',
                  color: isTop3 ? TOP3_COLORS[globalIndex] : '#64748b',
                  border: isTop3 ? `1.5px solid ${TOP3_COLORS[globalIndex]}40` : '1.5px solid #e2e8f0',
                }}
              >
                {initial.toUpperCase()}
              </div>

              {/* Name + bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-800 truncate pr-2">{item.surveyor_name}</span>
                  <span className="text-sm font-semibold text-gray-900 flex-shrink-0 tabular-nums">
                    {item.count.toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: isTop3 ? TOP3_COLORS[globalIndex] : '#cbd5e1',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-center gap-1">
          {/* Prev */}
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Trang trước"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 11L5 7L9 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Page numbers */}
          {getPageNumbers().map((page, i) =>
            page === '...' ? (
              <span key={`ellipsis-${i}`} className="w-8 h-8 flex items-center justify-center text-xs text-gray-300">
                ···
              </span>
            ) : (
              <button
                key={page}
                onClick={() => handlePageChange(page as number)}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                  currentPage === page
                    ? 'bg-amber-400 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                }`}
              >
                {page}
              </button>
            )
          )}

          {/* Next */}
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Trang sau"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}