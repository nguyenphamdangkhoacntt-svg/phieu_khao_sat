'use client'

import { SurveyorStat } from '@/types'

interface RankingTableProps {
  data: SurveyorStat[]
}

const MEDAL = ['🥇', '🥈', '🥉']
const TOP3_COLORS = ['#f59e0b', '#94a3b8', '#c2714a']
const TOP3_BG = ['#fef9ec', '#f8fafc', '#fdf4ee']

export function RankingTable({ data }: RankingTableProps) {
  const maxCount = data[0]?.count || 1

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
        <p className="text-3xl mb-2">📊</p>
        <p className="text-sm text-gray-400">Chưa có dữ liệu</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-1 h-6 rounded-full bg-amber-400 flex-shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
            Bảng xếp hạng
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Tiến độ theo người khảo sát</p>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-50">
        {data.slice(0, 20).map((item, index) => {
          const barWidth = Math.round((item.count / maxCount) * 100)
          const isTop3 = index < 3
          const initial = item.surveyor_name.charAt(item.surveyor_name.lastIndexOf(' ') + 1) || item.surveyor_name.charAt(0)

          return (
            <div
              key={item.surveyor_name}
              className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
            >
              {/* Rank */}
              <div className="w-8 text-center flex-shrink-0">
                {isTop3 ? (
                  <span className="text-lg leading-none">{MEDAL[index]}</span>
                ) : (
                  <span className="text-xs font-semibold text-gray-300">{index + 1}</span>
                )}
              </div>

              {/* Avatar */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{
                  backgroundColor: isTop3 ? TOP3_BG[index] : '#f1f5f9',
                  color: isTop3 ? TOP3_COLORS[index] : '#64748b',
                  border: isTop3 ? `1.5px solid ${TOP3_COLORS[index]}40` : '1.5px solid #e2e8f0',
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
                      backgroundColor: isTop3 ? TOP3_COLORS[index] : '#cbd5e1',
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}