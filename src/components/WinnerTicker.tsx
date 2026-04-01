"use client";

import { winners } from "../data/mockData";

export default function WinnerTicker() {
  return (
    <div className="bg-[#001a14] py-2 overflow-hidden border-b border-white/5 flex items-center justify-center">
      <div className="flex whitespace-nowrap animate-marquee">
        {winners.map((winner, idx) => {
          const [user, won, amount, currency, game] = winner.split(" ");
          return (
            <div key={idx} className="flex items-center gap-1 mx-12">
              <span className="text-brand-neon text-[11px] font-black">{user}</span>
              <span className="text-white text-[11px] font-bold uppercase tracking-tighter">WON</span>
              <span className="text-brand-neon text-[11px] font-black">{amount} {currency}</span>
              <span className="text-brand-neon text-[11px] font-black underline decoration-brand-neon/30">{game}</span>
            </div>
          );
        })}
        {/* Duplicate for seamless loop */}
        {winners.map((winner, idx) => {
          const [user, won, amount, currency, game] = winner.split(" ");
          return (
            <div key={`dup-${idx}`} className="flex items-center gap-1 mx-12">
              <span className="text-brand-neon text-[11px] font-black">{user}</span>
              <span className="text-white text-[11px] font-bold uppercase tracking-tighter">WON</span>
              <span className="text-brand-neon text-[11px] font-black">{amount} {currency}</span>
              <span className="text-brand-neon text-[11px] font-black underline decoration-brand-neon/30">{game}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
