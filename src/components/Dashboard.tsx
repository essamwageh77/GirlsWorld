import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  TrendingUp, 
  Heart, 
  Sparkles, 
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  Plus
} from 'lucide-react';
import { StockItem, Order, Expense, View } from '../types';

interface DashboardProps {
  items: StockItem[];
  orders: Order[];
  expenses: Expense[];
  onNavigate: (view: View) => void;
}

export default function Dashboard({ items, orders, expenses, onNavigate }: DashboardProps) {
  // Real Financial & Stock Metrics
  const metrics = useMemo(() => {
    const validOrders = orders.filter(o => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;

    const totalOrdersCount = orders.length;
    const completedOrdersCount = orders.filter(o => o.status === 'Completed').length;
    const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;

    const totalUnitsInStock = items.reduce((sum, i) => sum + (i.quantity || 0), 0);
    const lowStockItems = items.filter(i => (i.quantity || 0) <= 2);
    const totalStockValue = items.reduce((sum, i) => sum + (i.quantity || 0) * (i.sellingPrice || 0), 0);

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      totalOrdersCount,
      completedOrdersCount,
      pendingOrdersCount,
      totalUnitsInStock,
      lowStockItems,
      totalStockValue,
    };
  }, [items, orders, expenses]);

  // Recent 4 orders
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 4);
  }, [orders]);

  // Highlight stock items
  const highlightedStock = useMemo(() => {
    return items.slice(0, 4);
  }, [items]);

  const kpis = [
    {
      label: 'Total Sales Revenue',
      value: `$${metrics.totalRevenue.toFixed(2)}`,
      subtext: `From ${metrics.totalOrdersCount} order${metrics.totalOrdersCount === 1 ? '' : 's'}`,
      icon: DollarSign,
      color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      action: () => onNavigate('financials'),
    },
    {
      label: 'Net Profit',
      value: `$${metrics.netProfit.toFixed(2)}`,
      subtext: `Revenue minus $${metrics.totalExpenses.toFixed(2)} expenses`,
      icon: TrendingUp,
      color: metrics.netProfit >= 0 
        ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/20' 
        : 'bg-rose-500/10 text-rose-600 border-rose-500/20',
      action: () => onNavigate('financials'),
    },
    {
      label: 'Total Orders',
      value: metrics.totalOrdersCount.toString(),
      subtext: `${metrics.pendingOrdersCount} pending, ${metrics.completedOrdersCount} completed`,
      icon: ShoppingBag,
      color: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
      action: () => onNavigate('orders'),
    },
    {
      label: 'Stock Units Available',
      value: metrics.totalUnitsInStock.toString(),
      subtext: `${metrics.lowStockItems.length} product(s) low or out of stock`,
      icon: Package,
      color: metrics.lowStockItems.length > 0
        ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
        : 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      action: () => onNavigate('stock'),
    }
  ];

  return (
    <div className="space-y-8 h-full pb-8">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={kpi.action}
              className="glass p-6 rounded-[2rem] border border-white/50 shadow-xl hover:shadow-2xl transition-all cursor-pointer group flex flex-col justify-between relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-brand-dark/60">{kpi.label}</p>
                  <div className={`p-2.5 rounded-xl border ${kpi.color} group-hover:scale-110 transition-transform`}>
                    <Icon size={18} />
                  </div>
                </div>
                <h3 className="text-2xl lg:text-3xl font-black text-brand-dark tracking-tight">{kpi.value}</h3>
              </div>
              <p className="text-xs text-brand-dark/60 font-medium mt-3 flex items-center gap-1">
                {kpi.subtext}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Main Grid: Products & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Products in Stock Section */}
        <section className="glass-table p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-display text-xl font-bold text-brand-dark flex items-center gap-2">
                  Stock Overview
                </h3>
                <p className="text-xs text-brand-dark/50 mt-0.5">Real inventory status across products</p>
              </div>
              <button 
                onClick={() => onNavigate('stock')}
                className="text-brand-primary text-xs font-bold hover:underline flex items-center gap-1 group"
              >
                View Stock <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {highlightedStock.length === 0 ? (
              <div className="text-center py-10 px-4 bg-white/20 rounded-2xl border border-white/30 space-y-3">
                <Package size={36} className="mx-auto text-brand-dark/30" />
                <p className="text-sm font-bold text-brand-dark/70">No stock items found</p>
                <p className="text-xs text-brand-dark/50 max-w-xs mx-auto">Start adding items to your inventory to track stock levels here.</p>
                <button
                  onClick={() => onNavigate('stock')}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-md hover:bg-brand-primary/90 transition-all"
                >
                  <Plus size={14} /> Add First Product
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {highlightedStock.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => onNavigate('stock')}
                    className="p-4 rounded-2xl bg-white/30 border border-white/30 flex items-center gap-4 transition-all hover:bg-white/60 cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF9A9E] to-[#FAD0C4] flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform shadow-sm">
                      <Heart size={20} fill="currentColor" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center gap-2">
                        <h4 className="font-bold text-brand-dark text-sm truncate">{item.name}</h4>
                        <span className="text-brand-primary font-black text-sm shrink-0">${(item.sellingPrice || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center mt-1.5">
                        <p className="text-[10px] text-brand-dark/50 uppercase tracking-widest font-bold truncate">{item.category}</p>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          item.quantity === 0 
                            ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                            : item.quantity <= 2 
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {item.quantity === 0 ? 'Sold Out' : `${item.quantity} In Stock`}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/30 flex justify-between items-center text-xs text-brand-dark/60">
            <span>Total Catalog Products: <strong className="text-brand-dark">{items.length}</strong></span>
            <span>Est. Stock Value: <strong className="text-brand-dark">${metrics.totalStockValue.toFixed(2)}</strong></span>
          </div>
        </section>

        {/* Recent Orders Section */}
        <section className="glass-table p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="font-display text-xl font-bold text-brand-dark flex items-center gap-2">
                  Recent Orders
                </h3>
                <p className="text-xs text-brand-dark/50 mt-0.5">Latest transactions from customers</p>
              </div>
              <button 
                onClick={() => onNavigate('orders')}
                className="text-brand-primary text-xs font-bold hover:underline flex items-center gap-1 group"
              >
                View Orders <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="text-center py-10 px-4 bg-white/20 rounded-2xl border border-white/30 space-y-3">
                <ShoppingBag size={36} className="mx-auto text-brand-dark/30" />
                <p className="text-sm font-bold text-brand-dark/70">No orders recorded yet</p>
                <p className="text-xs text-brand-dark/50 max-w-xs mx-auto">Orders created in the store will appear here live in real time.</p>
                <button
                  onClick={() => onNavigate('orders')}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-md hover:bg-brand-primary/90 transition-all"
                >
                  <Plus size={14} /> Create First Order
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => {
                  const itemsCount = (order.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0);
                  const orderDate = order.date ? new Date(order.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
                  return (
                    <div 
                      key={order.id} 
                      onClick={() => onNavigate('orders')}
                      className="p-4 rounded-2xl bg-white/30 border border-white/30 flex items-center justify-between gap-4 transition-all hover:bg-white/60 cursor-pointer group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-brand-dark text-sm truncate">{order.customerName || 'Customer'}</h4>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 flex items-center gap-1 ${
                            order.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'Pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {order.status === 'Completed' && <CheckCircle2 size={10} />}
                            {order.status === 'Pending' && <Clock size={10} />}
                            {order.status === 'Cancelled' && <XCircle size={10} />}
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-brand-dark/60 mt-1 flex items-center gap-2">
                          <span>{itemsCount} item{itemsCount === 1 ? '' : 's'}</span>
                          <span>•</span>
                          <span>{orderDate}</span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-black text-brand-primary text-base">${(order.totalAmount || 0).toFixed(2)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/30 flex justify-between items-center text-xs text-brand-dark/60">
            <span>Pending Fulfillment: <strong className="text-brand-dark">{metrics.pendingOrdersCount}</strong></span>
            <span>Total Orders: <strong className="text-brand-dark">{metrics.totalOrdersCount}</strong></span>
          </div>
        </section>

      </div>

      {/* Dynamic Store Pulse Banner */}
      <div className="p-6 sm:p-8 rounded-[2.5rem] bg-gradient-to-r from-brand-primary via-pink-600 to-purple-600 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-15 pointer-events-none">
          <Sparkles size={120} />
        </div>
        
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} /> Real-time Store Health
          </div>

          <h4 className="text-2xl sm:text-3xl font-display font-bold">
            {metrics.lowStockItems.length > 0 
              ? `${metrics.lowStockItems.length} product(s) need restocking!` 
              : "Your inventory levels are looking sparkle-clean! ✨"}
          </h4>

          <p className="text-sm opacity-90 leading-relaxed">
            {metrics.lowStockItems.length > 0 ? (
              <>
                Some items like <strong className="underline">{metrics.lowStockItems.map(i => i.name).slice(0, 2).join(', ')}</strong> are running low or sold out. Restock them in the Stock view to avoid missing sales.
              </>
            ) : (
              <>
                You have <strong>{metrics.totalUnitsInStock} total units</strong> available across <strong>{items.length} products</strong>. Total revenue generated to date is <strong>${metrics.totalRevenue.toFixed(2)}</strong>.
              </>
            )}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button 
              onClick={() => onNavigate(metrics.lowStockItems.length > 0 ? 'stock' : 'orders')}
              className="px-6 py-2.5 rounded-xl bg-white text-brand-primary text-xs font-bold shadow-lg hover:bg-pink-50 transition-all active:scale-95 flex items-center gap-2"
            >
              {metrics.lowStockItems.length > 0 ? 'Restock Low Products' : 'Create New Order'}
              <ArrowRight size={14} />
            </button>
            <button 
              onClick={() => onNavigate('financials')}
              className="px-6 py-2.5 rounded-xl bg-white/20 border border-white/40 text-white text-xs font-bold hover:bg-white/30 transition-all"
            >
              View Financial Breakdown
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
