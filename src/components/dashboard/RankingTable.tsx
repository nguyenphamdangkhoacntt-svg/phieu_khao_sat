'use client'

import { SurveyorStat } from '@/types'

interface RankingTableProps {
  data: SurveyorStat[]
}

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']
const MEDAL_EMOJI = ['🥇', '🥈', '🥉']

export function RankingTable({ data }: RankingTableProps) {
  const maxCount = data[0]?.count || 1

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
        <div className="w-1.5 h-6 rounded-full bg-amber-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
            Bảng xếp hạng
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Tiến độ theo người khảo sát</p>
        </div>
      </div>

      <div className="divide-y divide-gray-50">
        {data.slice(0, 20).map((item, index) => {
          const barWidth = (item.count / maxCount) * 100
          const isMedal = index < 3

          return (
            <div
              key={item.surveyor_name}
              className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors animate-fade-in"
              style={{ animationDelay: `${index * 40}ms`, opacity: 0 }}
            >
              {/* Rank */}
              <div className="w-10 text-center flex-shrink-0">
                {isMedal ? (
                  <span className="text-xl">{MEDAL_EMOJI[index]}</span>
                ) : (
                  <span className="text-sm font-bold text-gray-400">{index + 1}</span>
                )}
              </div>

              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                style={{
                  backgroundColor: isMedal ? MEDAL_COLORS[index] : '#6366f1',
                  opacity: isMedal ? 1 : 0.7 + (0.3 * (1 - index / data.length)),
                }}
              >
                {item.surveyor_name.charAt(item.surveyor_name.lastIndexOf(' ') + 1) || item.surveyor_name.charAt(0)}
              </div>

              {/* Name + bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-800 truncate">{item.surveyor_name}</span>
                  <span className="text-sm font-bold text-gray-900 ml-2 flex-shrink-0">
                    {item.count.toLocaleString('vi-VN')}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: isMedal ? MEDAL_COLORS[index] : '#6366f1',
                      opacity: isMedal ? 1 : 0.6,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {data.length === 0 && (
        <div className="py-16 text-center text-gray-400">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-sm">Chưa có dữ liệu</p>
        </div>
      )}
    </div>
  )
}
