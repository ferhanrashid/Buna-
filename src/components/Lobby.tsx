import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Clock, ChevronRight, Search, Activity, Flame, ShieldCheck, User, 
  Wallet as WalletIcon, X, Download, Star, Menu as MenuIcon, Gamepad2, Zap, LayoutGrid,
  ChevronLeft, ChevronRight as ChevronRightIcon
} from 'lucide-react';
import { mockDb } from '../mockDb';
import Wallet from './Wallet';
import Menu from './Menu';

const PROMO_CARDS = [
  { id: 1, title: 'Fly Fast – Win Faster', image: 'https://picsum.photos/seed/jetx/400/300', color: 'from-yellow-500 to-orange-600' },
  { id: 2, title: 'Game of Champions', image: 'https://picsum.photos/seed/trophy/400/300', color: 'from-blue-500 to-purple-600' },
  { id: 3, title: 'Light up the Stripes', image: 'https://picsum.photos/seed/football/400/300', color: 'from-red-500 to-black' },
  { id: 4, title: 'ESL One Birmingham Boost', image: 'https://picsum.photos/seed/esports/400/300', color: 'from-green-500 to-blue-600' },
];

const GAME_CATEGORIES = [
  { id: 'fast', name: 'Fast Games', icon: 'https://picsum.photos/seed/games/100/100' },
  { id: 'crystal', name: 'Crystal', icon: 'https://picsum.photos/seed/crystal/100/100' },
  { id: 'crash', name: 'Crash', icon: 'https://picsum.photos/seed/crash/100/100' },
  { id: 'crashpoint', name: 'Crash Point', icon: 'https://picsum.photos/seed/point/100/100' },
  { id: 'scratch', name: 'Scratch Card', icon: 'https://picsum.photos/seed/scratch/100/100' },
  { id: 'apple', name: 'Apple Of Fortune', icon: 'https://picsum.photos/seed/apple/100/100' },
];

const POPULAR_CASINO_GAMES = [
  { id: 'slots', name: 'Avrika', image: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=400&q=80' },
  { id: 'slots', name: 'Fruit Mania', image: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400&q=80' },
  { id: 'slots', name: '4 Gems', image: 'https://images.unsplash.com/photo-1544648397-52e9ed9d8f30?w=400&q=80' },
  { id: 'slots', name: 'Simba Nyati', image: 'https://images.unsplash.com/photo-1614027126733-75768ca64ee7?w=400&q=80' },
  { id: 'slots', name: '27 Wins', image: 'https://images.unsplash.com/photo-1599508704512-2f19efd1e35f?w=400&q=80' },
];

export default function Lobby({ 
  user, role, onLogout, onNavigate, gameMode, setGameMode, onOpenAuth, initialView
}: { 
  user: any, 
  role: 'user' | 'admin', 
  onLogout: () => void, 
  onNavigate: (view: any) => void, 
  gameMode: 'demo' | 'real', 
  setGameMode: (mode: 'demo' | 'real') => void,
  onOpenAuth: (mode: 'login' | 'register') => void,
  initialView?: string
}) {
  const [balance, setBalance] = useState(0);
  const [showWallet, setShowWallet] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAppBanner, setShowAppBanner] = useState(true);
  const [showInstallPopup, setShowInstallPopup] = useState(true);
  const [liveMode, setLiveMode] = useState<'live' | 'sports'>(initialView === 'live' ? 'live' : 'sports');

  useEffect(() => {
    if (initialView === 'live') setLiveMode('live');
    if (initialView === 'sports') setLiveMode('sports');
  }, [initialView]);

  const updateBalance = () => {
    if (!user) return;
    const profile = mockDb.getUser(user.uid);
    if (profile) {
      setBalance(gameMode === 'real' ? profile.balance : profile.demoBalance);
    }
  };

  useEffect(() => {
    updateBalance();
  }, [user?.uid, gameMode]);

  return (
    <div className="min-h-screen bg-[#f4f4f4] text-black font-sans pb-24">
      {/* Top App Download Banner */}
      <AnimatePresence>
        {showAppBanner && (
          <motion.div 
            exit={{ height: 0, opacity: 0 }}
            className="bg-white px-4 py-2 flex items-center justify-between border-b border-gray-200 overflow-hidden"
          >
            <div className="flex items-center gap-3">
              <button onClick={() => setShowAppBanner(false)} className="p-1">
                <X className="w-5 h-5 text-gray-400" />
              </button>
              <div className="w-10 h-10 bg-[#111] rounded-lg flex items-center justify-center">
                <span className="text-[10px] font-black text-[#fcd116] leading-none text-center uppercase tracking-tighter">BUNA<br/>GAMES</span>
              </div>
              <div>
                <h4 className="text-sm font-bold leading-tight">Buna Games</h4>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4].map(i => <Star key={i} className="w-3 h-3 fill-yellow-500 text-yellow-500" />)}
                  <Star className="w-3 h-3 text-yellow-500" />
                </div>
              </div>
            </div>
            <button className="flex items-center gap-2 text-gray-600 font-bold text-sm uppercase tracking-tight">
              DOWNLOAD <Download className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <header className="bg-[#111] px-4 py-2 flex flex-col gap-2 sticky top-0 z-[60] shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button onClick={() => setShowMenu(true)} className="p-1">
              <MenuIcon className="w-6 h-6 text-white" />
            </button>
            <h1 className="text-xl font-black italic text-white tracking-tighter uppercase">
              BUNA<span className="text-[#fcd116]">GAMES</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {!user ? (
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => onOpenAuth('login')}
                  className="px-3 py-1.5 bg-[#2b2b2b] text-white text-[11px] font-black uppercase tracking-widest rounded transition-colors"
                >
                  Log in
                </button>
                <button 
                  onClick={() => onOpenAuth('register')}
                  className="px-3 py-1.5 bg-[#fcd116] text-black text-[11px] font-black uppercase tracking-widest rounded transition-colors"
                >
                  Registration
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex bg-black/50 p-0.5 rounded-full border border-white/10 shadow-2xl">
                  <button 
                    onClick={() => setGameMode('real')}
                    className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all ${gameMode === 'real' ? 'bg-accent text-white shadow-[0_0_10px_rgba(250,204,21,0.3)]' : 'text-white/40'}`}
                  >
                    Real
                  </button>
                  <button 
                    onClick={() => setGameMode('demo')}
                    className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all ${gameMode === 'demo' ? 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(5,150,105,0.3)]' : 'text-white/40'}`}
                  >
                    Demo
                  </button>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-[#fcd116] font-black text-sm leading-tight tracking-tighter">{balance.toFixed(2)} ETB</p>
                </div>
                <button 
                  onClick={() => setShowWallet(true)}
                  className="w-9 h-9 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
                >
                  <User className="w-5 h-5 text-white" />
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Search Bar for Admin Access */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input 
            type="text" 
            placeholder="Search..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#2b2b2b] border border-white/5 rounded-md py-1.5 pl-10 pr-16 text-xs text-white focus:outline-none focus:border-[#fcd116] transition-colors"
          />
          <button 
            onClick={() => onNavigate('admin')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#fcd116] uppercase tracking-widest"
          >
            Admin
          </button>
        </div>
      </header>

      {/* Promotional Carousel */}
      <div className="p-4 overflow-x-auto flex gap-3 scrollbar-hide">
        {PROMO_CARDS.map(card => (
          <div key={card.id} className="min-w-[160px] bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
            <div className={`h-24 bg-gradient-to-br ${card.color} relative`}>
              <img src={card.image} alt={card.title} className="w-full h-full object-cover opacity-80" referrerPolicy="no-referrer" />
            </div>
            <div className="p-3">
              <p className="text-[11px] font-bold text-center leading-tight h-8 flex items-center justify-center">
                {card.title}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Popular Casino Games */}
      <div className="px-4 py-2">
        <h2 className="text-sm font-black uppercase tracking-tighter mb-3">Popular Casino Games</h2>
        <div className="grid grid-cols-2 gap-3">
          {POPULAR_CASINO_GAMES.map(game => (
            <button 
              key={game.name}
              onClick={() => {
                if (!user) setGameMode('demo');
                onNavigate('casino');
              }}
              className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 active:scale-95 transition-transform"
            >
              <img src={game.image} alt={game.name} className="w-full h-24 object-cover" referrerPolicy="no-referrer" />
              <div className="p-2">
                <p className="text-[11px] font-bold text-center">{game.name}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Game Categories */}
      <div className="px-4 py-2 overflow-x-auto flex gap-4 scrollbar-hide bg-white border-y border-gray-100">
        {GAME_CATEGORIES.map(cat => (
          <button 
            key={cat.id} 
            onClick={() => {
              if (!user) setGameMode('demo');
              onNavigate('casino');
            }}
            className="flex flex-col items-center gap-1 min-w-[64px] active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-100 shadow-sm">
              <img src={cat.icon} alt={cat.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <span className="text-[10px] font-bold text-gray-600 text-center leading-tight">{cat.name}</span>
          </button>
        ))}
      </div>

      {/* WCQ 2026 Banner */}
      <div className="px-4 py-4">
        <div className="bg-[#222] rounded-xl p-4 flex items-center justify-between relative overflow-hidden h-20 shadow-lg">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-black/40 to-transparent z-0"></div>
          <div className="flex items-center gap-4 relative z-10">
            <ChevronLeft className="w-6 h-6 text-white" />
            <span className="text-white font-black text-lg italic tracking-tight uppercase">WCQ 2026</span>
          </div>
          <div className="relative z-10 flex items-center gap-2">
             <img src="https://picsum.photos/seed/ball/100/100" className="w-12 h-12 object-contain" alt="ball" referrerPolicy="no-referrer" />
             <ChevronRightIcon className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      {/* Main Navigation Toggles */}
      <div className="px-4 flex gap-2 mb-4">
        <div className="flex-1 bg-white border border-gray-200 rounded-lg p-1 flex shadow-sm">
          <button 
            onClick={() => setLiveMode('live')}
            className={`flex-1 rounded-md py-2 flex items-center justify-center gap-2 transition-colors ${liveMode === 'live' ? 'bg-[#2b2b2b] text-[#fcd116]' : 'text-gray-400'}`}
          >
            <div className={`w-1.5 h-1.5 rounded-full bg-green-500 ${liveMode === 'live' ? 'animate-pulse' : 'opacity-40'}`}></div>
            <span className="text-[10px] font-black uppercase tracking-tight">LIVE</span>
          </button>
          <button 
            onClick={() => setLiveMode('sports')}
            className={`flex-1 rounded-md py-2 flex items-center justify-center transition-colors ${liveMode === 'sports' ? 'bg-[#2b2b2b] text-[#fcd116]' : 'text-gray-400'}`}
          >
            <span className="text-[10px] font-black uppercase tracking-tight">SPORTS</span>
          </button>
        </div>
        <button className="w-12 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm">
          <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
        </button>
        <button className="w-12 bg-white border border-gray-200 rounded-lg flex items-center justify-center shadow-sm">
          <Search className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Live Section Header */}
      <div className="px-4 flex justify-between items-center mb-2">
        <div className="flex items-center gap-1">
          <span className="text-sm font-black uppercase tracking-tighter">LIVE</span>
          <span className="text-xs text-gray-400 font-bold">(820)</span>
        </div>
        <button className="text-[10px] font-black text-gray-500 flex items-center gap-0.5 uppercase tracking-tight">
          MORE LIVE <ChevronRightIcon className="w-3 h-3" />
        </button>
      </div>

      {/* Live Events List */}
      <div className="px-4 space-y-2">
        {[
          { league: 'Premier League', teams: ['Arsenal', 'Man City'], score: '2 - 1', time: '64\'', odds: ['1.85', '3.40', '4.20'] },
          { league: 'La Liga', teams: ['Real Madrid', 'Barcelona'], score: '0 - 0', time: '12\'', odds: ['2.10', '3.25', '3.10'] },
          { league: 'Serie A', teams: ['Juventus', 'Inter'], score: '1 - 1', time: 'HT', odds: ['2.80', '3.00', '2.60'] },
          { league: 'Bundesliga', teams: ['Bayern', 'Dortmund'], score: '3 - 0', time: '88\'', odds: ['1.05', '8.50', '25.0'] }
        ].map((event, idx) => (
          <div key={idx} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-gray-400" />
                <span className="text-[11px] font-bold text-gray-600 uppercase tracking-tight">{event.league}</span>
              </div>
              <span className="text-[10px] font-bold text-green-500">{event.time}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{event.teams[0]}</span>
                  <span className="text-xs font-black text-gray-900">{event.score.split(' - ')[0]}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{event.teams[1]}</span>
                  <span className="text-xs font-black text-gray-900">{event.score.split(' - ')[1]}</span>
                </div>
              </div>
              <div className="flex gap-1">
                {event.odds.map((odd, i) => (
                  <button key={i} className="w-10 h-10 bg-gray-50 border border-gray-100 rounded flex flex-col items-center justify-center active:bg-yellow-100 transition-colors">
                    <span className="text-[8px] text-gray-400 font-bold uppercase">{i === 0 ? '1' : i === 1 ? 'X' : '2'}</span>
                    <span className="text-[10px] font-black text-gray-900">{odd}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Install Now Popup */}
      <AnimatePresence>
        {showInstallPopup && (
          <div className="px-4 mb-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 shadow-xl border border-gray-100 relative"
            >
              <button 
                onClick={() => setShowInstallPopup(false)}
                className="absolute top-4 right-4 p-1"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
              <div className="flex gap-4 mb-4">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-yellow-100 flex-shrink-0">
                  <img src="https://picsum.photos/seed/promo/200/200" alt="promo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase leading-tight mb-1">
                    EVERY WEEK, GET 10% FROM BUNA GAMES IN THE APP!
                  </h3>
                  <p className="text-xs text-gray-500">
                    Download the Buna Games mobile app and get a bonus every week
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  alert("Buna Games App is downloading... (Demo)");
                  setShowInstallPopup(false);
                }}
                className="w-full bg-[#fcd116] text-black font-black py-3 rounded-xl uppercase tracking-widest text-sm shadow-md active:scale-[0.98] transition-transform"
              >
                Install now
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bet Slip Bar */}
      <div className="fixed bottom-16 left-0 w-full px-4 z-40">
        <div className="bg-white border border-gray-200 rounded-t-xl shadow-lg flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-[#fcd116] rounded-sm flex items-center justify-center">
              <Zap className="w-3 h-3 text-black fill-current" />
            </div>
            <span className="text-sm font-bold">Bet slip</span>
            <ChevronRight className="w-4 h-4 text-gray-400 -rotate-90" />
          </div>
          <div className="bg-yellow-100 px-6 py-1 rounded-md">
            <span className="text-gray-400 font-bold">-</span>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 flex justify-around items-center h-16 z-50">
        <button 
          onClick={() => {
            if (!user) setGameMode('demo');
            onNavigate('casino');
          }}
          className="flex flex-col items-center gap-0.5 flex-1 h-full justify-center text-gray-400"
        >
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100">
             <LayoutGrid className="w-6 h-6 text-gray-400" />
          </div>
          <span className="text-[10px] font-bold">Casino</span>
        </button>
        <button 
          onClick={() => onNavigate('live')}
          className={`flex flex-col items-center gap-0.5 flex-1 h-full justify-center transition-colors ${initialView === 'live' ? 'text-[#fcd116]' : 'text-gray-400'}`}
        >
          <Activity className="w-6 h-6" />
          <span className="text-[10px] font-bold">Live</span>
        </button>
        <button 
          onClick={() => onNavigate('sports')}
          className={`flex flex-col items-center gap-0.5 flex-1 h-full justify-center transition-colors ${initialView === 'sports' ? 'text-[#fcd116]' : 'text-gray-400'}`}
        >
          <Trophy className="w-6 h-6" />
          <span className="text-[10px] font-bold">Sports</span>
        </button>
        <button 
          onClick={() => onNavigate('esports')}
          className="flex flex-col items-center gap-0.5 flex-1 h-full justify-center text-gray-400"
        >
          <Gamepad2 className="w-6 h-6" />
          <span className="text-[10px] font-bold">Esports</span>
        </button>
        <button 
          onClick={() => user ? onLogout() : onOpenAuth('login')}
          className="flex flex-col items-center gap-0.5 flex-1 h-full justify-center text-gray-400"
        >
          <User className="w-6 h-6" />
          <span className="text-[10px] font-bold">{user ? 'Logout' : 'Log in'}</span>
        </button>
        <button 
          onClick={() => setShowMenu(true)}
          className="flex flex-col items-center gap-0.5 flex-1 h-full justify-center text-gray-400"
        >
          <MenuIcon className="w-6 h-6" />
          <span className="text-[10px] font-bold">Menu</span>
        </button>
      </div>

      {/* Wallet Modal */}
      {showWallet && (
        <Wallet 
          user={user} 
          onClose={() => setShowWallet(false)} 
          onUpdateBalance={updateBalance} 
        />
      )}
      {showMenu && (
        <Menu 
          onClose={() => setShowMenu(false)} 
          onNavigate={(view) => {
            onNavigate(view);
            setShowMenu(false);
          }}
        />
      )}
    </div>
  );
}
