import sql from './db'
import type { FilterParams, StatsOverview, SurveyorStat, ApStat, ToStat, DailyStat, FilterOptions } from '@/types'

function buildWhereClause(filters: FilterParams): { clause: string; values: unknown[] } {
  const conditions: string[] = []
  const values: unknown[] = []
  let idx = 1

  if (filters.xa) {
    conditions.push(`xa_name = $${idx++}`)
    values.push(filters.xa)
  }
  if (filters.ap) {
    conditions.push(`ap_name = $${idx++}`)
    values.push(filters.ap)
  }
  if (filters.to) {
    conditions.push(`to_number = $${idx++}`)
    values.push(filters.to)
  }
  if (filters.surveyor) {
    conditions.push(`surveyor_name = $${idx++}`)
    values.push(filters.surveyor)
  }
  if (filters.date_from) {
    conditions.push(`updated_date >= $${idx++}`)
    values.push(filters.date_from)
  }
  if (filters.date_to) {
    conditions.push(`updated_date <= $${idx++}`)
    values.push(filters.date_to)
  }

  const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  return { clause, values }
}

export async function getOverview(filters: FilterParams = {}): Promise<StatsOverview> {
  const { clause, values } = buildWhereClause(filters)

  const result = await sql(
    `SELECT 
      COUNT(*) as total_surveys,
      COUNT(DISTINCT surveyor_name) as total_surveyors,
      COUNT(DISTINCT ap_name) as total_aps,
      COUNT(DISTINCT xa_name) as total_xas,
      MAX(updated_date) as latest_update
    FROM surveys ${clause}`,
    values
  )

  const row = result[0]
  return {
    total_surveys: parseInt(row.total_surveys) || 0,
    total_surveyors: parseInt(row.total_surveyors) || 0,
    total_aps: parseInt(row.total_aps) || 0,
    total_xas: parseInt(row.total_xas) || 0,
    latest_update: row.latest_update,
  }
}

export async function getSurveyorStats(filters: FilterParams = {}): Promise<SurveyorStat[]> {
  const { clause, values } = buildWhereClause(filters)

  const result = await sql(
    `SELECT 
      surveyor_name,
      COUNT(*) as count,
      RANK() OVER (ORDER BY COUNT(*) DESC) as rank
    FROM surveys ${clause}
    GROUP BY surveyor_name
    ORDER BY count DESC`,
    values
  )

  return result.map((row: Record<string, unknown>) => ({
    surveyor_name: row.surveyor_name as string,
    count: parseInt(row.count as string),
    rank: parseInt(row.rank as string),
  }))
}

export async function getApStats(filters: FilterParams = {}): Promise<ApStat[]> {
  const { clause, values } = buildWhereClause(filters)

  const result = await sql(
    `SELECT 
      COALESCE(ap_name, 'Không xác định') as ap_name,
      COUNT(*) as count
    FROM surveys ${clause}
    GROUP BY ap_name
    ORDER BY count DESC`,
    values
  )

  return result.map((row: Record<string, unknown>) => ({
    ap_name: row.ap_name as string,
    count: parseInt(row.count as string),
  }))
}

export async function getToStats(filters: FilterParams = {}): Promise<ToStat[]> {
  const { clause, values } = buildWhereClause(filters)

  const result = await sql(
    `SELECT 
      COALESCE(to_number, 'Không xác định') as to_number,
      COUNT(*) as count
    FROM surveys ${clause}
    GROUP BY to_number
    ORDER BY count DESC`,
    values
  )

  return result.map((row: Record<string, unknown>) => ({
    to_number: row.to_number as string,
    count: parseInt(row.count as string),
  }))
}

export async function getDailyStats(filters: FilterParams = {}): Promise<DailyStat[]> {
  const { clause, values } = buildWhereClause(filters)

  const result = await sql(
    `SELECT 
      updated_date::text as date,
      COUNT(*) as count
    FROM surveys 
    ${clause ? clause + ' AND' : 'WHERE'} updated_date IS NOT NULL
    GROUP BY updated_date
    ORDER BY updated_date ASC`,
    clause ? values : []
  )

  return result.map((row: Record<string, unknown>) => ({
    date: row.date as string,
    count: parseInt(row.count as string),
  }))
}

export async function getFilterOptions(): Promise<FilterOptions> {
  const [xas, aps, tos, surveyors] = await Promise.all([
    sql`SELECT DISTINCT xa_name FROM surveys WHERE xa_name IS NOT NULL ORDER BY xa_name`,
    sql`SELECT DISTINCT ap_name FROM surveys WHERE ap_name IS NOT NULL ORDER BY ap_name`,
    sql`SELECT DISTINCT to_number FROM surveys WHERE to_number IS NOT NULL ORDER BY to_number`,
    sql`SELECT DISTINCT surveyor_name FROM surveys WHERE surveyor_name IS NOT NULL ORDER BY surveyor_name`,
  ])

  return {
    xas: xas.map((r: Record<string, unknown>) => r.xa_name as string),
    aps: aps.map((r: Record<string, unknown>) => r.ap_name as string),
    tos: tos.map((r: Record<string, unknown>) => r.to_number as string),
    surveyors: surveyors.map((r: Record<string, unknown>) => r.surveyor_name as string),
  }
}
