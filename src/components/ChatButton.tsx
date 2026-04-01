"use client";

import { MessageSquare, X, Send, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function ChatButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed left-0 top-[45%] -translate-y-1/2 z-[60] bg-[#00ff5e] text-black font-black py-6 px-1.5 rounded-r-xl flex flex-col items-center gap-2 shadow-[4px_0_15px_rgba(0,0,0,0.4)] border-y border-r border-black/10"
      >
        <div className="[writing-mode:vertical-lr] rotate-180 text-[10px] font-black tracking-[0.3em] uppercase">
          CHAT
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-[#001a14] w-full max-w-xs rounded-2xl overflow-hidden border border-[#00ff5e]/20 shadow-[0_0_50px_rgba(0,255,94,0.1)]"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-[#00ff5e] italic uppercase tracking-tighter">Support Chat</h3>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 bg-white/5 rounded-full text-white/60 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                <p className="text-white/60 text-sm mb-6 leading-relaxed">
                  Join our official Telegram communities for support, updates, and exclusive bonuses!
                </p>

                <div className="space-y-3">
                  <a 
                    href="https://t.me/royalbettingss" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full bg-[#229ED9] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-transform"
                  >
                    <Users size={20} />
                    TELEGRAM GROUP
                  </a>
                  
                  <a 
                    href="https://t.me/royallgamesbet" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full bg-[#229ED9]/80 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-transform"
                  >
                    <Send size={20} />
                    TELEGRAM CHANNEL
                  </a>
                </div>

                <div className="mt-6 pt-6 border-t border-white/5 text-center">
                  <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Buna Games Support 24/7</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
