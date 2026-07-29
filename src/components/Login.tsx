import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Lock, User as UserIcon } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Esraa' && password === 'esraa123') {
      onLogin(username);
    } else {
      setError('Invalid username or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background from theme */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#FF9A9E] via-[#FBC2EB] to-[#A18CD1] -z-20" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-10 rounded-[2.5rem] w-full max-w-md relative overflow-hidden shadow-2xl border-white/40"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-400/20 rounded-full blur-3xl" />

        <div className="text-center mb-10">
          <h1 className="text-3xl font-black tracking-tighter text-brand-primary mb-2 uppercase">GIRLS WORLD</h1>
          <p className="text-brand-dark/60 font-medium text-sm">Welcome back, Princess! ✨</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-brand-dark/70 uppercase tracking-widest ml-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/40 backdrop-blur-sm border border-white/50 text-brand-dark text-sm rounded-2xl focus:ring-2 focus:ring-brand-primary/50 focus:border-transparent block p-4 transition-all placeholder-brand-dark/30"
              placeholder="Esraa"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-brand-dark/70 uppercase tracking-widest ml-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/40 backdrop-blur-sm border border-white/50 text-brand-dark text-sm rounded-2xl focus:ring-2 focus:ring-brand-primary/50 focus:border-transparent block p-4 transition-all placeholder-brand-dark/30"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-600 text-xs font-bold text-center bg-red-100/50 py-2 rounded-xl border border-red-200"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            className="w-full bg-brand-primary hover:bg-brand-primary/90 text-white font-bold py-4 px-4 rounded-2xl shadow-xl shadow-brand-primary/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Sign In to World
          </button>
        </form>

        <div className="mt-8 text-center text-[10px] text-brand-dark/40 uppercase tracking-widest font-black">
          Girls World CRM &bull; Premium Quality
        </div>
      </motion.div>
    </div>
  );
}
