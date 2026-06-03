export interface Survey {
  id: number
  surveyor_name: string
  to_number: string | null
  ap_name: string | null
  xa_name: string | null
  updated_date: string | null
  created_at: string
}

export interface StatsOverview {
  total_surveys: number
  total_surveyors: number
  total_aps: number
  total_xas: number
  latest_update: string | null
}

export interface SurveyorStat {
  surveyor_name: string
  count: number
  rank: number
}

export interface ApStat {
  ap_name: string
  count: number
}

export interface ToStat {
  to_number: string
  count: number
}

export interface DailyStat {
  date: string
  count: number
}

export interface FilterParams {
  xa?: string
  ap?: string
  to?: string
  surveyor?: string
  date_from?: string
  date_to?: string
}

export interface FilterOptions {
  xas: string[]
  aps: string[]
  tos: string[]
  surveyors: string[]
}
