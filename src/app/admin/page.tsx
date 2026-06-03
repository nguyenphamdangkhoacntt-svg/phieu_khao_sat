'use client'

import { useState, useRef } from 'react'

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async () => {
    if (!file || !password) return
    setUploading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('password', password)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const json = await res.json()

      if (!res.ok || json.error) {
        setResult({ success: false, message: json.error || 'Upload thất bại' })
      } else {
        setResult({ success: true, message: json.message })
        setFile(null)
        setPassword('')
        if (fileRef.current) fileRef.current.value = ''
      }
    } catch {
      setResult({ success: false, message: 'Lỗi kết nối, vui lòng thử lại' })
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped && (dropped.name.endsWith('.xlsx') || dropped.name.endsWith('.xls'))) {
      setFile(dropped)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#f4f6fb' }}>
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Lexend, sans-serif' }}>
            Upload dữ liệu
          </h1>
          <p className="text-sm text-gray-500 mt-1">Chỉ dành cho quản trị viên</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Mật khẩu
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu upload..."
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          {/* File drop zone */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              File Excel
            </label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`
                border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
                ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'}
                ${file ? 'border-emerald-400 bg-emerald-50' : ''}
              `}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                    </svg>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-emerald-700">{file.name}</p>
                    <p className="text-xs text-emerald-500">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setFile(null); if (fileRef.current) fileRef.current.value = '' }}
                    className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                  >✕</button>
                </div>
              ) : (
                <div>
                  <svg className="mx-auto mb-3 text-gray-400" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  <p className="text-sm text-gray-600 font-medium">Kéo thả file vào đây</p>
                  <p className="text-xs text-gray-400 mt-1">hoặc click để chọn file · .xlsx, .xls</p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2">
            <span className="text-amber-500 flex-shrink-0">⚠️</span>
            <p className="text-xs text-amber-700">
              Upload mới sẽ <strong>xóa toàn bộ dữ liệu cũ</strong> và thay bằng dữ liệu từ file này.
            </p>
          </div>

          {/* Result */}
          {result && (
            <div className={`rounded-xl p-4 flex items-start gap-3 ${result.success ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
              <span className="text-xl flex-shrink-0">{result.success ? '✅' : '❌'}</span>
              <p className={`text-sm font-medium ${result.success ? 'text-emerald-700' : 'text-red-700'}`}>
                {result.message}
              </p>
            </div>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={!file || !password || uploading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Đang xử lý...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                Upload dữ liệu
              </>
            )}
          </button>
        </div>

        {/* Back link */}
        <div className="text-center mt-4">
          <a href="/" className="text-sm text-gray-400 hover:text-blue-600 transition-colors">
            ← Về trang Dashboard
          </a>
        </div>

        {/* Column format guide */}
        <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'Lexend, sans-serif' }}>
            📋 Cấu trúc file Excel
          </h3>
          <div className="space-y-2">
            {[
              { col: 'Họ tên người khảo sát', req: true },
              { col: 'Tổ', req: false },
              { col: 'Ấp', req: false },
              { col: 'Xã', req: false },
              { col: 'Ngày cập nhật gần nhất', req: false },
            ].map(({ col, req }) => (
              <div key={col} className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${req ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                  {req ? 'Bắt buộc' : 'Tuỳ chọn'}
                </span>
                <span className="text-sm text-gray-700 font-mono">{col}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Các cột khác (Tên chủ hộ, Địa chỉ, SĐT...) sẽ được bỏ qua.
          </p>
        </div>
      </div>
    </div>
  )
}
