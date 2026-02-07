# 💰 Tài Chính Gia Đình

Ứng dụng quản lý tài chính cá nhân **realtime** cho 2 vợ chồng.
Khi một người nhập giao dịch, người kia thấy ngay lập tức.

## 🚀 Hướng dẫn Deploy (15 phút)

### Bước 1: Tạo Supabase (Database miễn phí)

1. Vào **https://supabase.com** → Đăng ký / Đăng nhập
2. Nhấn **"New Project"** → Đặt tên `family-finance`, chọn region gần VN (Singapore)
3. Đợi project tạo xong (~2 phút)
4. Vào **SQL Editor** (menu bên trái) → Nhấn **"New Query"**
5. Copy toàn bộ nội dung file `supabase-schema.sql` vào → Nhấn **"Run"**
6. Vào **Settings → API** → Copy 2 giá trị:
   - `Project URL` (dạng https://xxxxx.supabase.co)
   - `anon public` key

### Bước 2: Đưa code lên GitHub

1. Tạo repo mới trên **https://github.com** (tên VD: `family-finance`)
2. Trên máy tính, mở Terminal:

```bash
cd family-finance
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/family-finance.git
git push -u origin main
```

### Bước 3: Deploy lên Vercel (Hosting miễn phí)

1. Vào **https://vercel.com** → Đăng nhập bằng GitHub
2. Nhấn **"Add New → Project"**
3. Chọn repo `family-finance` vừa push
4. Ở mục **Environment Variables**, thêm 2 biến:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` (từ bước 1) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGci...` (từ bước 1) |

5. Nhấn **"Deploy"** → Đợi 1-2 phút
6. Vercel sẽ cho bạn link dạng: `https://family-finance-xxx.vercel.app`

### Bước 4: Sử dụng

- Gửi link cho vợ/chồng → Cả 2 mở cùng link
- Mỗi người chọn avatar của mình (👨 hoặc 👩) khi nhập giao dịch
- Dữ liệu đồng bộ **realtime** - nhập xong là người kia thấy ngay!

---

## 🔧 Chạy trên máy (Development)

```bash
# Cài dependencies
npm install

# Tạo file .env.local (copy từ .env.local.example)
cp .env.local.example .env.local
# Sửa file .env.local, điền URL và Key từ Supabase

# Chạy
npm run dev
```

Mở http://localhost:3000

---

## 📱 Cài đặt như App trên điện thoại

Mở link Vercel trên Chrome (Android) hoặc Safari (iPhone):
- **Android**: Nhấn menu ⋮ → "Thêm vào màn hình chính"
- **iPhone**: Nhấn nút Share → "Thêm vào MH chính"

App sẽ mở fullscreen như ứng dụng thật!

---

## 📋 Tính năng

- ✅ 10 danh mục chi tiêu (ăn uống, giải trí, mua sắm, học tập, con cái, nội ngoại, đầu tư KD, nợ thẻ, nợ hụi, lương NV)
- ✅ 5 nguồn thu nhập (lương, kinh doanh, đầu tư, hụi, khác)
- ✅ Realtime sync giữa 2 vợ chồng
- ✅ Biểu đồ tròn, cột, đường
- ✅ So sánh chi tiêu Vợ vs Chồng
- ✅ Quản lý ngân sách theo tháng
- ✅ Báo cáo chi tiết với bảng phân tích
- ✅ Cảnh báo vượt ngân sách
- ✅ Ẩn/hiện số tiền (bảo mật)
- ✅ Dark/Light mode
- ✅ PWA - cài như app điện thoại
