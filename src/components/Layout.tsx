import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  LogOut, 
  Sparkles,
  ShoppingBag,
  Settings as SettingsIcon,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
  onLogout: () => void;
  username: string;
}

export default function Layout({ children, activeView, onViewChange, onLogout, username }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard' as View, icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'stock' as View, icon: Package, label: 'Stock' },
    { id: 'orders' as View, icon: ShoppingBag, label: 'Orders' },
    { id: 'financials' as View, icon: Sparkles, label: 'Financials' },
    { id: 'settings' as View, icon: SettingsIcon, label: 'Control Panel' },
  ];

  const handleNavClick = (view: View) => {
    onViewChange(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden relative">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/60 backdrop-blur-xl border-b border-white/50 px-4 py-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF9A9E] to-[#FBC2EB] flex items-center justify-center font-bold text-white shadow-sm text-sm">
            GW
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-brand-primary leading-tight">GIRLS WORLD</h1>
            <p className="text-[9px] uppercase tracking-widest text-brand-dark/60 font-semibold">CRM & Inventory</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleNavClick('orders')}
            className="p-2 rounded-xl bg-brand-primary text-white shadow-md text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform"
            title="New Sale"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Sale</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl bg-white/60 text-brand-dark hover:bg-white border border-white/60 transition-all active:scale-95"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 glass-nav flex-col p-8 z-50 fixed inset-y-0">
        <div className="mb-10 px-2">
          <h1 className="text-2xl font-black tracking-tighter text-brand-primary">GIRLS WORLD</h1>
          <p className="text-[10px] uppercase tracking-widest font-bold opacity-60">Accessories CRM</p>
        </div>

        <nav className="flex-1 space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 font-medium ${
                  isActive 
                  ? 'bg-white/50 border border-white/60 shadow-md text-brand-primary font-bold translate-x-1' 
                  : 'text-brand-dark/70 hover:bg-white/20 hover:text-brand-primary'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 bg-white/40 border border-white/60 rounded-3xl flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF9A9E] to-[#FBC2EB] border-2 border-white flex items-center justify-center font-bold text-white shrink-0">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-bold text-brand-dark truncate">{username}</span>
            <span className="text-[10px] opacity-70 text-brand-dark truncate">Store Manager</span>
          </div>
          <button
            onClick={onLogout}
            className="p-2 rounded-xl text-brand-primary/70 hover:bg-white/40 hover:text-brand-primary transition-all shrink-0"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-brand-dark/30 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-72 max-w-[80vw] glass-nav flex flex-col p-6 h-full z-10 shadow-2xl overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="text-xl font-black text-brand-primary">GIRLS WORLD</h1>
                  <p className="text-[9px] uppercase tracking-widest font-bold opacity-60">Accessories CRM</p>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-brand-dark/60 hover:bg-white/40"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 space-y-2.5">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl transition-all font-medium text-sm ${
                        isActive 
                        ? 'bg-white/60 border border-white/60 shadow-md text-brand-primary font-bold' 
                        : 'text-brand-dark/70 hover:bg-white/30 hover:text-brand-primary'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="mt-8 pt-4 border-t border-white/40 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF9A9E] to-[#FBC2EB] border-2 border-white flex items-center justify-center font-bold text-white shrink-0">
                  {username.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-bold text-brand-dark truncate">{username}</span>
                  <span className="text-[10px] opacity-70 text-brand-dark truncate">Store Manager</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-all shrink-0"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-72 min-h-screen p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10 flex flex-col gap-6 lg:gap-8 relative overflow-y-auto">
        <header className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white drop-shadow-sm capitalize">
              Welcome back, {username}! ✨
            </h2>
            <p className="text-white/80 text-xs sm:text-sm">Here is what's happening at Girls World today.</p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="bg-white/20 backdrop-blur-md px-4 py-2.5 sm:px-6 sm:py-3 rounded-2xl border border-white/30 text-white text-xs sm:text-sm font-medium">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
            <button 
              onClick={() => onViewChange('orders')}
              className="bg-brand-primary text-white px-4 py-2.5 sm:px-6 sm:py-3 rounded-2xl shadow-lg shadow-brand-primary/20 text-xs sm:text-sm font-bold transition-transform hover:scale-105 active:scale-95 flex items-center gap-1.5"
            >
              <Plus size={16} />
              <span>New Sale</span>
            </button>
          </div>
        </header>

        <div className="relative z-10 flex-1">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/80 backdrop-blur-xl border-t border-white/60 px-2 py-2 flex items-center justify-around shadow-2xl">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive 
                  ? 'text-brand-primary font-bold scale-105' 
                  : 'text-brand-dark/50 hover:text-brand-dark'
              }`}
            >
              <Icon size={20} className={isActive ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] mt-0.5 leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Decorative Background Elements */}
      <div className="fixed top-[-50px] right-[-50px] w-64 h-64 bg-white/10 blur-[80px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-100px] left-[200px] w-96 h-96 bg-pink-400/20 blur-[100px] rounded-full pointer-events-none" />
    </div>
  );
}

