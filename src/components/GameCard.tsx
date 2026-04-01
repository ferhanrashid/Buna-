"use client";

import { motion } from "framer-motion";
import { MessageSquare } from "lucide-react";

interface GameCardProps {
  game: {
    id: number;
    title: string;
    image: string;
    badge?: string;
    badgeColor?: string;
    hasChat?: boolean;
  };
  onClick: () => void;
}

export default function GameCard({ game, onClick }: GameCardProps) {
  // Animation variants for specific games
  const getGameSpecificAnimation = () => {
    switch (game.title) {
      case 'Aviamasters':
        return {
          animate: { x: [-5, 5, -5] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const }
        };
      case 'AviatriX':
        return {
          animate: { y: [-3, 3, -3], x: [-1, 1, -1] },
          transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const }
        };
      case 'Winning Clover 5':
        return {
          animate: { rotate: [0, 3, -3, 0] },
          transition: { duration: 3, repeat: Infinity, ease: "easeInOut" as const }
        };
      case 'Laughing Buddha':
      case 'Gold Gold Gold 5000':
        return {
          animate: { filter: ['brightness(1)', 'brightness(1.2)', 'brightness(1)'] },
          transition: { duration: 2, repeat: Infinity, ease: "easeInOut" as const }
        };
      default:
        return {};
    }
  };

  const specificAnim = getGameSpecificAnimation();

  return (
    <motion.div
      whileHover={{ 
        scale: 1.08,
        boxShadow: "0 0 25px rgba(52, 211, 153, 0.6)",
        zIndex: 50
      }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        boxShadow: ["0 0 0px rgba(34,197,94,0)", "0 0 10px rgba(34,197,94,0.2)", "0 0 0px rgba(34,197,94,0)"]
      }}
      transition={{ 
        boxShadow: { duration: 3, repeat: Infinity },
        duration: 0.4 
      }}
      className="relative flex flex-col cursor-pointer group rounded-xl overflow-hidden border-2 border-border bg-panel shadow-2xl aspect-[4/3] transition-all duration-300"
    >
      {/* Glossy Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10 pointer-events-none z-10" />
      
      {/* Shimmer Effect */}
      <motion.div
        animate={{ x: ['-100%', '200%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear", repeatDelay: 3 }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none z-20"
      />

      {/* Neon Green Outline on Hover */}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-emerald-400/50 transition-colors duration-300 z-40 rounded-xl" />

      {/* Thumbnail */}
      <motion.img 
        src={game.image} 
        alt={game.title}
        {...specificAnim}
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />

      {/* Specific Game Particles/Effects */}
      {game.title === 'AviatriX' && (
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: '100%', y: Math.random() * 100 + '%' }}
              animate={{ x: '-100%' }}
              transition={{ 
                duration: Math.random() * 2 + 1, 
                repeat: Infinity, 
                ease: "linear",
                delay: Math.random() * 2
              }}
              className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_5px_white]"
            />
          ))}
        </div>
      )}

      {/* Badges */}
      <div className="absolute top-0 left-0 right-0 p-1 flex justify-between items-start z-30">
        {game.badge && (
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className={`${game.badgeColor || 'bg-blue-600'} text-[7px] font-black px-1.5 py-0.5 rounded-sm text-white shadow-lg uppercase tracking-tighter`}
          >
            {game.badge}
          </motion.div>
        )}
        {game.hasChat && (
          <div className="bg-emerald-500 text-black p-1 rounded-sm flex flex-col items-center gap-0.5 shadow-lg">
            <MessageSquare size={8} fill="currentColor" />
            <span className="text-[6px] font-black uppercase leading-none">Chat</span>
          </div>
        )}
      </div>

      {/* Title Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-sm py-1 px-2 z-30 border-t border-white/5">
        <p className="text-white text-[9px] font-bold truncate tracking-tight uppercase group-hover:text-emerald-400 transition-colors duration-300">
          {game.title}
        </p>
      </div>

      {/* Vivid Lighting Effect */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent z-40" />
      <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-emerald-400/30 to-transparent z-40" />
    </motion.div>
  );
}
