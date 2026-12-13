import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  ShoppingBag, 
  Download, 
  Calendar,
  User,
  ChevronRight,
  Sparkles,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Order, StockItem, AppSettings } from '../types';
import { generateReceiptPDF } from '../lib/pdf';
import OrderForm from './OrderForm';

interface OrdersProps {
  orders: Order[];
  onAddOrder: (order: Partial<Order>) => Promise<void>;
  stockItems: StockItem[];
  settings: AppSettings;
}

export default function Orders({ orders, onAddOrder, stockItems, settings }: OrdersProps) {
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const filteredOrders = orders.filter(order => 
    order.customerName.toLowerCase().includes(search.toLowerCase()) ||
    order.customerPhone.includes(search)
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative w-full sm:w-96 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-primary/60 group-hover:text-brand-primary transition-colors">
            <Search size={18} />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/30 backdrop-blur-md border border-white/40 text-brand-dark text-sm rounded-2xl focus:ring-2 focus:ring-brand-primary/50 outline-none pl-11 p-3.5 transition-all shadow-xl placeholder-brand-dark/30"
            placeholder="Search by customer or phone..."
          />
        </div>

        <button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-brand-primary text-white font-bold text-sm shadow-xl shadow-brand-primary/20 hover:scale-[1.02] transition-all transform active:scale-[0.98] w-full sm:w-auto"
        >
          <Plus size={18} />
          <span>Register New Order</span>
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-table overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/20 text-[10px] uppercase tracking-wider font-black opacity-50 text-brand-dark">
                <th className="pb-4 px-8 pt-6">Order ID</th>
                <th className="pb-4 px-6 pt-6">Customer</th>
                <th className="pb-4 px-6 pt-6">Date</th>
                <th className="pb-4 px-6 pt-6">Amount</th>
                <th className="pb-4 px-6 pt-6 text-center">Receipt</th>
                <th className="pb-4 px-8 pt-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredOrders.map((order, i) => (
                <motion.tr 
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-white/10 hover:bg-white/20 transition-colors group"
                >
                  <td className="py-4 px-8 font-bold text-brand-dark">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-brand-dark">{order.customerName}</span>
                      <span className="text-[10px] opacity-60 font-medium">{order.customerPhone}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-brand-dark/70 font-medium">
                    {new Date(order.date).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-6 font-black text-brand-primary">
                    ${order.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <button 
                      onClick={() => generateReceiptPDF(order)}
                      className="p-2.5 rounded-xl bg-white/40 hover:bg-brand-primary hover:text-white text-brand-primary transition-all shadow-sm flex items-center gap-2 mx-auto"
                    >
                      <Download size={16} />
                      <span className="text-xs font-bold">PDF</span>
                    </button>
                  </td>
                  <td className="py-4 px-8 text-right">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase inline-flex items-center gap-1.5 ${
                      order.status === 'Completed' 
                      ? 'bg-green-400/20 text-green-700' 
                      : order.status === 'Pending'
                        ? 'bg-amber-400/20 text-amber-700'
                        : 'bg-rose-400/20 text-rose-700'
                    }`}>
                      {order.status === 'Completed' ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {order.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredOrders.length === 0 && (
          <div className="p-20 text-center">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-brand-primary mx-auto mb-4 border border-white/50">
              <ShoppingBag size={32} />
            </div>
            <h4 className="text-brand-dark font-bold text-lg mb-1">No Orders Yet</h4>
            <p className="text-brand-dark/40 text-sm">Start by registering your first sale! ✨</p>
          </div>
        )}
      </motion.div>

      <OrderForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={onAddOrder}
        stockItems={stockItems}
      />
    </div>
  );
}
