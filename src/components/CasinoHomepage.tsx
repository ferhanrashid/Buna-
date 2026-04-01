import React, { useState, useEffect } from 'react';
import Header from "./Header";
import HeroBanner from "./HeroBanner";
import CategoryTabs from "./CategoryTabs";
import WinnerTicker from "./WinnerTicker";
import JackpotStrip from "./JackpotStrip";
import GameCard from "./GameCard";
import GameModal from "./GameModal";
import BottomNav from "./BottomNav";
import ChatButton from "./ChatButton";
import WheelButton from "./WheelButton";
import { games } from "../data/mockData";
import { Search, SlidersHorizontal } from "lucide-react";
import { useTheme } from '../contexts/ThemeContext';

export default function CasinoHomepage({ 
  onNavigate, onSelectGame, onMenuClick, isLoggedIn, user 
}: { 
  onNavigate: (view: any) => void,
  onSelectGame: (gameId: string, mode: 'demo' | 'real') => void,
  onMenuClick?: () => void,
  isLoggedIn?: boolean,
  user?: any
}) {
  const [activeCategory, setActiveCategory] = useState("games");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGame, setSelectedGame] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const filteredGames = games.filter((game) => {
    const matchesCategory = activeCategory === "games" || game.category === activeCategory;
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handlePlayGame = (game: any, mode: 'demo' | 'real') => {
    onSelectGame(game.id.toString(), mode);
    setSelectedGame(null);
  };

  return (
    <div className="min-h-screen bg-bg-app text-text-primary font-sans pb-[80px] max-w-[430px] mx-auto relative shadow-2xl overflow-x-hidden transition-colors duration-300">
      {/* Vivid Emerald Lighting Glows */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-emerald-main/15 blur-[140px] pointer-events-none z-0" />
      <div className="absolute top-[15%] right-[-80px] w-[300px] h-[300px] bg-emerald-main/10 blur-[100px] rounded-full pointer-events-none z-0 animate-pulse" />
      <div className="absolute top-[40%] left-[-100px] w-[350px] h-[350px] bg-emerald-main/10 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[10%] right-[-60px] w-[250px] h-[250px] bg-emerald-main/10 blur-[100px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-full h-[400px] bg-emerald-dark/20 blur-[120px] pointer-events-none z-0" />
      
      {/* Texture Overlay */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.05] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none z-0" />

      <Header 
        onMenuClick={onMenuClick} 
        isLoggedIn={isLoggedIn} 
        user={user}
        onLoginClick={() => onNavigate('login')}
        onRegisterClick={() => onNavigate('register')}
        onDepositClick={() => onNavigate('deposit')}
      />
      
      <div className="relative z-10">
        <HeroBanner onNavigate={onNavigate} />
        <CategoryTabs activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
        <WinnerTicker />
        
        <div className="px-1 mt-1">
          <JackpotStrip />
        </div>

        {/* Game Grid - Exact 3 Column Mobile Layout */}
        <div className="grid grid-cols-3 gap-1 px-1 mt-2">
          {isLoading ? (
            Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-emerald-900/20 animate-pulse rounded-xl" />
            ))
          ) : filteredGames.length > 0 ? (
            filteredGames.map((game) => (
              <GameCard 
                key={game.id}
                game={game} 
                onClick={() => setSelectedGame(game)} 
              />
            ))
          ) : (
            <div className="col-span-3 py-10 text-center text-white/20 italic">
              No games found...
            </div>
          )}
        </div>
      </div>

      <ChatButton />
      <WheelButton onNavigate={onNavigate} />
      <BottomNav onNavigate={(tab) => {
        if (tab === 'home') onNavigate('home');
        else if (tab === 'winners') onNavigate('winners');
        else if (tab === 'app') onNavigate('app');
        else if (tab === 'promotions') onNavigate('promotions');
      }} />
      
      <GameModal 
        game={selectedGame} 
        isOpen={!!selectedGame} 
        onClose={() => setSelectedGame(null)} 
        onPlay={(g) => handlePlayGame(g, 'real')}
        onDemo={(g) => handlePlayGame(g, 'demo')}
        user={user}
      />
    </div>
  );
}
