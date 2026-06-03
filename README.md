# 📊 Dashboard Khảo Sát Hộ Dân

Hệ thống theo dõi tiến độ khảo sát hộ dân. Upload Excel → xem thống kê tự động.

---

## 🚀 Cài đặt & Chạy

### Bước 1: Cài dependencies
```bash
npm install
```

### Bước 2: Tạo file `.env.local`
Sao chép file `.env.example` thành `.env.local`:
```bash
cp .env.example .env.local
```

Điền thông tin vào `.env.local`:
```
DATABASE_URL="postgresql://..."   # Lấy từ Neon.tech
UPLOAD_PASSWORD="matkhau_cua_ban"
```

### Bước 3: Tạo database (chỉ làm 1 lần)
Sau khi có `DATABASE_URL`, chạy lệnh migration:
```bash
npm run dev
# Mở trình duyệt: http://localhost:3000/api/migrate?secret=matkhau_cua_ban
```
Nếu thấy `{"success":true}` là thành công.

### Bước 4: Chạy development
```bash
npm run dev
```
Mở http://localhost:3000

---

## 🗄️ Setup Neon.tech (Database miễn phí)

1. Vào https://console.neon.tech
2. Tạo tài khoản (miễn phí)
3. Tạo project mới
4. Copy **Connection string** (dạng `postgresql://...`)
5. Dán vào `DATABASE_URL` trong `.env.local`

---

## ▲ Deploy lên Vercel

### Bước 1: Push code lên GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/khaosat-dashboard.git
git push -u origin main
```

### Bước 2: Import vào Vercel
1. Vào https://vercel.com → New Project
2. Import từ GitHub repo
3. Thêm Environment Variables:
   - `DATABASE_URL` = connection string từ Neon
   - `UPLOAD_PASSWORD` = mật khẩu của bạn
4. Click **Deploy**

### Bước 3: Migrate database lần đầu
Sau khi deploy xong, mở:
```
https://your-app.vercel.app/api/migrate?secret=UPLOAD_PASSWORD_CUA_BAN
```

---

## 📱 Sử dụng

| URL | Chức năng |
|-----|-----------|
| `/` | Dashboard thống kê (ai cũng xem được) |
| `/admin` | Upload file Excel (cần mật khẩu) |

---

## 📋 Cấu trúc file Excel

| Cột | Bắt buộc | Ghi chú |
|-----|----------|---------|
| Họ tên người khảo sát | ✅ | |
| Tổ | ❌ | |
| Ấp | ❌ | |
| Xã | ❌ | |
| Ngày cập nhật gần nhất | ❌ | Định dạng: DD/MM/YYYY |
| Tên chủ hộ | ❌ | Bỏ qua, không hiển thị |
| Địa chỉ | ❌ | Bỏ qua, không hiển thị |
| Số điện thoại | ❌ | Bỏ qua, không hiển thị |

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TailwindCSS, Recharts
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (Neon.tech)
- **Deploy**: Vercel
"# phieu_khao_sat" 
