"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

// ===== Hook: Transactions =====
export function useTransactions(filterMonth) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const startDate = `${filterMonth}-01`;
    const endDate = `${filterMonth}-31`;

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false });

    if (!error && data) setTransactions(data);
    setLoading(false);
  }, [filterMonth]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("transactions-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transactions" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setTransactions((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === "DELETE") {
            setTransactions((prev) => prev.filter((t) => t.id !== payload.old.id));
          } else if (payload.eventType === "UPDATE") {
            setTransactions((prev) =>
              prev.map((t) => (t.id === payload.new.id ? payload.new : t))
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addTransaction = async (transaction) => {
    const { data, error } = await supabase
      .from("transactions")
      .insert([{
        type: transaction.type,
        category: transaction.category,
        amount: transaction.amount,
        note: transaction.note,
        date: transaction.date,
        user_id: transaction.user,
      }])
      .select()
      .single();

    if (error) {
      console.error("Lỗi thêm giao dịch:", error);
      return null;
    }
    return data;
  };

  const deleteTransaction = async (id) => {
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) console.error("Lỗi xóa giao dịch:", error);
  };

  return { transactions, loading, addTransaction, deleteTransaction, refetch: fetchTransactions };
}

// ===== Hook: Budgets =====
export function useBudgets(filterMonth) {
  const [budgets, setBudgets] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("budgets")
      .select("*")
      .eq("month", filterMonth);

    if (!error && data) {
      const map = {};
      data.forEach((b) => { map[b.category] = b.amount; });
      setBudgets(map);
    }
    setLoading(false);
  }, [filterMonth]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("budgets-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "budgets" },
        (payload) => {
          if (payload.new) {
            setBudgets((prev) => ({ ...prev, [payload.new.category]: payload.new.amount }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateBudget = async (category, amount) => {
    // Optimistic update
    setBudgets((prev) => ({ ...prev, [category]: amount }));

    const { error } = await supabase
      .from("budgets")
      .upsert(
        { category, amount, month: filterMonth, updated_at: new Date().toISOString() },
        { onConflict: "category,month" }
      );

    if (error) {
      console.error("Lỗi cập nhật ngân sách:", error);
      fetchBudgets(); // rollback
    }
  };

  return { budgets, loading, updateBudget };
}
