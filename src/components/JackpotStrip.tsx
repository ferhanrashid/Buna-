"use client";

import { Heart, Spade } from "lucide-react";
import { motion } from "framer-motion";

export default function JackpotStrip() {
  return (
    <div className="bg-brand-pink p-2 flex items-center justify-between gap-2 glossy-overlay pink-glow relative overflow-hidden rounded-xl h-[50px]">
      {/* Decorative Lights (Dotted Border) */}
      <div className="absolute inset-0 border-[4px] border-dotted border-white/20 pointer-events-none rounded-xl" />
      
      {/* Left Card */}
      <div className="flex-1 bg-black/40 rounded-lg p-1 border border-white/20 flex items-center gap-1.5 relative z-10 h-full">
        {/* Neon Dotted Border for the box */}
        <div className="absolute inset-0 border-[2px] border-dotted border-yellow-400/50 rounded-lg animate-pulse pointer-events-none" />
        <div className="bg-brand-pink p-1 rounded-sm flex items-center justify-center">
          <Spade size={10} fill="white" className="text-white" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-white text-[10px] font-black tracking-tight">1,316,037.56</span>
          <span className="text-white/70 text-[6px] font-bold">ETB</span>
        </div>
      </div>

      {/* Center Text */}
      <div className="flex flex-col items-center justify-center px-1 relative z-10">
        <div className="text-white font-black italic text-[12px] leading-none tracking-tighter drop-shadow-md">
          JACKPOT
        </div>
        <div className="text-white/80 text-[6px] font-bold flex items-center gap-0.5">
          <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
          @AMUSNET
        </div>
      </div>

      {/* Right Card */}
      <div className="flex-1 bg-black/40 rounded-lg p-1 border border-white/20 flex items-center gap-1.5 relative z-10 h-full">
        {/* Neon Dotted Border for the box */}
        <div className="absolute inset-0 border-[2px] border-dotted border-yellow-400/50 rounded-lg animate-pulse pointer-events-none" />
        <div className="bg-brand-pink p-1 rounded-sm flex items-center justify-center">
          <div className="w-2.5 h-2.5 bg-white rotate-45 flex items-center justify-center">
             <div className="w-1.5 h-1.5 bg-brand-pink rotate-45" />
          </div>
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-white text-[10px] font-black tracking-tight">46,215.67</span>
          <span className="text-white/70 text-[6px] font-bold">ETB</span>
        </div>
      </div>
    </div>
  );
}
