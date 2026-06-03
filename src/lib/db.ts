import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

export default sql

// Schema migration - chạy 1 lần khi setup
export async function migrate() {
  await sql`
    CREATE TABLE IF NOT EXISTS surveys (
      id SERIAL PRIMARY KEY,
      surveyor_name TEXT NOT NULL,
      to_number TEXT,
      ap_name TEXT,
      xa_name TEXT,
      updated_date DATE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  await sql`
    CREATE INDEX IF NOT EXISTS idx_surveys_surveyor ON surveys(surveyor_name)
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_surveys_ap ON surveys(ap_name)
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_surveys_to ON surveys(to_number)
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_surveys_date ON surveys(updated_date)
  `

  console.log('✅ Database migrated successfully')
}
