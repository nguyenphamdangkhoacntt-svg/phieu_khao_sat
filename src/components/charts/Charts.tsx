'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart
} from 'recharts'
import { ApStat, ToStat, DailyStat } from '@/types'
import { format, parseISO } from 'date-fns'
import { vi } from 'date-fns/locale'

const COLORS = [
  '#2563eb', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#14b8a6',
  '#6366f1', '#a855f7', '#0ea5e9',
]

const tooltipStyle = {
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '10px',
  padding: '8px 12px',
  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  fontSize: '13px',
}

function CardHeader({ color, title, subtitle }: { color: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-1 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
      <div>
        <h2 className="text-sm font-semibold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>{title}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
      </div>
    </div>
  )
}

// ---- Biểu đồ cột theo Ấp ----
export function ApBarChart({ data }: { data: ApStat[] }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <CardHeader color="#10b981" title="Theo ấp" subtitle="Số lượng khảo sát mỗi ấp" />
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 4, right: 12, left: 0, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
          <XAxis
            dataKey="ap_name"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            angle={-40}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v: number) => [v.toLocaleString('vi-VN'), 'Số khảo sát']}
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
          />
          <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={36}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ donut theo Ấp ----
export function ApPieChart({ data }: { data: ApStat[] }) {
  const total = data.reduce((s, d) => s + d.count, 0)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <CardHeader color="#8b5cf6" title="Tỷ lệ theo ấp" subtitle="Phân bổ khảo sát" />

      {/* Custom legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4">
        {data.map((d, i) => {
          const pct = Math.round((d.count / total) * 100)
          return (
            <span key={i} className="flex items-center gap-1.5 text-xs text-gray-500">
              <span
                className="inline-block w-2 h-2 rounded-sm flex-shrink-0"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              {d.ap_name} <span className="font-medium text-gray-700">{pct}%</span>
            </span>
          )
        })}
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="ap_name"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={90}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v: number, name: string) => [
              `${v.toLocaleString('vi-VN')} (${Math.round((v / total) * 100)}%)`,
              name,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ cột ngang theo Tổ ----
export function ToBarChart({ data }: { data: ToStat[] }) {
  const barHeight = 32
  const chartHeight = Math.max(240, data.length * barHeight + 40)

  // Tính độ rộng label cần thiết
  const maxLabelLen = Math.max(...data.map(d => String(d.to_number).length))
  const labelWidth = Math.max(90, maxLabelLen * 8 + 16)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <CardHeader color="#06b6d4" title="Theo tổ" subtitle="Số lượng khảo sát mỗi tổ" />
      <div style={{ overflowY: data.length > 15 ? 'auto' : 'visible', maxHeight: 480 }}>
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 48, left: 8, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              dataKey="to_number"
              type="category"
              tick={{ fontSize: 12, fill: '#374151' }}
              width={labelWidth}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number) => [v.toLocaleString('vi-VN'), 'Số khảo sát']}
              cursor={{ fill: 'rgba(0,0,0,0.04)' }}
            />
            <Bar
              dataKey="count"
              fill="#06b6d4"
              radius={[0, 5, 5, 0]}
              maxBarSize={24}
              label={{ position: 'right', fontSize: 11, fill: '#6b7280', fontWeight: 500 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <CardHeader color="#f43f5e" title="Tiến độ theo ngày" subtitle="Số lượng cập nhật mỗi ngày" />
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={formatted} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
          <XAxis
            dataKey="displayDate"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v: number) => [v.toLocaleString('vi-VN'), 'Khảo sát']}
            labelFormatter={(l) => `Ngày ${l}`}
          />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#f43f5e"
            strokeWidth={2.5}
            fill="url(#dailyGradient)"
            dot={{ fill: '#f43f5e', r: 3.5, strokeWidth: 0 }}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ---- Biểu đồ cột ngang theo Người khảo sát ----
export function SurveyorBarChart({ data }: { data: Array<{ surveyor_name: string; count: number }> }) {
  const top = data.slice(0, 15)
  const barHeight = 40
  const chartHeight = Math.max(300, top.length * barHeight + 40)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <CardHeader color="#2563eb" title="Theo người khảo sát" subtitle={`Top ${top.length} người`} />
      <ResponsiveContainer width="100%" height={chartHeight}>
        <BarChart
          data={top}
          layout="vertical"
          margin={{ top: 4, right: 52, left: 8, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            dataKey="surveyor_name"
            type="category"
            tick={{ fontSize: 12, fill: '#374151' }}
            width={140}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v: number) => [v.toLocaleString('vi-VN'), 'Số khảo sát']}
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
          />
          <Bar
            dataKey="count"
            radius={[0, 5, 5, 0]}
            maxBarSize={26}
            label={{ position: 'right', fontSize: 12, fill: '#374151', fontWeight: 600 }}
          >
            {top.map((_, i) => (
              <Cell
                key={i}
                fill={i === 0 ? '#2563eb' : i === 1 ? '#3b82f6' : i === 2 ? '#60a5fa' : '#bfdbfe'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}