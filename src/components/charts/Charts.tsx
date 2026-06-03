'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart
} from 'recharts'
import { ApStat, ToStat, DailyStat } from '@/types'
import { format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#14b8a6']

const CustomTooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  padding: '10px 14px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  fontSize: '13px',
}

// ---- Biểu đồ cột theo Ấp ----
export function ApBarChart({ data }: { data: ApStat[] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1.5 h-6 rounded-full bg-emerald-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>Theo ấp</h2>
          <p className="text-xs text-gray-400 mt-0.5">Số lượng khảo sát mỗi ấp</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="ap_name" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip
            contentStyle={CustomTooltipStyle}
            formatter={(value: number) => [value.toLocaleString('vi-VN'), 'Số khảo sát']}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ tròn theo Ấp ----
export function ApPieChart({ data }: { data: ApStat[] }) {
  const total = data.reduce((s, d) => s + d.count, 0)

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value }: {
    cx: number; cy: number; midAngle: number; innerRadius: number; outerRadius: number; value: number
  }) => {
    const RADIAN = Math.PI / 180
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)
    const pct = ((value / total) * 100).toFixed(0)
    if (parseInt(pct) < 5) return null
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
        {pct}%
      </text>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1.5 h-6 rounded-full bg-violet-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>Tỷ lệ theo ấp</h2>
          <p className="text-xs text-gray-400 mt-0.5">Phân bổ khảo sát</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="ap_name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            labelLine={false}
            label={renderCustomLabel}
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={CustomTooltipStyle}
            formatter={(value: number) => [value.toLocaleString('vi-VN'), 'Số khảo sát']}
          />
          <Legend
            formatter={(value) => <span style={{ fontSize: 12, color: '#374151' }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ cột ngang theo Tổ ----
export function ToBarChart({ data }: { data: ToStat[] }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1.5 h-6 rounded-full bg-cyan-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>Theo tổ</h2>
          <p className="text-xs text-gray-400 mt-0.5">Số lượng khảo sát mỗi tổ</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={Math.max(200, data.length * 36)}>
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 40, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis dataKey="to_number" type="category" tick={{ fontSize: 12, fill: '#6b7280' }} width={50} />
          <Tooltip
            contentStyle={CustomTooltipStyle}
            formatter={(value: number) => [value.toLocaleString('vi-VN'), 'Số khảo sát']}
          />
          <Bar dataKey="count" fill="#06b6d4" radius={[0, 6, 6, 0]} label={{ position: 'right', fontSize: 11, fill: '#6b7280' }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ đường tiến độ theo ngày ----
export function DailyLineChart({ data }: { data: DailyStat[] }) {
  const formatted = data.map(d => ({
    ...d,
    displayDate: (() => {
      try { return format(parseISO(d.date), 'dd/MM', { locale: vi }) } catch { return d.date }
    })(),
  }))

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1.5 h-6 rounded-full bg-rose-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>Tiến độ theo ngày</h2>
          <p className="text-xs text-gray-400 mt-0.5">Số lượng cập nhật mỗi ngày</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={formatted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="displayDate" tick={{ fontSize: 11, fill: '#6b7280' }} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
          <Tooltip
            contentStyle={CustomTooltipStyle}
            formatter={(value: number) => [value.toLocaleString('vi-VN'), 'Khảo sát']}
            labelFormatter={(label) => `Ngày ${label}`}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#f43f5e"
            strokeWidth={2.5}
            fill="url(#dailyGradient)"
            dot={{ fill: '#f43f5e', r: 3 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ cột ngang theo Người khảo sát ----
export function SurveyorBarChart({ data }: { data: Array<{ surveyor_name: string; count: number }> }) {
  const top = data.slice(0, 15)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1.5 h-6 rounded-full bg-blue-500"></div>
        <div>
          <h2 className="text-base font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>Theo người khảo sát</h2>
          <p className="text-xs text-gray-400 mt-0.5">Top {Math.min(top.length, 15)} người</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={Math.max(300, top.length * 40)}>
        <BarChart data={top} layout="vertical" margin={{ top: 5, right: 50, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} />
          <YAxis dataKey="surveyor_name" type="category" tick={{ fontSize: 12, fill: '#374151' }} width={130} />
          <Tooltip
            contentStyle={CustomTooltipStyle}
            formatter={(value: number) => [value.toLocaleString('vi-VN'), 'Số khảo sát']}
          />
          <Bar dataKey="count" fill="#2563eb" radius={[0, 6, 6, 0]}
            label={{ position: 'right', fontSize: 12, fill: '#374151', fontWeight: 600 }}
          >
            {top.map((_, index) => (
              <Cell key={index} fill={index < 3 ? '#2563eb' : `rgba(37,99,235,${0.85 - index * 0.04})`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
