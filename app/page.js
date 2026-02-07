"use client";
import { useState, useMemo } from "react";
import { useTransactions, useBudgets } from "../lib/hooks";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line, CartesianGrid, Legend,
} from "recharts";
import {
  Plus, Trash2, TrendingUp, TrendingDown, DollarSign,
  Eye, EyeOff, Moon, Sun, X, Check, PiggyBank,
  AlertTriangle, BarChart3, Home, ArrowUpDown, Calendar, Loader2, Wifi, WifiOff,
} from "lucide-react";

// ===== CATEGORIES =====
const CATEGORIES = [
  { id: "an_uong", label: "Ăn uống", icon: "🍜", color: "#FF6B6B", type: "expense" },
  { id: "giai_tri", label: "Giải trí", icon: "🎮", color: "#4ECDC4", type: "expense" },
  { id: "mua_sam", label: "Mua sắm", icon: "🛍️", color: "#45B7D1", type: "expense" },
  { id: "hoc_tap", label: "Học tập", icon: "📚", color: "#96CEB4", type: "expense" },
  { id: "con_cai", label: "Con cái", icon: "👶", color: "#FFEAA7", type: "expense" },
  { id: "noi_ngoai", label: "Nội ngoại", icon: "👨‍👩‍👧‍👦", color: "#DDA0DD", type: "expense" },
  { id: "dau_tu", label: "Đầu tư KD", icon: "📈", color: "#6C5CE7", type: "expense" },
  { id: "no_the", label: "Nợ thẻ tín dụng", icon: "💳", color: "#FD79A8", type: "debt" },
  { id: "no_hui", label: "Nợ hụi", icon: "🔄", color: "#E17055", type: "debt" },
  { id: "luong_nv", label: "Trả lương NV", icon: "💰", color: "#00B894", type: "expense" },
];

const INCOME_CATEGORIES = [
  { id: "luong", label: "Lương", icon: "💵", color: "#00B894" },
  { id: "kinh_doanh", label: "Kinh doanh", icon: "🏪", color: "#6C5CE7" },
  { id: "dau_tu_thu", label: "Thu từ đầu tư", icon: "📊", color: "#0984E3" },
  { id: "hui_thu", label: "Thu hụi", icon: "🔄", color: "#E17055" },
  { id: "khac", label: "Khác", icon: "💎", color: "#FDCB6E" },
];

const USERS_LIST = [
  { id: "chong", name: "Chồng", avatar: "👨" },
  { id: "vo", name: "Vợ", avatar: "👩" },
];

// ===== HELPERS =====
const formatMoney = (amount) => {
  if (amount >= 1e9) return `${(amount / 1e9).toFixed(1)}tỷ`;
  if (amount >= 1e6) return `${(amount / 1e6).toFixed(1)}tr`;
  if (amount >= 1e3) return `${(amount / 1e3).toFixed(0)}k`;
  return new Intl.NumberFormat("vi-VN").format(amount);
};
const formatFullMoney = (n) => new Intl.NumberFormat("vi-VN").format(n) + "đ";
const TODAY = new Date().toISOString().split("T")[0];
const CURRENT_MONTH = TODAY.slice(0, 7);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(20,20,35,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "10px 14px", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
      <p style={{ color: "#8892b0", fontSize: 12, margin: 0 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: 14, fontWeight: 600, margin: "4px 0 0" }}>
          {p.name}: {formatFullMoney(p.value)}
        </p>
      ))}
    </div>
  );
};

// ===== MAIN APP =====
export default function FinanceApp() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterUser, setFilterUser] = useState("all");
  const [filterMonth, setFilterMonth] = useState(CURRENT_MONTH);
  const [darkMode, setDarkMode] = useState(true);
  const [showAmounts, setShowAmounts] = useState(true);
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [saving, setSaving] = useState(false);

  // Supabase hooks
  const { transactions, loading: txLoading, addTransaction, deleteTransaction } = useTransactions(filterMonth);
  const { budgets, loading: budgetLoading, updateBudget } = useBudgets(filterMonth);

  // Form state
  const [form, setForm] = useState({
    type: "expense", category: "an_uong", amount: "", note: "", date: TODAY, user: "chong",
  });

  // ===== COMPUTED =====
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchUser = filterUser === "all" || t.user_id === filterUser;
      return matchUser;
    });
  }, [transactions, filterUser]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (sortBy === "date") return sortDir === "desc" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date);
      if (sortBy === "amount") return sortDir === "desc" ? b.amount - a.amount : a.amount - b.amount;
      return 0;
    });
  }, [filtered, sortBy, sortDir]);

  const totalIncome = filtered.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const expenseByCategory = CATEGORIES.map((cat) => {
    const total = filtered.filter((t) => t.type === "expense" && t.category === cat.id).reduce((s, t) => s + t.amount, 0);
    return { ...cat, total, budget: budgets[cat.id] || 0, percent: budgets[cat.id] ? Math.round((total / budgets[cat.id]) * 100) : 0 };
  }).filter((c) => c.total > 0);

  const pieData = expenseByCategory.map((c) => ({ name: c.label, value: c.total, color: c.color }));

  const expenseByUser = USERS_LIST.map((u) => ({
    ...u,
    total: filtered.filter((t) => t.type === "expense" && t.user_id === u.id).reduce((s, t) => s + t.amount, 0),
    income: filtered.filter((t) => t.type === "income" && t.user_id === u.id).reduce((s, t) => s + t.amount, 0),
  }));

  const dailyData = {};
  filtered.forEach((t) => {
    if (!dailyData[t.date]) dailyData[t.date] = { date: t.date, income: 0, expense: 0 };
    if (t.type === "income") dailyData[t.date].income += t.amount;
    else dailyData[t.date].expense += t.amount;
  });
  const trendData = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date)).map((d) => ({
    ...d, label: new Date(d.date).getDate() + "/" + (new Date(d.date).getMonth() + 1),
  }));

  // ===== HANDLERS =====
  const handleAdd = async () => {
    if (!form.amount || Number(form.amount) <= 0) return;
    setSaving(true);
    await addTransaction({ ...form, amount: Number(form.amount) });
    setForm({ type: "expense", category: "an_uong", amount: "", note: "", date: TODAY, user: "chong" });
    setShowAddModal(false);
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa giao dịch này?")) {
      await deleteTransaction(id);
    }
  };

  const getCatInfo = (id, type) => {
    if (type === "income") return INCOME_CATEGORIES.find((c) => c.id === id) || { icon: "💵", label: id, color: "#00B894" };
    return CATEGORIES.find((c) => c.id === id) || { icon: "📦", label: id, color: "#636e72" };
  };

  // ===== THEME =====
  const T = darkMode
    ? { bg: "#0a0a1a", card: "rgba(20,22,40,0.85)", cardBorder: "rgba(255,255,255,0.06)", text: "#e2e8f0", textSec: "#8892b0", accent: "#6366f1", accentGlow: "rgba(99,102,241,0.15)", green: "#10b981", red: "#ef4444", input: "rgba(30,32,55,0.9)", inputBorder: "rgba(255,255,255,0.1)", shadow: "0 8px 32px rgba(0,0,0,0.4)", modalBg: "rgba(0,0,0,0.7)" }
    : { bg: "#f0f2f5", card: "rgba(255,255,255,0.9)", cardBorder: "rgba(0,0,0,0.08)", text: "#1a202c", textSec: "#64748b", accent: "#6366f1", accentGlow: "rgba(99,102,241,0.1)", green: "#059669", red: "#dc2626", input: "#ffffff", inputBorder: "rgba(0,0,0,0.12)", shadow: "0 4px 24px rgba(0,0,0,0.08)", modalBg: "rgba(0,0,0,0.4)" };

  const cardStyle = { background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: 20, padding: "20px 24px", boxShadow: T.shadow, backdropFilter: "blur(20px)" };
  const btnPrimary = { background: `linear-gradient(135deg, ${T.accent}, #8b5cf6)`, color: "#fff", border: "none", borderRadius: 14, padding: "12px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s", boxShadow: `0 4px 20px ${T.accentGlow}` };
  const inputStyle = { background: T.input, border: `1px solid ${T.inputBorder}`, borderRadius: 12, padding: "12px 16px", fontSize: 15, color: T.text, width: "100%", outline: "none", transition: "border 0.2s", boxSizing: "border-box" };
  const tabStyle = (active) => ({ padding: "10px 18px", borderRadius: 12, border: "none", background: active ? T.accent : "transparent", color: active ? "#fff" : T.textSec, fontSize: 14, fontWeight: active ? 600 : 400, cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 });
  const chipStyle = (active) => ({ padding: "6px 16px", borderRadius: 20, border: `1px solid ${active ? T.accent : T.inputBorder}`, background: active ? T.accentGlow : "transparent", color: active ? T.accent : T.textSec, fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.2s" });

  const loading = txLoading || budgetLoading;

  // ===== COMPONENTS =====
  const BudgetBar = ({ cat }) => {
    const pct = Math.min(cat.percent, 100);
    const over = cat.percent > 100;
    return (
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 14, color: T.text, display: "flex", alignItems: "center", gap: 6 }}>
            <span>{cat.icon}</span> {cat.label}
          </span>
          <span style={{ fontSize: 13, color: over ? T.red : T.textSec, fontWeight: over ? 700 : 400 }}>
            {showAmounts ? `${formatMoney(cat.total)} / ${formatMoney(cat.budget)}` : "••••••"} ({cat.percent}%)
          </span>
        </div>
        <div style={{ height: 8, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: over ? `linear-gradient(90deg, ${T.red}, #ff6b6b)` : `linear-gradient(90deg, ${cat.color}, ${cat.color}aa)`, borderRadius: 10, transition: "width 0.6s ease" }} />
        </div>
        {over && <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4, color: T.red, fontSize: 12 }}><AlertTriangle size={12} /> Vượt ngân sách {formatMoney(cat.total - cat.budget)}</div>}
      </div>
    );
  };

  const StatCard = ({ label, amount, icon, color, sub }) => (
    <div style={{ ...cardStyle, flex: 1, minWidth: 200, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `${color}15` }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center", color }}>{icon}</div>
        <span style={{ fontSize: 13, color: T.textSec, fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: T.text, letterSpacing: "-0.5px" }}>{showAmounts ? formatFullMoney(amount) : "••••••••"}</div>
      {sub && <div style={{ fontSize: 12, color: T.textSec, marginTop: 4 }}>{sub}</div>}
    </div>
  );

  // ===== RENDER =====
  return (
    <div style={{ minHeight: "100vh", background: T.bg, color: T.text, fontFamily: "'Segoe UI', -apple-system, sans-serif", transition: "background 0.3s" }}>
      {/* Decorative */}
      <div style={{ position: "fixed", top: -200, left: -200, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -200, right: -200, width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* HEADER */}
      <header style={{ padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${T.cardBorder}`, backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 100, background: darkMode ? "rgba(10,10,26,0.8)" : "rgba(240,242,245,0.8)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>💰</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Tài Chính Gia Đình</h1>
            <p style={{ margin: 0, fontSize: 12, color: T.textSec, display: "flex", alignItems: "center", gap: 4 }}>
              <Wifi size={10} style={{ color: T.green }} /> Realtime • Minh bạch
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setShowAmounts(!showAmounts)} style={{ background: "none", border: "none", color: T.textSec, cursor: "pointer", padding: 8, borderRadius: 10, display: "flex" }}>{showAmounts ? <Eye size={18} /> : <EyeOff size={18} />}</button>
          <button onClick={() => setDarkMode(!darkMode)} style={{ background: "none", border: "none", color: T.textSec, cursor: "pointer", padding: 8, borderRadius: 10, display: "flex" }}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
          {USERS_LIST.map((u) => (
            <div key={u.id} style={{ width: 36, height: 36, borderRadius: "50%", background: darkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, cursor: "pointer", border: filterUser === u.id ? `2px solid ${T.accent}` : "2px solid transparent" }}
              onClick={() => setFilterUser(filterUser === u.id ? "all" : u.id)}>{u.avatar}</div>
          ))}
        </div>
      </header>

      {/* NAV */}
      <nav style={{ padding: "12px 24px", display: "flex", gap: 6, overflowX: "auto" }}>
        {[
          { id: "dashboard", label: "Tổng quan", icon: <Home size={16} /> },
          { id: "transactions", label: "Giao dịch", icon: <ArrowUpDown size={16} /> },
          { id: "budget", label: "Ngân sách", icon: <PiggyBank size={16} /> },
          { id: "reports", label: "Báo cáo", icon: <BarChart3 size={16} /> },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={tabStyle(activeTab === tab.id)}>{tab.icon} {tab.label}</button>
        ))}
      </nav>

      {/* FILTERS */}
      <div style={{ padding: "0 24px 12px", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} style={{ ...inputStyle, width: "auto", padding: "8px 12px", fontSize: 13 }} />
        <button onClick={() => setFilterUser("all")} style={chipStyle(filterUser === "all")}>Cả hai</button>
        {USERS_LIST.map((u) => (
          <button key={u.id} onClick={() => setFilterUser(u.id)} style={chipStyle(filterUser === u.id)}>{u.avatar} {u.name}</button>
        ))}
        {loading && <Loader2 size={16} style={{ color: T.accent, animation: "spin 1s linear infinite" }} />}
      </div>

      {/* MAIN */}
      <main style={{ padding: "0 24px 100px", maxWidth: 1200, margin: "0 auto" }}>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
              <StatCard label="Thu nhập" amount={totalIncome} icon={<TrendingUp size={20} />} color={T.green} />
              <StatCard label="Chi tiêu" amount={totalExpense} icon={<TrendingDown size={20} />} color={T.red} />
              <StatCard label="Số dư" amount={balance} icon={<DollarSign size={20} />} color={balance >= 0 ? T.green : T.red} sub={balance >= 0 ? "Tốt, tiếp tục tiết kiệm! 🎉" : "⚠️ Chi vượt thu nhập"} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>Cơ cấu chi tiêu</h3>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart><Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} stroke="none">
                      {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie><Tooltip content={<CustomTooltip />} /></PieChart>
                  </ResponsiveContainer>
                ) : <p style={{ color: T.textSec, textAlign: "center", padding: 40 }}>Chưa có dữ liệu chi tiêu</p>}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                  {pieData.map((d, i) => (
                    <span key={i} style={{ fontSize: 12, color: T.textSec, display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, display: "inline-block" }} />{d.name}
                    </span>
                  ))}
                </div>
              </div>

              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>So sánh Vợ - Chồng</h3>
                {expenseByUser.some(u => u.total > 0 || u.income > 0) ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={expenseByUser} barGap={8}>
                      <XAxis dataKey="name" tick={{ fill: T.textSec, fontSize: 13 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: T.textSec, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(v)} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="income" name="Thu nhập" fill={T.green} radius={[8, 8, 0, 0]} barSize={40} />
                      <Bar dataKey="total" name="Chi tiêu" fill={T.red} radius={[8, 8, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <p style={{ color: T.textSec, textAlign: "center", padding: 40 }}>Chưa có dữ liệu</p>}
                <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                  {expenseByUser.map((u) => (
                    <div key={u.id} style={{ flex: 1, padding: "10px 14px", borderRadius: 12, background: darkMode ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}>
                      <div style={{ fontSize: 13, color: T.textSec }}>{u.avatar} {u.name}</div>
                      <div style={{ fontSize: 11, color: T.green, marginTop: 2 }}>Thu: {showAmounts ? formatMoney(u.income) : "•••"}</div>
                      <div style={{ fontSize: 11, color: T.red }}>Chi: {showAmounts ? formatMoney(u.total) : "•••"}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {trendData.length > 0 && (
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>Xu hướng thu chi theo ngày</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trendData}>
                    <CartesianGrid stroke={darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"} strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fill: T.textSec, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: T.textSec, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(v)} />
                    <Tooltip content={<CustomTooltip />} /><Legend />
                    <Line type="monotone" dataKey="income" name="Thu nhập" stroke={T.green} strokeWidth={2.5} dot={{ r: 4, fill: T.green }} />
                    <Line type="monotone" dataKey="expense" name="Chi tiêu" stroke={T.red} strokeWidth={2.5} dot={{ r: 4, fill: T.red }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Recent */}
            <div style={{ ...cardStyle, marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Giao dịch gần đây</h3>
                <button onClick={() => setActiveTab("transactions")} style={{ background: "none", border: "none", color: T.accent, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>Xem tất cả →</button>
              </div>
              {sorted.length === 0 ? (
                <p style={{ textAlign: "center", color: T.textSec, padding: 30 }}>Chưa có giao dịch nào. Nhấn nút <strong>+</strong> để bắt đầu!</p>
              ) : sorted.slice(0, 5).map((t) => {
                const cat = getCatInfo(t.category, t.type);
                const user = USERS_LIST.find((u) => u.id === t.user_id);
                return (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${T.cardBorder}`, gap: 12 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: `${cat.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{cat.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, color: T.text }}>{t.note || cat.label}</div>
                      <div style={{ fontSize: 12, color: T.textSec, marginTop: 2 }}>{cat.label} • {user?.avatar} {user?.name} • {new Date(t.date).toLocaleDateString("vi-VN")}</div>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: t.type === "income" ? T.green : T.red }}>
                      {t.type === "income" ? "+" : "-"}{showAmounts ? formatFullMoney(t.amount) : "••••••"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TRANSACTIONS */}
        {activeTab === "transactions" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Danh sách giao dịch</h2>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => { setSortBy("date"); setSortDir(sortDir === "desc" ? "asc" : "desc"); }} style={{ ...chipStyle(sortBy === "date"), display: "flex", alignItems: "center", gap: 4 }}>
                  <Calendar size={14} /> Ngày {sortBy === "date" && (sortDir === "desc" ? "↓" : "↑")}
                </button>
                <button onClick={() => { setSortBy("amount"); setSortDir(sortDir === "desc" ? "asc" : "desc"); }} style={{ ...chipStyle(sortBy === "amount"), display: "flex", alignItems: "center", gap: 4 }}>
                  <DollarSign size={14} /> Số tiền {sortBy === "amount" && (sortDir === "desc" ? "↓" : "↑")}
                </button>
              </div>
            </div>
            <div style={cardStyle}>
              {sorted.length === 0 ? (
                <p style={{ textAlign: "center", color: T.textSec, padding: 40 }}>Chưa có giao dịch nào. Nhấn nút <strong>+</strong> để thêm!</p>
              ) : sorted.map((t) => {
                const cat = getCatInfo(t.category, t.type);
                const user = USERS_LIST.find((u) => u.id === t.user_id);
                return (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${T.cardBorder}`, gap: 12 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 14, background: `${cat.color}15`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{cat.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 500, color: T.text }}>{t.note || cat.label}</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: `${cat.color}18`, color: cat.color, fontWeight: 500 }}>{cat.label}</span>
                        <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: darkMode ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)", color: T.textSec }}>{user?.avatar} {user?.name}</span>
                        <span style={{ fontSize: 11, color: T.textSec }}>{new Date(t.date).toLocaleDateString("vi-VN")}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 700, color: t.type === "income" ? T.green : T.red }}>
                        {t.type === "income" ? "+" : "-"}{showAmounts ? formatFullMoney(t.amount) : "••••••"}
                      </span>
                      <button onClick={() => handleDelete(t.id)} style={{ background: "none", border: "none", color: T.textSec, cursor: "pointer", padding: 4, borderRadius: 6, display: "flex", opacity: 0.5 }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BUDGET */}
        {activeTab === "budget" && (
          <div>
            <h2 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 700 }}>Ngân sách tháng {filterMonth}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 600 }}>Tiến độ chi tiêu</h3>
                {CATEGORIES.map((cat) => {
                  const total = filtered.filter((t) => t.type === "expense" && t.category === cat.id).reduce((s, t) => s + t.amount, 0);
                  const budget = budgets[cat.id] || 0;
                  const percent = budget ? Math.round((total / budget) * 100) : 0;
                  return <BudgetBar key={cat.id} cat={{ ...cat, total, budget, percent }} />;
                })}
              </div>
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 600 }}>Thiết lập ngân sách</h3>
                {CATEGORIES.map((cat) => (
                  <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <span style={{ fontSize: 18, width: 28 }}>{cat.icon}</span>
                    <span style={{ fontSize: 13, color: T.text, width: 120, flexShrink: 0 }}>{cat.label}</span>
                    <input type="number" value={budgets[cat.id] || ""} placeholder="0"
                      onChange={(e) => updateBudget(cat.id, Number(e.target.value) || 0)}
                      style={{ ...inputStyle, padding: "8px 12px", fontSize: 13, textAlign: "right" }} />
                  </div>
                ))}
                <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 12, background: T.accentGlow, fontSize: 13, color: T.accent }}>
                  💡 Tổng ngân sách: {showAmounts ? formatFullMoney(Object.values(budgets).reduce((s, v) => s + (v || 0), 0)) : "••••••"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REPORTS */}
        {activeTab === "reports" && (
          <div>
            <h2 style={{ margin: "0 0 16px", fontSize: 20, fontWeight: 700 }}>Báo cáo chi tiết</h2>
            <div style={{ ...cardStyle, marginBottom: 16 }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>Chi tiêu theo danh mục</h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${T.cardBorder}` }}>
                      {["Danh mục", "Chồng", "Vợ", "Tổng", "Ngân sách", "Còn lại"].map((h) => (
                        <th key={h} style={{ textAlign: h === "Danh mục" ? "left" : "right", padding: "10px 12px", fontSize: 12, color: T.textSec, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((cat) => {
                      const chong = filtered.filter((t) => t.type === "expense" && t.category === cat.id && t.user_id === "chong").reduce((s, t) => s + t.amount, 0);
                      const vo = filtered.filter((t) => t.type === "expense" && t.category === cat.id && t.user_id === "vo").reduce((s, t) => s + t.amount, 0);
                      const total = chong + vo;
                      const budget = budgets[cat.id] || 0;
                      const remaining = budget - total;
                      if (total === 0 && budget === 0) return null;
                      return (
                        <tr key={cat.id} style={{ borderBottom: `1px solid ${T.cardBorder}` }}>
                          <td style={{ padding: "12px", fontSize: 14 }}><span style={{ fontSize: 18, marginRight: 8 }}>{cat.icon}</span>{cat.label}</td>
                          <td style={{ padding: "12px", textAlign: "right", fontSize: 14 }}>{showAmounts ? formatFullMoney(chong) : "•••"}</td>
                          <td style={{ padding: "12px", textAlign: "right", fontSize: 14 }}>{showAmounts ? formatFullMoney(vo) : "•••"}</td>
                          <td style={{ padding: "12px", textAlign: "right", fontSize: 14, fontWeight: 600 }}>{showAmounts ? formatFullMoney(total) : "•••"}</td>
                          <td style={{ padding: "12px", textAlign: "right", fontSize: 14, color: T.textSec }}>{showAmounts ? formatFullMoney(budget) : "•••"}</td>
                          <td style={{ padding: "12px", textAlign: "right", fontSize: 14, fontWeight: 600, color: remaining >= 0 ? T.green : T.red }}>{showAmounts ? formatFullMoney(remaining) : "•••"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ ...cardStyle, marginBottom: 16 }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>💳 Tổng hợp nợ</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[{ id: "no_the", label: "Nợ thẻ tín dụng", icon: "💳", color: "#FD79A8" }, { id: "no_hui", label: "Nợ hụi", icon: "🔄", color: "#E17055" }].map((debt) => {
                  const totalPaid = filtered.filter((t) => t.category === debt.id).reduce((s, t) => s + t.amount, 0);
                  const budget = budgets[debt.id] || 0;
                  return (
                    <div key={debt.id} style={{ padding: 20, borderRadius: 16, background: `${debt.color}10`, border: `1px solid ${debt.color}25` }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>{debt.icon}</div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: T.text, marginBottom: 4 }}>{debt.label}</div>
                      <div style={{ fontSize: 13, color: T.textSec }}>Đã trả tháng này:</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: debt.color }}>{showAmounts ? formatFullMoney(totalPaid) : "••••••"}</div>
                      <div style={{ fontSize: 12, color: T.textSec, marginTop: 4 }}>Hạn mức: {showAmounts ? formatFullMoney(budget) : "•••"}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 600 }}>💵 Nguồn thu nhập</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                {INCOME_CATEGORIES.map((cat) => {
                  const total = filtered.filter((t) => t.type === "income" && t.category === cat.id).reduce((s, t) => s + t.amount, 0);
                  if (total === 0) return null;
                  return (
                    <div key={cat.id} style={{ padding: 16, borderRadius: 14, background: `${cat.color}10`, border: `1px solid ${cat.color}20` }}>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{cat.icon}</div>
                      <div style={{ fontSize: 13, color: T.textSec }}>{cat.label}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: cat.color, marginTop: 2 }}>{showAmounts ? formatFullMoney(total) : "••••••"}</div>
                    </div>
                  );
                })}
                {INCOME_CATEGORIES.every(cat => filtered.filter(t => t.type === "income" && t.category === cat.id).reduce((s, t) => s + t.amount, 0) === 0) && (
                  <p style={{ color: T.textSec, gridColumn: "1 / -1", textAlign: "center", padding: 20 }}>Chưa có thu nhập nào được ghi nhận</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FAB */}
      <button onClick={() => setShowAddModal(true)}
        style={{ position: "fixed", bottom: 28, right: 28, width: 60, height: 60, borderRadius: 20, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", border: "none", boxShadow: "0 8px 32px rgba(99,102,241,0.4)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 90, transition: "transform 0.2s" }}
        onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.1)"}
        onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}>
        <Plus size={28} />
      </button>

      {/* ADD MODAL */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: T.modalBg, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20, backdropFilter: "blur(8px)" }}
          onClick={(e) => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className="animate-slideUp" style={{ ...cardStyle, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Thêm giao dịch mới</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: T.textSec, cursor: "pointer", padding: 4 }}><X size={22} /></button>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 4, borderRadius: 14, background: darkMode ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
              {[{ v: "expense", l: "Chi tiêu", c: T.red }, { v: "income", l: "Thu nhập", c: T.green }].map((t) => (
                <button key={t.v} onClick={() => setForm({ ...form, type: t.v, category: t.v === "income" ? "luong" : "an_uong" })}
                  style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer", background: form.type === t.v ? t.c : "transparent", color: form.type === t.v ? "#fff" : T.textSec, transition: "all 0.2s" }}>
                  {t.l}
                </button>
              ))}
            </div>

            <label style={{ fontSize: 13, color: T.textSec, fontWeight: 500, display: "block", marginBottom: 6 }}>Người thực hiện</label>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {USERS_LIST.map((u) => (
                <button key={u.id} onClick={() => setForm({ ...form, user: u.id })}
                  style={{ flex: 1, padding: "10px 16px", borderRadius: 12, fontSize: 14, fontWeight: 500, cursor: "pointer", border: form.user === u.id ? `2px solid ${T.accent}` : `1px solid ${T.inputBorder}`, background: form.user === u.id ? T.accentGlow : "transparent", color: form.user === u.id ? T.accent : T.text, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  {u.avatar} {u.name}
                </button>
              ))}
            </div>

            <label style={{ fontSize: 13, color: T.textSec, fontWeight: 500, display: "block", marginBottom: 6 }}>Danh mục</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {(form.type === "income" ? INCOME_CATEGORIES : CATEGORIES).map((cat) => (
                <button key={cat.id} onClick={() => setForm({ ...form, category: cat.id })}
                  style={{ padding: "8px 14px", borderRadius: 10, fontSize: 13, cursor: "pointer", border: form.category === cat.id ? `2px solid ${cat.color}` : `1px solid ${T.inputBorder}`, background: form.category === cat.id ? `${cat.color}18` : "transparent", color: form.category === cat.id ? cat.color : T.text, display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s" }}>
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>

            <label style={{ fontSize: 13, color: T.textSec, fontWeight: 500, display: "block", marginBottom: 6 }}>Số tiền (VNĐ)</label>
            <input type="number" placeholder="Nhập số tiền..." value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} style={{ ...inputStyle, marginBottom: 16, fontSize: 18, fontWeight: 600 }} />

            <label style={{ fontSize: 13, color: T.textSec, fontWeight: 500, display: "block", marginBottom: 6 }}>Ghi chú</label>
            <input type="text" placeholder="VD: Đi chợ, mua sách, trả nợ..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} style={{ ...inputStyle, marginBottom: 16 }} />

            <label style={{ fontSize: 13, color: T.textSec, fontWeight: 500, display: "block", marginBottom: 6 }}>Ngày</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={{ ...inputStyle, marginBottom: 24 }} />

            <button onClick={handleAdd} disabled={saving} style={{ ...btnPrimary, width: "100%", justifyContent: "center", padding: "14px 24px", fontSize: 16, opacity: saving ? 0.7 : 1 }}>
              {saving ? <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} /> : <Check size={20} />}
              {saving ? "Đang lưu..." : "Thêm giao dịch"}
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @media (max-width: 768px) { main > div > div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  );
}
