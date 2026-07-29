import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, Trash2, Settings as SettingsIcon, Save, Sparkles } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
}

export default function Settings({ settings, onUpdateSettings }: SettingsProps) {
  const [newCategory, setNewCategory] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('');

  const addCategory = () => {
    if (newCategory.trim() && !settings.categories.includes(newCategory.trim())) {
      onUpdateSettings({
        ...settings,
        categories: [...settings.categories, newCategory.trim()]
      });
      setNewCategory('');
    }
  };

  const removeCategory = (cat: string) => {
    onUpdateSettings({
      ...settings,
      categories: settings.categories.filter(c => c !== cat)
    });
  };

  const addStatus = () => {
    if (newStatus.trim() && !settings.statuses.includes(newStatus.trim())) {
      onUpdateSettings({
        ...settings,
        statuses: [...settings.statuses, newStatus.trim()]
      });
      setNewStatus('');
    }
  };

  const removeStatus = (status: string) => {
    onUpdateSettings({
      ...settings,
      statuses: settings.statuses.filter(s => s !== status)
    });
  };

  const addExpenseCategory = () => {
    if (newExpenseCategory.trim() && !settings.expenseCategories.includes(newExpenseCategory.trim())) {
      onUpdateSettings({
        ...settings,
        expenseCategories: [...settings.expenseCategories, newExpenseCategory.trim()]
      });
      setNewExpenseCategory('');
    }
  };

  const removeExpenseCategory = (cat: string) => {
    onUpdateSettings({
      ...settings,
      expenseCategories: settings.expenseCategories.filter(c => c !== cat)
    });
  };

  return (
    <div className="space-y-8 max-w-5xl">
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

          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full"
              placeholder="New Category..."
            />
            <button 
              onClick={addCategory}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.categories.map((cat) => (
              <div key={cat} className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors">
                <span className="text-sm font-medium text-brand-dark">{cat}</span>
                <button 
                  onClick={() => removeCategory(cat)}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all"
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

          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full"
              placeholder="New Status..."
            />
            <button 
              onClick={addStatus}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.statuses.map((status) => (
              <div key={status} className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors">
                <span className="text-sm font-medium text-brand-dark">{status}</span>
                <button 
                  onClick={() => removeStatus(status)}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all"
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

          <div className="flex gap-2 mb-6">
            <input
              type="text"
              value={newExpenseCategory}
              onChange={(e) => setNewExpenseCategory(e.target.value)}
              className="flex-1 bg-white/30 border border-white/40 text-brand-dark text-sm rounded-xl p-3 focus:ring-2 focus:ring-brand-primary/50 outline-none w-full"
              placeholder="New Cat..."
            />
            <button 
              onClick={addExpenseCategory}
              className="p-3 bg-brand-primary text-white rounded-xl hover:scale-105 active:scale-95 transition-transform shrink-0"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {settings.expenseCategories.map((cat) => (
              <div key={cat} className="flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 group hover:bg-white/40 transition-colors">
                <span className="text-sm font-medium text-brand-dark">{cat}</span>
                <button 
                  onClick={() => removeExpenseCategory(cat)}
                  className="p-1.5 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-lg transition-all"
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
          Note: Changes to categories and statuses will update the dropdown lists across the app. 
          Existing items with removed values will retain their original data until edited.
        </p>
      </div>
    </div>
  );
}
