import { NextRequest, NextResponse } from 'next/server'
import { migrate } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  // Chỉ cho phép chạy với đúng secret key
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  
  if (secret !== process.env.UPLOAD_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await migrate()
    return NextResponse.json({ success: true, message: 'Database migrated successfully' })
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    )
  }
}
