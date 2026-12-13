import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Filter, 
  ChevronDown, 
  Package, 
  DollarSign, 
  Edit2,
  Trash2,
  AlertTriangle,
  ArrowUpDown
} from 'lucide-react';
import { StockItem, AppSettings } from '../types';
import StockForm from './StockForm';

interface StockProps {
  items: StockItem[];
  onAdd: (item: Partial<StockItem>) => Promise<void>;
  onUpdate: (id: string, item: Partial<StockItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  settings: AppSettings;
}

export default function Stock({ items, onAdd, onUpdate, onDelete, settings }: StockProps) {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | undefined>(undefined);
  const [deletingItem, setDeletingItem] = useState<StockItem | null>(null);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'All' || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleEdit = (item: StockItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleSave = async (data: Partial<StockItem>) => {
    if (editingItem) {
      await onUpdate(editingItem.id, data);
    } else {
      await onAdd(data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
        <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto flex-1">
          <div className="relative flex-1 group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-primary/60 group-hover:text-brand-primary transition-colors">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/30 backdrop-blur-md border border-white/40 text-brand-dark text-sm rounded-2xl focus:ring-2 focus:ring-brand-primary/50 outline-none pl-11 p-3.5 transition-all shadow-xl placeholder-brand-dark/30"
              placeholder="Search products..."
            />
          </div>

          <div className="flex gap-4">
            <div className="relative">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-white/30 backdrop-blur-md border border-white/40 text-brand-dark text-sm rounded-2xl p-3.5 pr-10 outline-none focus:ring-2 focus:ring-brand-primary/50 appearance-none cursor-pointer shadow-lg min-w-[140px]"
              >
                <option value="All">All Categories</option>
                {settings.categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/40 pointer-events-none" size={16} />
            </div>

            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-white/30 backdrop-blur-md border border-white/40 text-brand-dark text-sm rounded-2xl p-3.5 pr-10 outline-none focus:ring-2 focus:ring-brand-primary/50 appearance-none cursor-pointer shadow-lg min-w-[140px]"
              >
                <option value="All">All Statuses</option>
                {settings.statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-dark/40 pointer-events-none" size={16} />
            </div>
          </div>
        </div>

        <button 
          onClick={() => { setEditingItem(undefined); setIsFormOpen(true); }}
          className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-brand-primary text-white font-bold text-sm shadow-xl shadow-brand-primary/20 hover:scale-[1.02] transition-all transform active:scale-[0.98] w-full sm:w-auto"
        >
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Stock Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-table overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/20 text-[10px] uppercase tracking-wider font-black opacity-50 text-brand-dark">
                <th className="pb-4 px-8 pt-6">Product</th>
                <th className="pb-4 px-6 pt-6">Category</th>
                <th className="pb-4 px-6 pt-6">Cost</th>
                <th className="pb-4 px-6 pt-6">Selling</th>
                <th className="pb-4 px-6 pt-6">Stock</th>
                <th className="pb-4 px-8 pt-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredItems.map((item, i) => (
                <motion.tr 
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-white/10 hover:bg-white/20 transition-colors group cursor-pointer"
                  onClick={() => handleEdit(item)}
                >
                  <td className="py-4 px-8">
                    <div className="flex flex-col">
                      <span className="font-bold text-brand-dark group-hover:text-brand-primary transition-colors">{item.name}</span>
                      <span className="text-[10px] opacity-40 uppercase tracking-widest font-black">#{item.id.slice(0,6)}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-lg bg-pink-100/50 text-brand-primary text-[10px] font-bold uppercase border border-pink-100">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-brand-dark/60 font-medium">${item.itemPrice.toFixed(2)}</td>
                  <td className="py-4 px-6 text-brand-primary font-bold">${item.sellingPrice.toFixed(2)}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${item.quantity < 10 ? 'text-rose-500' : 'text-brand-dark'}`}>
                        {item.quantity}
                      </span>
                      {item.quantity < 10 && <AlertTriangle size={14} className="text-rose-400 animate-pulse" />}
                    </div>
                  </td>
                  <td className="py-4 px-8 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        item.status === 'Sold Out' || item.quantity === 0
                        ? 'bg-red-400/20 text-red-700' 
                        : item.quantity < 10 
                          ? 'bg-amber-400/20 text-amber-700' 
                          : 'bg-green-400/20 text-green-700'
                      }`}>
                        {item.quantity === 0 ? 'Sold Out' : item.status}
                      </span>
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setDeletingItem(item); }}
                        className="p-2 text-rose-400 sm:opacity-0 group-hover:opacity-100 hover:bg-rose-50 rounded-xl transition-all"
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredItems.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-brand-primary mx-auto mb-4 border border-white/50">
              <Package size={32} />
            </div>
            <h4 className="text-brand-dark font-bold text-lg mb-1">Magical Trunk is Empty</h4>
            <p className="text-brand-dark/40 text-sm">No products match your current filters. ✨</p>
          </div>
        )}
      </motion.div>

      <StockForm 
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingItem(undefined); }}
        onSave={handleSave}
        settings={settings}
        initialData={editingItem}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingItem(null)}
              className="absolute inset-0 bg-brand-dark/30 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md glass p-6 rounded-[2.5rem] shadow-2xl border border-white/50 space-y-6 text-center overflow-hidden"
            >
              <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mx-auto shadow-inner">
                <Trash2 size={26} />
              </div>

              <div>
                <h3 className="text-xl font-bold text-brand-dark mb-2">Delete Product?</h3>
                <p className="text-sm text-brand-dark/70">
                  Are you sure you want to remove <span className="font-bold text-brand-dark">"{deletingItem.name}"</span> from your stock? This action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="flex-1 px-5 py-3.5 rounded-2xl border border-white/60 text-brand-dark/70 font-bold hover:bg-white/40 transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(deletingItem.id);
                    setDeletingItem(null);
                  }}
                  className="flex-1 px-5 py-3.5 rounded-2xl bg-rose-500 text-white font-bold hover:bg-rose-600 transition-all text-sm shadow-xl shadow-rose-500/20 active:scale-95"
                >
                  Delete Item
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
