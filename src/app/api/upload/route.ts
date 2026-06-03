import { NextRequest, NextResponse } from 'next/server'
import sql from '@/lib/db'
import { parseExcelBuffer } from '@/lib/excel-parser'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    // Kiểm tra mật khẩu
    const formData = await request.formData()
    const password = formData.get('password') as string
    const file = formData.get('file') as File | null

    if (!password || password !== process.env.UPLOAD_PASSWORD) {
      return NextResponse.json(
        { error: 'Mật khẩu không đúng' },
        { status: 401 }
      )
    }

    if (!file) {
      return NextResponse.json(
        { error: 'Không tìm thấy file' },
        { status: 400 }
      )
    }

    // Kiểm tra định dạng file
    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls')) {
      return NextResponse.json(
        { error: 'Chỉ chấp nhận file Excel (.xlsx hoặc .xls)' },
        { status: 400 }
      )
    }

    // Đọc file
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Parse Excel
    let rows
    try {
      rows = parseExcelBuffer(buffer)
    } catch (parseError) {
      return NextResponse.json(
        { error: (parseError as Error).message },
        { status: 400 }
      )
    }

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'File Excel không có dữ liệu hợp lệ' },
        { status: 400 }
      )
    }

    // Xóa dữ liệu cũ và insert mới (replace all)
    await sql`DELETE FROM surveys`

    // Batch insert
    const BATCH_SIZE = 500
    let inserted = 0

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
      const batch = rows.slice(i, i + BATCH_SIZE)
      
      // Build insert values
      for (const row of batch) {
        await sql`
          INSERT INTO surveys (surveyor_name, to_number, ap_name, xa_name, updated_date)
          VALUES (
            ${row.surveyor_name},
            ${row.to_number},
            ${row.ap_name},
            ${row.xa_name},
            ${row.updated_date}
          )
        `
        inserted++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Đã import thành công ${inserted} bản ghi`,
      count: inserted,
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Lỗi server: ' + (error as Error).message },
      { status: 500 }
    )
  }
}
