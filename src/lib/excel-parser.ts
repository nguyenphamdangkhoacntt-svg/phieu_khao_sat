import * as XLSX from 'xlsx'

export interface ParsedRow {
  surveyor_name: string
  to_number: string | null
  ap_name: string | null
  xa_name: string | null
  updated_date: string | null
}

// Map các tên cột có thể có trong Excel → field chuẩn
const COLUMN_ALIASES: Record<string, string> = {
  // Họ tên người khảo sát
  'họ tên người khảo sát': 'surveyor_name',
  'ho ten nguoi khao sat': 'surveyor_name',
  'người khảo sát': 'surveyor_name',
  'nguoi khao sat': 'surveyor_name',
  'tên người khảo sát': 'surveyor_name',
  'ten nguoi khao sat': 'surveyor_name',

  // Tổ
  'tổ': 'to_number',
  'to': 'to_number',
  'số tổ': 'to_number',
  'so to': 'to_number',

  // Ấp
  'ấp': 'ap_name',
  'ap': 'ap_name',
  'tên ấp': 'ap_name',
  'ten ap': 'ap_name',

  // Xã
  'xã': 'xa_name',
  'xa': 'xa_name',
  'tên xã': 'xa_name',
  'ten xa': 'xa_name',

  // Ngày cập nhật
  'ngày cập nhật gần nhất': 'updated_date',
  'ngay cap nhat gan nhat': 'updated_date',
  'ngày cập nhật': 'updated_date',
  'ngay cap nhat': 'updated_date',
  'cập nhật gần nhất': 'updated_date',
  'ngày': 'updated_date',
}

function normalizeHeader(header: string): string {
  return header.toLowerCase().trim()
    .replace(/\s+/g, ' ')
}

function parseExcelDate(value: unknown): string | null {
  if (!value) return null

  // Excel serial number
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value)
    if (date) {
      const d = `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`
      return d
    }
  }

  // String date
  if (typeof value === 'string') {
    const trimmed = value.trim()
    
    // DD/MM/YYYY
    const dmyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (dmyMatch) {
      return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`
    }

    // YYYY-MM-DD
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
    if (isoMatch) return trimmed

    // Try native parse
    const d = new Date(trimmed)
    if (!isNaN(d.getTime())) {
      return d.toISOString().split('T')[0]
    }
  }

  if (value instanceof Date) {
    return value.toISOString().split('T')[0]
  }

  return null
}

export function parseExcelBuffer(buffer: Buffer): ParsedRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false })
  
  // Lấy sheet đầu tiên
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  
  // Convert sang JSON với header là dòng đầu tiên
  const rawData = XLSX.utils.sheet_to_json(sheet, { 
    header: 1,
    raw: true,
    defval: null
  }) as unknown[][]

  if (rawData.length < 2) {
    throw new Error('File Excel không có dữ liệu (cần ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu)')
  }

  // Parse header row
  const headerRow = rawData[0] as string[]
  const columnMap: Record<number, string> = {}

  headerRow.forEach((header, idx) => {
    if (!header) return
    const normalized = normalizeHeader(String(header))
    const field = COLUMN_ALIASES[normalized]
    if (field) {
      columnMap[idx] = field
    }
  })

  // Kiểm tra có cột bắt buộc không
  const mappedFields = Object.values(columnMap)
  if (!mappedFields.includes('surveyor_name')) {
    throw new Error(
      `Không tìm thấy cột "Họ tên người khảo sát" trong file Excel. ` +
      `Các cột tìm thấy: ${headerRow.filter(Boolean).join(', ')}`
    )
  }

  // Parse data rows
  const rows: ParsedRow[] = []

  for (let i = 1; i < rawData.length; i++) {
    const row = rawData[i] as unknown[]
    
    const parsed: ParsedRow = {
      surveyor_name: '',
      to_number: null,
      ap_name: null,
      xa_name: null,
      updated_date: null,
    }

    for (const [idxStr, field] of Object.entries(columnMap)) {
      const idx = parseInt(idxStr)
      const value = row[idx]

      if (field === 'updated_date') {
        parsed.updated_date = parseExcelDate(value)
      } else {
        const strVal = value != null ? String(value).trim() : null
      ;(parsed as unknown as Record<string, string | null>)[field] = strVal || null
      }
    }

    // Bỏ qua dòng không có tên khảo sát
    if (!parsed.surveyor_name) continue

    rows.push(parsed)
  }

  return rows
}
