import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, User, Gift, Smartphone, History, ArrowDownToLine, 
  ArrowUpFromLine, LogOut, ChevronRight, Star, Trophy, 
  Gamepad2, Rocket, Zap, Shield, Sun, Moon
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onLogout: () => void;
  onNavigate: (page: string) => void;
}

export default function Sidebar({ isOpen, onClose, user, onLogout, onNavigate }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const menuItems = [
    { id: 'account', name: 'Account', icon: User },
    { id: 'transactions', name: 'Transactions', icon: History },
    { id: 'deposit', name: 'Deposit Funds', icon: ArrowDownToLine },
    { id: 'withdraw', name: 'Withdraw Funds', icon: ArrowUpFromLine },
  ];

  const gameIcons = [
    { icon: Star, color: 'text-yellow-400' },
    { icon: Trophy, color: 'text-orange-400' },
    { icon: Gamepad2, color: 'text-blue-400' },
    { icon: Rocket, color: 'text-red-400' },
    { icon: Zap, color: 'text-purple-400' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
          />

          {/* Sidebar Content */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 bottom-0 w-[85%] max-w-[320px] bg-bg-app z-[110] flex flex-col shadow-2xl border-r border-border transition-colors duration-300"
          >
            {/* Header */}
            <div className="p-6 flex items-center justify-between border-b border-border">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border transition-colors duration-300"
                  style={{ 
                    backgroundColor: `${user?.avatarColor || '#7c3aed'}20`,
                    borderColor: `${user?.avatarColor || '#7c3aed'}4d`
                  }}
                >
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6" style={{ color: user?.avatarColor || '#7c3aed' }} />
                  )}
                </div>
                <div className="flex flex-col">
                  <span className="text-text-primary font-black text-sm uppercase tracking-widest">{user?.displayName || 'Guest'}</span>
                  <span className="font-bold text-[10px] uppercase" style={{ color: user?.avatarColor || '#7c3aed' }}>ID: {user?.uid?.slice(-6) || '000000'}</span>
                </div>
              </div>
              <button onClick={onClose} className="p-2 text-text-secondary hover:text-text-primary transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
              {/* Theme Toggle in Sidebar */}
              <button
                onClick={toggleTheme}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-panel border border-border hover:bg-white/5 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-white/5 group-hover:bg-emerald-main/20 transition-colors">
                    {theme === 'dark' ? <Sun className="w-5 h-5 text-emerald-main" /> : <Moon className="w-5 h-5 text-emerald-main" />}
                  </div>
                  <span className="text-text-primary font-bold text-sm uppercase tracking-widest">
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                  </span>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${theme === 'dark' ? 'bg-emerald-main' : 'bg-slate-300'}`}>
                  <motion.div 
                    animate={{ x: theme === 'dark' ? 20 : 2 }}
                    className="absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm"
                  />
                </div>
              </button>

              {/* Admin Panel Card (Only for Admins) */}
              {user?.role === 'admin' && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => { onNavigate('admin'); onClose(); }}
                  className="w-full bg-gradient-to-br from-amber-500 to-orange-600 p-4 rounded-xl relative overflow-hidden group shadow-[0_0_20px_rgba(245,158,11,0.3)] mb-4"
                >
                  <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform">
                    <Shield className="w-12 h-12 text-white" />
                  </div>
                  <div className="relative z-10 text-left">
                    <p className="text-white font-black text-lg italic leading-tight uppercase">Admin Panel</p>
                    <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">Manage Buna Games</p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/10 rounded-full -mr-8 -mb-8 blur-2xl" />
                </motion.button>
              )}

              {/* Promotions Card */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { onNavigate('promotions'); onClose(); }}
                className="w-full bg-gradient-to-br from-[#8000ff] to-[#4b0082] p-4 rounded-xl relative overflow-hidden group shadow-[0_0_20px_rgba(128,0,255,0.3)]"
              >
                <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform">
                  <Gift className="w-12 h-12 text-white" />
                </div>
                <div className="relative z-10 text-left">
                  <p className="text-white font-black text-lg italic leading-tight uppercase">Promotions</p>
                  <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">Check your bonuses</p>
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16 bg-white/10 rounded-full -mr-8 -mb-8 blur-2xl" />
              </motion.button>

              {/* Get App Card */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { onNavigate('app'); onClose(); }}
                className="w-full bg-gradient-to-br from-[#00ff5e] to-[#00a859] p-4 rounded-xl relative overflow-hidden group shadow-[0_0_20px_rgba(0,255,94,0.2)]"
              >
                <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform">
                  <Smartphone className="w-12 h-12 text-black" />
                </div>
                <div className="relative z-10 text-left">
                  <p className="text-black font-black text-lg italic leading-tight uppercase">Get Mobile App</p>
                  <p className="text-black/60 text-[10px] font-bold uppercase tracking-widest mt-1">Faster & Better</p>
                </div>
                <div className="absolute bottom-0 right-0 w-16 h-16 bg-black/10 rounded-full -mr-8 -mb-8 blur-2xl" />
              </motion.button>

              {/* Menu Items */}
              <div className="space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { onNavigate(item.id); onClose(); }}
                    className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-white/5 group-hover:bg-emerald-main/20 transition-colors">
                        <item.icon className="w-5 h-5 text-text-primary group-hover:text-emerald-main transition-colors" />
                      </div>
                      <span className="text-text-primary font-bold text-sm uppercase tracking-widest">{item.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-secondary group-hover:text-emerald-main transition-colors" />
                  </button>
                ))}
              </div>

              {/* Game Icons Row */}
              <div className="flex justify-between items-center px-2 py-4 border-t border-border">
                {gameIcons.map((game, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    className={`p-2 rounded-lg bg-white/5 cursor-pointer hover:bg-white/10 transition-colors ${game.color}`}
                  >
                    <game.icon className="w-5 h-5" />
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Footer / Logout */}
            <div className="p-4 border-t border-border">
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-3 p-4 rounded-xl bg-red-500/10 text-red-500 font-black uppercase tracking-widest text-sm hover:bg-red-500/20 transition-colors border border-red-500/20"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
              <div className="mt-4 text-center">
                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-[0.3em]">Buna Games v1.0.4</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
