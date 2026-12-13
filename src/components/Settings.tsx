import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Settings as SettingsIcon, Sparkles, Check } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => Promise<void>;
}

export default function Settings({ settings, onUpdateSettings }: SettingsProps) {
  const [newCategory, setNewCategory] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const persistSettings = async (next: AppSettings, successText: string, clearInput?: () => void) => {
    setIsSaving(true);
    setErrorMessage(null);
    setSaveMessage(null);
    try {
      await onUpdateSettings(next);
      clearInput?.();
      setSaveMessage(successText);
      setTimeout(() => {
        setSaveMessage((prev) => (prev === successText ? null : prev));
      }, 2500);
    } catch {
      setErrorMessage('Could not save changes to the database. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed || isSaving) return;
    if (settings.categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage(`"${trimmed}" already exists in Item Categories.`);
      return;
    }
    await persistSettings(
      {
        ...settings,
        categories: [...settings.categories, trimmed],
      },
      `Added "${trimmed}"`,
      () => setNewCategory('')
    );
  };

  const removeCategory = async (cat: string) => {
    if (isSaving) return;
    await persistSettings(
      {
        ...settings,
        categories: settings.categories.filter((c) => c !== cat),
      },
      `Removed "${cat}"`
    );
  };

  const addStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newStatus.trim();
    if (!trimmed || isSaving) return;
    if (settings.statuses.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage(`"${trimmed}" already exists in Item Statuses.`);
      return;
    }
    await persistSettings(
      {
        ...settings,
        statuses: [...settings.statuses, trimmed],
      },
      `Added "${trimmed}"`,
      () => setNewStatus('')
    );
  };

  const removeStatus = async (status: string) => {
    if (isSaving) return;
    await persistSettings(
      {
        ...settings,
        statuses: settings.statuses.filter((s) => s !== status),
      },
      `Removed "${status}"`
    );
  };

  const addExpenseCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newExpenseCategory.trim();
    if (!trimmed || isSaving) return;
    if (settings.expenseCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage(`"${trimmed}" already exists in Expense Categories.`);
      return;
    }
    await persistSettings(
      {
        ...settings,
        expenseCategories: [...settings.expenseCategories, trimmed],
      },
      `Added "${trimmed}"`,
      () => setNewExpenseCategory('')
    );
  };

  const removeExpenseCategory = async (cat: string) => {
    if (isSaving) return;
    await persistSettings(
      {
        ...settings,
        expenseCategories: settings.expenseCategories.filter((c) => c !== cat),
      },
      `Removed "${cat}"`
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {(saveMessage || errorMessage) && (
        <div
          className={`px-5 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm ${
            errorMessage
              ? 'bg-rose-500/90 text-white'
              : 'bg-emerald-500/90 text-white'
          }`}
        >
          {!errorMessage && <Check size={16} />}
          <span>{errorMessage || `${saveMessage} — saved to database`}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Categories Manager */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-table p-5 sm:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-pink-100 text-pink-500">
              <Sparkles size={20} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-brand-dark">Item Categories</h3>
          </div>

          <form onSubmit={addCategory} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              disabled={isSaving}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full disabled:opacity-60"
              placeholder="New Category..."
            />
            <button
              type="submit"
              disabled={isSaving || !newCategory.trim()}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0 disabled:opacity-50"
            >
              <Plus size={20} />
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.categories.map((cat) => (
              <div
                key={cat}
                className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors"
              >
                <span className="text-sm font-medium text-brand-dark">{cat}</span>
                <button
                  type="button"
                  onClick={() => removeCategory(cat)}
                  disabled={isSaving}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all disabled:opacity-40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Status Manager */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-table p-5 sm:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-500">
              <SettingsIcon size={20} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-brand-dark">Item Statuses</h3>
          </div>

          <form onSubmit={addStatus} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              disabled={isSaving}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full disabled:opacity-60"
              placeholder="New Status..."
            />
            <button
              type="submit"
              disabled={isSaving || !newStatus.trim()}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0 disabled:opacity-50"
            >
              <Plus size={20} />
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.statuses.map((status) => (
              <div
                key={status}
                className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors"
              >
                <span className="text-sm font-medium text-brand-dark">{status}</span>
                <button
                  type="button"
                  onClick={() => removeStatus(status)}
                  disabled={isSaving}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all disabled:opacity-40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Expense Categories Manager */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-table p-5 sm:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-500">
              <Plus size={20} />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-brand-dark">Expense Cats</h3>
          </div>

          <form onSubmit={addExpenseCategory} className="flex gap-2 mb-6">
            <input
              type="text"
              value={newExpenseCategory}
              onChange={(e) => setNewExpenseCategory(e.target.value)}
              disabled={isSaving}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full disabled:opacity-60"
              placeholder="New Cat..."
            />
            <button
              type="submit"
              disabled={isSaving || !newExpenseCategory.trim()}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0 disabled:opacity-50"
            >
              <Plus size={20} />
            </button>
          </form>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.expenseCategories.map((cat) => (
              <div
                key={cat}
                className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors"
              >
                <span className="text-sm font-medium text-brand-dark">{cat}</span>
                <button
                  type="button"
                  onClick={() => removeExpenseCategory(cat)}
                  disabled={isSaving}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all disabled:opacity-40"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="mt-6 p-6 rounded-[2rem] bg-white/40 border border-white/50">
        <p className="text-xs text-brand-dark/50 font-medium">
          Note: Changes to categories and statuses are saved immediately to the database and update dropdown lists across the app.
          Existing items with removed values will retain their original data until edited.
        </p>
      </div>
    </div>
  );
}
