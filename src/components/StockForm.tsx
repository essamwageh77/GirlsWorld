import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, Package, Sparkles } from 'lucide-react';
import { StockItem, AppSettings } from '../types';

interface StockFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Partial<StockItem>) => void;
  settings: AppSettings;
  initialData?: StockItem;
}

export default function StockForm({ isOpen, onClose, onSave, settings, initialData }: StockFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [quantity, setQuantity] = useState<string | number>(0);
  const [itemPrice, setItemPrice] = useState<string | number>(0);
  const [sellingPrice, setSellingPrice] = useState<string | number>(0);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || '');
        setCategory(initialData.category || settings.categories[0] || '');
        setStatus(initialData.status || settings.statuses[0] || '');
        setQuantity(initialData.quantity ?? 0);
        setItemPrice(initialData.itemPrice ?? 0);
        setSellingPrice(initialData.sellingPrice ?? 0);
      } else {
        setName('');
        setCategory(settings.categories[0] || '');
        setStatus(settings.statuses[0] || '');
        setQuantity(0);
        setItemPrice(0);
        setSellingPrice(0);
      }
    }
  }, [isOpen, initialData, settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = typeof quantity === 'number' ? quantity : parseInt(quantity, 10);
    const ip = typeof itemPrice === 'number' ? itemPrice : parseFloat(itemPrice);
    const sp = typeof sellingPrice === 'number' ? sellingPrice : parseFloat(sellingPrice);

    onSave({
      name,
      category,
      status,
      quantity: Number.isNaN(q) ? 0 : q,
      itemPrice: Number.isNaN(ip) ? 0 : ip,
      sellingPrice: Number.isNaN(sp) ? 0 : sp,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-brand-dark/20 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg glass p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl border-white/50 overflow-y-auto max-h-[90vh]"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Sparkles size={120} />
            </div>

            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-brand-dark flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-pink-100 text-pink-500">
                  <Package size={22} />
                </div>
                {initialData ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-rose-50 text-gray-400 hover:text-rose-500 rounded-xl transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Product Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-3.5 sm:p-4 outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all text-sm"
                  placeholder="e.g. Silk Velvet Hair Bow"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-3.5 sm:p-4 outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all appearance-none cursor-pointer text-sm"
                  >
                    {settings.categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-3.5 sm:p-4 outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all appearance-none cursor-pointer text-sm"
                  >
                    {settings.statuses.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Quantity</label>
                  <input
                    required
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-primary/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Cost</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-primary/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Selling</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-4 outline-none focus:ring-2 focus:ring-brand-primary/50"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-4 rounded-2xl border border-white/50 text-brand-dark/60 font-bold hover:bg-white/20 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-[2] bg-brand-primary text-white font-bold py-4 rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  {initialData ? 'Update Item' : 'Add Product'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
