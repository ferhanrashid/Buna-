"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X, Gift, Star, Trophy } from "lucide-react";

export default function WheelButton({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setResult(null);
    
    // Simulate spin
    setTimeout(() => {
      setIsSpinning(false);
      const prizes = ["10 Free Spins", "50 ETB Bonus", "2x Multiplier", "Try Again"];
      setResult(prizes[Math.floor(Math.random() * prizes.length)]);
    }, 3000);
  };

  return (
    <>
      <motion.button
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed right-0 top-[65%] -translate-y-1/2 z-[60] group"
      >
        <div className="relative flex items-center justify-center">
          {/* Background glow */}
          <div className="absolute inset-0 bg-[#00ff5e]/20 blur-xl rounded-full" />
          
          {/* The Wheel Container */}
          <div className="bg-[#00ff5e] border-2 border-black/20 rounded-l-full pl-2 pr-1 py-1 flex items-center gap-2 shadow-[-4px_0_15px_rgba(0,0,0,0.5)]">
            <div className="relative w-14 h-14">
              {/* Spinning Wheel Image/Icon */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="w-full h-full rounded-full border-2 border-black/40 bg-gradient-to-tr from-red-500 via-yellow-500 to-blue-500 flex items-center justify-center overflow-hidden shadow-inner"
              >
                <div className="w-full h-full bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)]" />
              </motion.div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <span className="text-[9px] font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] uppercase tracking-tighter">Wheel</span>
              </div>
            </div>
          </div>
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
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0, rotate: 10 }}
              className="relative bg-[#001a14] w-full max-w-sm rounded-[40px] overflow-hidden border-4 border-[#00ff5e]/20 shadow-[0_0_100px_rgba(0,255,94,0.2)] p-8 flex flex-col items-center"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full text-white/40 hover:text-white"
              >
                <X size={24} />
              </button>

              <div className="text-center mb-8">
                <h2 className="text-3xl font-black italic text-[#00ff5e] uppercase tracking-tighter leading-none">WHEEL OF</h2>
                <h2 className="text-5xl font-black italic text-white uppercase tracking-tighter leading-none">FORTUNE</h2>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em] mt-2">Spin to win daily prizes</p>
              </div>

              {/* The Big Wheel */}
              <div className="relative w-64 h-64 mb-10">
                <motion.div 
                  animate={{ rotate: isSpinning ? 3600 : 0 }}
                  transition={{ duration: 3, ease: "circOut" }}
                  className="w-full h-full rounded-full border-8 border-black/40 bg-gradient-to-tr from-red-500 via-yellow-500 to-blue-500 flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] relative"
                >
                  <div className="w-full h-full bg-[conic-gradient(from_0deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white rounded-full border-4 border-black/20 shadow-lg" />
                  </div>
                </motion.div>
                {/* Pointer */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-10 bg-white shadow-lg z-10" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
              </div>

              {result ? (
                <motion.div 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center mb-8"
                >
                  <p className="text-[#00ff5e] font-black text-sm uppercase tracking-widest mb-1">CONGRATULATIONS!</p>
                  <h3 className="text-3xl font-black text-white italic uppercase">{result}</h3>
                </motion.div>
              ) : (
                <button
                  onClick={handleSpin}
                  disabled={isSpinning}
                  className={`w-full py-5 rounded-2xl font-black text-xl uppercase tracking-widest transition-all ${
                    isSpinning 
                      ? 'bg-white/10 text-white/20 cursor-not-allowed' 
                      : 'bg-[#00ff5e] text-black shadow-[0_0_30px_rgba(0,255,94,0.4)] active:scale-95'
                  }`}
                >
                  {isSpinning ? 'SPINNING...' : 'SPIN NOW'}
                </button>
              )}

              <div className="mt-8 flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-yellow-500">
                    <Trophy size={20} />
                  </div>
                  <span className="text-[8px] font-bold text-white/40 uppercase">Jackpots</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-blue-500">
                    <Star size={20} />
                  </div>
                  <span className="text-[8px] font-bold text-white/40 uppercase">Bonuses</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-purple-500">
                    <Gift size={20} />
                  </div>
                  <span className="text-[8px] font-bold text-white/40 uppercase">Free Spins</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
