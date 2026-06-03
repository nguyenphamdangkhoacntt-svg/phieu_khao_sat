import { NextRequest, NextResponse } from 'next/server'
import { getOverview, getSurveyorStats, getApStats, getToStats, getDailyStats, getFilterOptions } from '@/lib/stats'
import type { FilterParams } from '@/types'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const filters: FilterParams = {
      xa: searchParams.get('xa') || undefined,
      ap: searchParams.get('ap') || undefined,
      to: searchParams.get('to') || undefined,
      surveyor: searchParams.get('surveyor') || undefined,
      date_from: searchParams.get('date_from') || undefined,
      date_to: searchParams.get('date_to') || undefined,
    }

    // Remove undefined values
    Object.keys(filters).forEach(key => {
      if (filters[key as keyof FilterParams] === undefined) {
        delete filters[key as keyof FilterParams]
      }
    })

    const [overview, surveyors, aps, tos, daily, filterOptions] = await Promise.all([
      getOverview(filters),
      getSurveyorStats(filters),
      getApStats(filters),
      getToStats(filters),
      getDailyStats(filters),
      getFilterOptions(),
    ])

    return NextResponse.json({
      overview,
      surveyors,
      aps,
      tos,
      daily,
      filterOptions,
    })

  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json(
      { error: 'Lỗi khi lấy dữ liệu: ' + (error as Error).message },
      { status: 500 }
    )
  }
}
