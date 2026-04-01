"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Play, FlaskConical } from "lucide-react";
import { useState, useEffect } from "react";

interface GameModalProps {
  game: any;
  isOpen: boolean;
  onClose: () => void;
  onPlay: (game: any) => void;
  onDemo: (game: any) => void;
  user?: any;
}

export default function GameModal({ game, isOpen, onClose, onPlay, onDemo, user }: GameModalProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (game) {
      const storedFavs = localStorage.getItem('fav_games');
      let favs = [];
      if (storedFavs && storedFavs !== 'undefined') {
        try {
          favs = JSON.parse(storedFavs);
        } catch (e) {
          console.error("Failed to parse fav_games:", storedFavs, e);
        }
      }
      setIsFavorite(favs.includes(game.id));
    }
  }, [game]);

  const toggleFavorite = () => {
    const storedFavs = localStorage.getItem('fav_games');
    let favs = [];
    if (storedFavs && storedFavs !== 'undefined') {
      try {
        favs = JSON.parse(storedFavs);
      } catch (e) {
        console.error("Failed to parse fav_games:", storedFavs, e);
      }
    }
    let newFavs;
    if (isFavorite) {
      newFavs = favs.filter((id: number) => id !== game.id);
    } else {
      newFavs = [...favs, game.id];
    }
    localStorage.setItem('fav_games', JSON.stringify(newFavs));
    setIsFavorite(!isFavorite);
  };

  if (!game) return null;

  const hasDeposited = user?.hasDeposited === true;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-gradient-to-b from-gray-900 to-black w-full max-w-sm rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-10 bg-black/50 p-2 rounded-full text-white hover:bg-black transition-colors"
            >
              <X size={20} />
            </button>

            <div className="relative h-48 overflow-hidden">
              <img src={game.image} alt={game.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent" />
            </div>
            
            <div className="p-6 -mt-12 relative z-10">
              <h3 className="text-2xl font-black text-white mb-6">{game.title}</h3>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => onPlay(game)}
                  className="w-full bg-gradient-to-r from-emerald-400 to-emerald-600 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform active:scale-95"
                >
                  <Play size={20} fill="white" />
                  PLAY NOW
                </button>
                
                <div className="flex gap-3">
                  <button 
                    onClick={toggleFavorite}
                    className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                      isFavorite ? 'bg-red-600/20 border-red-600 text-red-600' : 'bg-white/5 border-white/10 text-white'
                    }`}
                  >
                    <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
                    {isFavorite ? 'FAVORITE' : 'ADD FAVORITE'}
                  </button>
                  
                  <button 
                    onClick={() => onDemo(game)}
                    className="flex-1 bg-white/5 border border-white/10 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-bold hover:bg-white/10"
                  >
                    <FlaskConical size={18} />
                    DEMO
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
