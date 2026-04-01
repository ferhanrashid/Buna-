import React from 'react';
import { Search, Menu, Wallet, Plus, Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  onMenuClick?: () => void;
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
  onDepositClick?: () => void;
  isLoggedIn?: boolean;
  isAdmin?: boolean;
  user?: any;
}

export default function Header({ 
  onMenuClick, onLoginClick, onRegisterClick, onDepositClick, isLoggedIn, isAdmin, user 
}: HeaderProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-panel px-4 py-3 flex items-center justify-between sticky top-0 z-[50] border-b border-border shadow-lg transition-colors duration-300">
      <div className="flex items-center gap-2">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-1">
            <span className="text-[#fcd116] font-black italic text-xl leading-none tracking-tighter drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">BUNA</span>
            <span className="text-text-primary font-black italic text-xl leading-none tracking-tighter drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">GAMES</span>
          </div>
          <span className="text-emerald-main text-[7px] font-black uppercase tracking-[0.2em] mt-0.5 leading-none">The Buna Way To Play</span>
        </div>
        {isAdmin && (
          <div className="bg-amber-500 text-black text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">
            ADMIN
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-white/10 transition-colors text-emerald-main"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {isLoggedIn ? (
          <div className="flex items-center gap-2">
            <div className="bg-black/40 px-3 py-1.5 rounded-full border border-emerald-main/30 flex items-center gap-2">
              <Wallet className="w-3.5 h-3.5 text-emerald-main" />
              <span className="text-text-primary font-black text-xs tracking-tighter">{(user?.balance || 0).toFixed(2)}</span>
            </div>
            <button 
              onClick={onDepositClick}
              className="bg-emerald-main text-black p-1.5 rounded-full shadow-[0_0_10px_rgba(0,255,94,0.4)] active:scale-90 transition-transform"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <button 
              onClick={onLoginClick}
              className="bg-emerald-main text-black px-4 py-1.5 rounded-md font-black text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(0,255,94,0.4)] active:scale-95 transition-transform"
            >
              LOGIN
            </button>
            <button 
              onClick={onRegisterClick}
              className="text-emerald-main font-black text-xs uppercase tracking-widest hover:text-text-primary transition-colors"
            >
              REGISTER
            </button>
          </>
        )}
        <div className="flex items-center gap-3 ml-1">
          <Menu 
            onClick={onMenuClick}
            className="w-6 h-6 text-emerald-main cursor-pointer hover:scale-110 transition-transform" 
          />
        </div>
      </div>
    </header>
  );
}
