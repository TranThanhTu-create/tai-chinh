-- =============================================
-- TÀI CHÍNH GIA ĐÌNH - SUPABASE SCHEMA
-- Chạy file này trong Supabase SQL Editor
-- =============================================

-- 1. Bảng giao dịch
CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL,
  amount BIGINT NOT NULL CHECK (amount > 0),
  note TEXT DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  user_id TEXT NOT NULL CHECK (user_id IN ('chong', 'vo')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Bảng ngân sách
CREATE TABLE budgets (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL UNIQUE,
  amount BIGINT NOT NULL DEFAULT 0,
  month TEXT NOT NULL DEFAULT TO_CHAR(NOW(), 'YYYY-MM'),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(category, month)
);

-- 3. Bật Realtime cho cả 2 bảng
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE budgets;

-- 4. Tạo index để query nhanh
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_budgets_month ON budgets(month);

-- 5. Row Level Security (tắt cho đơn giản - 2 vợ chồng dùng chung)
-- Nếu muốn bảo mật hơn, bạn có thể bật RLS và thêm policies sau
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Cho phép tất cả đọc/ghi (dùng chung gia đình)
CREATE POLICY "Allow all access to transactions" ON transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to budgets" ON budgets FOR ALL USING (true) WITH CHECK (true);

-- 6. Thêm ngân sách mặc định (tháng hiện tại)
INSERT INTO budgets (category, amount, month) VALUES
  ('an_uong', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('giai_tri', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('mua_sam', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('hoc_tap', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('con_cai', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('noi_ngoai', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('dau_tu', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('no_the', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('no_hui', 0, TO_CHAR(NOW(), 'YYYY-MM')),
  ('luong_nv', 0, TO_CHAR(NOW(), 'YYYY-MM'))
ON CONFLICT (category, month) DO NOTHING;
