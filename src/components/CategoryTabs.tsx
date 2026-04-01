"use client";

import { categories } from "../data/mockData";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";

interface CategoryTabsProps {
  activeCategory: string;
  setActiveCategory: (id: string) => void;
}

const iconColors: Record<string, string> = {
  'games': 'text-yellow-400',
  'big-win': 'text-yellow-500',
  'providers': 'text-red-500',
  'top-ethiopia': 'text-emerald-500',
  'jumbo-win': 'text-orange-500',
  'crash-games': 'text-sky-400',
};

export default function CategoryTabs({ activeCategory, setActiveCategory }: CategoryTabsProps) {
  return (
    <div className="bg-[#001a14] border-b border-white/5 sticky top-[50px] z-30">
      <div className="flex overflow-x-auto no-scrollbar px-1 py-1 gap-1">
        {categories.map((cat) => {
          const IconComponent = (Icons as any)[cat.icon];
          const isActive = activeCategory === cat.id;
          const iconColor = iconColors[cat.id] || "text-white/60";

          return (
            <motion.button
              key={cat.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex flex-col items-center justify-center min-w-[72px] py-2 px-1 rounded-md transition-all relative border border-white/5 ${
                isActive ? "bg-[#002b22] border-brand-neon/30" : "bg-transparent"
              }`}
            >
              <div className="relative mb-1">
                {IconComponent && (
                  <IconComponent 
                    size={20} 
                    className={isActive ? "text-brand-neon" : iconColor} 
                    fill={isActive ? "currentColor" : "none"}
                  />
                )}
                {cat.badge && (
                  <span className="absolute -top-2 -right-4 bg-red-600 text-white text-[7px] px-1 rounded-sm font-black uppercase shadow-sm">
                    {cat.badge}
                  </span>
                )}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-tighter whitespace-nowrap ${
                isActive ? "text-brand-neon" : "text-white/70"
              }`}>
                {cat.name}
              </span>
              
              {isActive && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-neon rounded-t-full"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
