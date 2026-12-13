import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, ShoppingBag, User, Phone, Plus, Trash2, Sparkles, Search } from 'lucide-react';
import { StockItem, Order, OrderItem } from '../types';

interface OrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (order: Partial<Order>) => Promise<void>;
  stockItems: StockItem[];
}

export default function OrderForm({ isOpen, onClose, onSave, stockItems }: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [search, setSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCustomerName('');
      setCustomerPhone('');
      setOrderItems([]);
      setSearch('');
      setError(null);
    }
  }, [isOpen]);

  const filteredStock = stockItems.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) && item.quantity > 0
  );

  const addItemToOrder = (item: StockItem) => {
    const existing = orderItems.find(oi => oi.productId === item.id);
    if (existing) {
      if (existing.quantity < item.quantity) {
        setOrderItems(orderItems.map(oi => 
          oi.productId === item.id ? { ...oi, quantity: oi.quantity + 1 } : oi
        ));
      }
    } else {
      setOrderItems([...orderItems, {
        productId: item.id,
        name: item.name,
        quantity: 1,
        price: item.sellingPrice
      }]);
    }
  };

  const removeItem = (id: string) => {
    setOrderItems(orderItems.filter(oi => oi.productId !== id));
  };

  const total = orderItems.reduce((acc, item) => acc + (item.quantity * item.price), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0 || isSaving) return;
    setIsSaving(true);
    setError(null);
    try {
      await onSave({
        customerName,
        customerPhone,
        items: orderItems,
        totalAmount: total,
        date: new Date().toISOString(),
        status: 'Completed'
      });
      onClose();
    } catch {
      setError('Failed to save order to the database. Please try again.');
    } finally {
      setIsSaving(false);
    }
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
            className="relative w-full max-w-4xl glass p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl border-white/50 overflow-y-auto flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-brand-dark flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-pink-100 text-pink-500">
                  <ShoppingBag size={22} />
                </div>
                New Order Entry
              </h2>
              <button onClick={onClose} className="p-2 hover:bg-rose-50 text-gray-400 hover:text-rose-500 rounded-xl">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-visible">
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/90 text-white text-xs font-bold">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 flex-1">
                {/* Left: Customer & Items selection */}
                <div className="space-y-6 flex flex-col">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Customer Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/30" size={16} />
                        <input
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-3 pl-10 outline-none focus:ring-2 focus:ring-brand-primary/50"
                          placeholder="Princess name..."
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1">Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/30" size={16} />
                        <input
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-2xl p-3 pl-10 outline-none focus:ring-2 focus:ring-brand-primary/50"
                          placeholder="Contact number..."
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col overflow-hidden">
                    <label className="text-xs font-bold text-brand-dark/60 uppercase tracking-widest ml-1 mb-2">Select Items</label>
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/30" size={16} />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-white/40 border border-white/50 text-brand-dark rounded-xl p-2.5 pl-10 text-sm outline-none"
                        placeholder="Search stock..."
                      />
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                      {filteredStock.map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => addItemToOrder(item)}
                          className="w-full flex items-center justify-between p-3 rounded-xl bg-white/20 border border-white/20 hover:bg-white/40 transition-all text-left"
                        >
                          <div>
                            <p className="font-bold text-brand-dark text-sm">{item.name}</p>
                            <p className="text-[10px] text-brand-dark/50 uppercase tracking-widest">{item.category} • {item.quantity} in stock</p>
                          </div>
                          <span className="font-bold text-brand-primary text-sm">${item.sellingPrice.toFixed(2)}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right: Cart Summary */}
                <div className="glass-table p-6 flex flex-col overflow-hidden">
                  <h3 className="text-lg font-bold text-brand-dark mb-4 flex items-center gap-2">
                    <Sparkles className="text-brand-primary" size={18} />
                    Order Summary
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar mb-4">
                    {orderItems.map(item => (
                      <div key={item.productId} className="flex items-center justify-between p-3 rounded-xl bg-white/40 border border-white/50">
                        <div className="flex-1">
                          <p className="font-bold text-brand-dark text-sm">{item.name}</p>
                          <p className="text-[10px] text-brand-dark/50">{item.quantity} x ${item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-brand-dark">${(item.quantity * item.price).toFixed(2)}</span>
                          <button 
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            className="p-1.5 text-rose-400 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {orderItems.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center opacity-30">
                        <ShoppingBag size={48} className="mb-2" />
                        <p className="text-sm font-bold">Your cart is empty</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/40 space-y-4">
                    <div className="flex justify-between items-center text-xl font-black text-brand-primary">
                      <span>Total Amount</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                    <button
                      type="submit"
                      disabled={orderItems.length === 0 || isSaving}
                      className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                    >
                      <Plus size={20} />
                      {isSaving ? 'Saving...' : 'Complete & Save'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
