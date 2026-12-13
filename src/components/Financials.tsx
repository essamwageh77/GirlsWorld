import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Plus, 
  Trash2, 
  Calendar,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles
} from 'lucide-react';
import { Order, Expense, AppSettings } from '../types';

interface FinancialsProps {
  orders: Order[];
  expenses: Expense[];
  onAddExpense: (expense: Partial<Expense>) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
  settings: AppSettings;
}

export default function Financials({ orders, expenses, onAddExpense, onDeleteExpense, settings }: FinancialsProps) {
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCat, setExpenseCat] = useState(settings.expenseCategories[0] || 'General');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (settings.expenseCategories.length > 0 && !settings.expenseCategories.includes(expenseCat)) {
      setExpenseCat(settings.expenseCategories[0]);
    }
  }, [settings.expenseCategories, expenseCat]);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const dailyIncome = orders
      .filter(o => new Date(o.date).toDateString() === todayStr)
      .reduce((acc, o) => acc + o.totalAmount, 0);

    const dailyExpenses = expenses
      .filter(e => new Date(e.date).toDateString() === todayStr)
      .reduce((acc, e) => acc + e.amount, 0);

    const monthlyIncome = orders
      .filter(o => {
        const d = new Date(o.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((acc, o) => acc + o.totalAmount, 0);

    const monthlyExpenses = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((acc, e) => acc + e.amount, 0);

    return {
      dailyIncome,
      dailyExpenses,
      dailyProfit: dailyIncome - dailyExpenses,
      monthlyIncome,
      monthlyExpenses,
      monthlyProfit: monthlyIncome - monthlyExpenses
    };
  }, [orders, expenses]);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseDesc || !expenseAmount || isSaving) return;
    setIsSaving(true);
    try {
      await onAddExpense({
        description: expenseDesc,
        amount: parseFloat(expenseAmount),
        category: expenseCat,
        date: new Date().toISOString()
      });
      setExpenseDesc('');
      setExpenseAmount('');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/40 backdrop-blur-lg border border-white/50 p-6 rounded-[2rem] shadow-xl">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-dark">Today's Income</p>
            <div className="p-2 rounded-xl bg-green-100 text-green-600"><ArrowUpRight size={16} /></div>
          </div>
          <h3 className="text-3xl font-black text-brand-primary">${stats.dailyIncome.toFixed(2)}</h3>
          <p className="text-[10px] text-brand-dark/40 font-bold mt-1 uppercase">Daily Gross</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/40 backdrop-blur-lg border border-white/50 p-6 rounded-[2rem] shadow-xl">
          <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-brand-dark">Today's Expenses</p>
            <div className="p-2 rounded-xl bg-rose-100 text-rose-600"><ArrowDownRight size={16} /></div>
          </div>
          <h3 className="text-3xl font-black text-brand-primary">${stats.dailyExpenses.toFixed(2)}</h3>
          <p className="text-[10px] text-brand-dark/40 font-bold mt-1 uppercase">Daily Spent</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-brand-primary p-6 rounded-[2rem] shadow-xl shadow-brand-primary/20 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-125 transition-transform duration-500"><Sparkles size={48} /></div>
          <p className="text-[10px] uppercase tracking-widest font-bold opacity-80 mb-4">Today's Net Profit</p>
          <h3 className="text-3xl font-black">${stats.dailyProfit.toFixed(2)}</h3>
          <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-white bg-white/20 w-fit px-2 py-1 rounded-full uppercase tracking-widest">
            {stats.dailyProfit >= 0 ? 'Sparkling Clean! ✨' : 'Needs attention 🌸'}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Summary */}
        <div className="space-y-6">
          <h3 className="font-display text-xl font-bold text-brand-dark flex items-center gap-2 px-2">
            <Calendar size={20} className="text-brand-primary" />
            Monthly Overview
          </h3>
          <div className="glass-table p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-brand-dark/50 uppercase tracking-widest">Total Monthly Income</p>
                <p className="text-2xl font-black text-brand-primary">${stats.monthlyIncome.toFixed(2)}</p>
              </div>
              <div className="w-1.5 h-12 bg-green-200 rounded-full" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-brand-dark/50 uppercase tracking-widest">Total Monthly Expenses</p>
                <p className="text-2xl font-black text-brand-primary">${stats.monthlyExpenses.toFixed(2)}</p>
              </div>
              <div className="w-1.5 h-12 bg-rose-200 rounded-full" />
            </div>
            <div className="pt-6 border-t border-white/20">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-brand-primary/5 border border-brand-primary/20">
                <div>
                  <p className="text-xs font-bold text-brand-primary uppercase tracking-widest">Net Profit for {new Date().toLocaleString('default', { month: 'long' })}</p>
                  <p className="text-3xl font-black text-brand-primary">${stats.monthlyProfit.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-2xl bg-brand-primary text-white shadow-lg shadow-brand-primary/20">
                  <TrendingUp size={24} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expenses Manager */}
        <div className="space-y-6">
          <h3 className="font-display text-xl font-bold text-brand-dark flex items-center gap-2 px-2">
            <Plus size={20} className="text-brand-primary" />
            Register Expense
          </h3>
          <div className="glass-table p-8">
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  className="bg-white/40 border border-white/50 text-brand-dark rounded-xl p-3 text-sm outline-none"
                  placeholder="Description..."
                  required
                />
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/30" size={14} />
                  <input
                    type="number"
                    step="0.01"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-xl p-3 pl-8 text-sm outline-none"
                    placeholder="Amount..."
                    required
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <select
                  value={expenseCat}
                  onChange={(e) => setExpenseCat(e.target.value)}
                  className="flex-1 bg-white/40 border border-white/50 text-brand-dark rounded-xl p-3 text-sm outline-none appearance-none cursor-pointer"
                >
                  {settings.expenseCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-brand-primary text-white font-bold px-6 rounded-xl hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-brand-primary/20 disabled:opacity-60"
                >
                  {isSaving ? 'Saving...' : 'Add'}
                </button>
              </div>
            </form>

            <div className="mt-8 space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
              {[...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(exp => (
                <div key={exp.id} className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40">
                  <div>
                    <p className="text-sm font-bold text-brand-dark">{exp.description}</p>
                    <p className="text-[10px] text-brand-dark/40 font-medium uppercase tracking-widest">{exp.category} • {new Date(exp.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-rose-500">-${exp.amount.toFixed(2)}</span>
                    <button onClick={() => onDeleteExpense(exp.id)} className="p-1.5 text-rose-400 hover:text-rose-600 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {expenses.length === 0 && (
                <div className="text-center py-10 opacity-30">
                  <PieChart size={32} className="mx-auto mb-2" />
                  <p className="text-xs font-bold uppercase tracking-widest">No expenses logged today</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
