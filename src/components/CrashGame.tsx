"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Wallet, Users, History, Play, X, TrendingUp, Plane } from 'lucide-react';
import { mockDb } from '../mockDb';

export default function CrashGame({ user, onBack, mode = 'demo' }: { user: any, onBack: () => void, mode?: 'demo' | 'real' }) {
  const [gameMode, setGameMode] = useState<'demo' | 'real'>(mode);
  const [multiplier, setMultiplier] = useState(1.00);
  const [isCrashed, setIsCrashed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [hasBet, setHasBet] = useState(false);
  const [cashoutAmount, setCashoutAmount] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([1.24, 5.67, 1.02, 2.45, 12.30, 1.15]);
  const [balance, setBalance] = useState(() => {
    if (user.uid === 'guest') return 10000;
    return 0;
  });
  const [gameStatus, setGameStatus] = useState<'waiting' | 'running' | 'crashed'>('waiting');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    setGameMode(mode);
  }, [mode]);

  useEffect(() => {
    const updateBalance = () => {
      if (user.uid === 'guest') return;
      const profile = mockDb.getUser(user.uid);
      if (profile) {
        setBalance(gameMode === 'real' ? (profile.balance || 0) : (profile.demoBalance || 0));
      }
    };
    
    updateBalance();
    const unsubscribe = mockDb.subscribe(updateBalance);
    return () => { unsubscribe(); };
  }, [user.uid, gameMode]);

  const multiplierRef = useRef(1.00);
  const gameLoopRef = useRef<number | null>(null);

  const startNewRound = () => {
    setGameStatus('waiting');
    setCountdown(5);
    setMultiplier(1.00);
    multiplierRef.current = 1.00;
    setIsCrashed(false);
    setHasBet(false);
    setCashoutAmount(null);
  };

  useEffect(() => {
    let timer: any;
    if (gameStatus === 'waiting' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (gameStatus === 'waiting' && countdown === 0) {
      setGameStatus('running');
      startGameLoop();
    }
    return () => clearInterval(timer);
  }, [gameStatus, countdown]);

  const startGameLoop = () => {
    const crashPoint = generateCrashPoint();
    const startTime = Date.now();

    const loop = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      // Exponential growth: 1.00 * e^(0.06 * t)
      const currentMultiplier = Math.pow(Math.E, 0.06 * elapsed);
      
      if (currentMultiplier >= crashPoint) {
        setGameStatus('crashed');
        setIsCrashed(true);
        setHistory(prev => [parseFloat(crashPoint.toFixed(2)), ...prev].slice(0, 10));
        if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
        setTimeout(startNewRound, 3000);
      } else {
        setMultiplier(currentMultiplier);
        multiplierRef.current = currentMultiplier;
        gameLoopRef.current = requestAnimationFrame(loop);
      }
    };

    gameLoopRef.current = requestAnimationFrame(loop);
  };

  const generateCrashPoint = () => {
    const r = Math.random();
    // 99% RTP logic: 0.99 / (1 - r)
    // But let's make it more "exciting"
    if (r < 0.05) return 1.00; // Instant crash 5% of the time
    return 0.99 / (1 - Math.random());
  };

  const handlePlaceBet = async () => {
    if (hasBet || gameStatus !== 'waiting') return;
    
    const profile = mockDb.getUser(user.uid);
    if (gameMode === 'real') {
      if (!profile || !profile.hasDeposited) {
        alert("You must make a deposit to play in Real Mode.");
        onBack();
        return;
      }
      if (profile.status !== 'approved') {
        alert("Your account is pending admin approval.");
        onBack();
        return;
      }
    }

    if (balance < betAmount) {
      if (gameMode === 'demo') {
        const newBalance = balance + 1000;
        setBalance(newBalance);
        if (user.uid !== 'guest') {
          await mockDb.updateBalance(user.uid, 1000, 'demo');
        }
      } else {
        alert("Insufficient balance!");
        return;
      }
    }

    const newBalance = balance - betAmount;
    setBalance(newBalance);
    setHasBet(true);
    
    if (user.uid !== 'guest') {
      await mockDb.updateBalance(user.uid, -betAmount, gameMode);
    }
  };

  const handleCashout = async () => {
    if (hasBet && gameStatus === 'running' && !cashoutAmount) {
      const win = betAmount * multiplierRef.current;
      const newBalance = balance + win;
      setCashoutAmount(win);
      setBalance(newBalance);
      setHasBet(false);

      // Persist to backend
      if (user.uid !== 'guest') {
        await mockDb.updateBalance(user.uid, win, gameMode);
        if (gameMode === 'real') {
          await mockDb.addAuditLog('Crash Game Win', `Won ${win.toFixed(2)} ETB`, user.uid);
        }
      }
    }
  };

  const generateChartPoints = () => {
    const points = [];
    for (let i = 0; i <= 20; i++) {
      const x = i * 5;
      const y = Math.pow(Math.E, 0.06 * (i / 4));
      points.push(`${x},${100 - (y * 10)}`);
    }
    return points.join(' ');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between bg-[#111] border-b border-white/5">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-black italic text-xl tracking-tighter">AVIATOR</h1>
          </div>
        </div>
        <div className="bg-black/50 px-4 py-1.5 rounded-full border border-emerald-500/30 flex items-center gap-2">
          <Wallet className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-emerald-500">{balance.toFixed(2)} ETB</span>
        </div>
      </div>

      {/* History Strip */}
      <div className="bg-[#111] px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar border-b border-white/5">
        {history.map((val, i) => (
          <div 
            key={i} 
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              val >= 2 ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30' : 
              val >= 1.5 ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30' : 
              'bg-pink-600/20 text-pink-400 border border-pink-600/30'
            }`}
          >
            {val.toFixed(2)}x
          </div>
        ))}
      </div>

      {/* Main Game Area */}
      <div className="flex-1 relative flex flex-col p-4">
        <div className="flex-1 bg-[#151515] rounded-3xl border border-white/5 relative overflow-hidden flex flex-col items-center justify-center">
          {/* Grid Lines */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="h-full w-full" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
          </div>

          {/* Multiplier Display */}
          <div className="relative z-10 text-center">
            {gameStatus === 'waiting' ? (
              <div className="flex flex-col items-center">
                <p className="text-white/40 uppercase font-black tracking-widest text-sm mb-2">Next Round In</p>
                <p className="text-6xl font-black text-white italic">{countdown}s</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <motion.p 
                  key={isCrashed ? 'crashed' : 'running'}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`text-7xl font-black italic ${isCrashed ? 'text-red-600' : 'text-white'}`}
                >
                  {multiplier.toFixed(2)}x
                </motion.p>
                {isCrashed && (
                  <motion.p 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-red-600 font-black uppercase tracking-tighter text-xl mt-2"
                  >
                    FLEW AWAY!
                  </motion.p>
                )}
              </div>
            )}
          </div>

          {/* Plane Animation */}
          {gameStatus === 'running' && (
            <motion.div 
              className="absolute bottom-10 left-10 text-red-600 z-20"
              animate={{ 
                x: multiplier * 20, 
                y: -multiplier * 15,
                rotate: -15
              }}
            >
              <Plane className="w-12 h-12 fill-current" />
              <div className="absolute -left-20 top-1/2 -translate-y-1/2 w-20 h-0.5 bg-gradient-to-r from-transparent to-red-600/50 blur-sm" />
            </motion.div>
          )}

          {/* Chart Line */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
            <path 
              d={`M 0,100 Q 50,100 100,0`} 
              fill="none" 
              stroke="red" 
              strokeWidth="4"
              className="transition-all duration-100"
              style={{ 
                transform: `scale(${multiplier * 0.1})`,
                transformOrigin: 'bottom left'
              }}
            />
          </svg>
        </div>

        {/* Betting Controls */}
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="bg-[#1a1a1a] p-4 rounded-3xl border border-white/10 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full">
                <button onClick={() => setBetAmount(Math.max(1, betAmount - 10))} className="text-white/40 font-bold">-</button>
                <span className="font-bold text-sm min-w-[40px] text-center">{betAmount}</span>
                <button onClick={() => setBetAmount(betAmount + 10)} className="text-white/40 font-bold">+</button>
              </div>
              <div className="flex gap-1">
                {[10, 50, 100, 500].map(amt => (
                  <button 
                    key={amt}
                    onClick={() => setBetAmount(amt)}
                    className="text-[10px] font-bold bg-white/5 px-2 py-1 rounded-md hover:bg-white/10"
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>

            {hasBet ? (
              <button 
                onClick={handleCashout}
                disabled={gameStatus !== 'running' || !!cashoutAmount}
                className={`w-full py-4 rounded-2xl font-black text-lg uppercase italic tracking-tighter transition-all ${
                  cashoutAmount 
                    ? 'bg-emerald-600/20 text-emerald-500 border border-emerald-500/30' 
                    : 'bg-orange-500 text-black shadow-[0_0_20px_rgba(249,115,22,0.4)] active:scale-95'
                }`}
              >
                {cashoutAmount ? `WON ${cashoutAmount.toFixed(2)}` : 'CASHOUT'}
              </button>
            ) : (
              <button 
                onClick={handlePlaceBet}
                disabled={gameStatus !== 'waiting' || balance < betAmount}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg uppercase italic tracking-tighter shadow-[0_0_20px_rgba(5,150,105,0.4)] active:scale-95 disabled:opacity-50"
              >
                BET
              </button>
            )}
          </div>

          {/* Second Bet Panel (Optional in real apps, but good for UI) */}
          <div className="bg-[#1a1a1a] p-4 rounded-3xl border border-white/10 flex flex-col gap-3 opacity-50 grayscale">
             <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 bg-black/40 px-3 py-1 rounded-full">
                <span className="font-bold text-sm">10.00</span>
              </div>
            </div>
            <button disabled className="w-full bg-emerald-900 text-white/40 py-4 rounded-2xl font-black text-lg uppercase italic tracking-tighter">
              BET
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Tabs */}
      <div className="bg-[#111] p-2 flex gap-2 border-t border-white/5">
        <button className="flex-1 py-2 bg-white/5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2">
          <Users size={14} /> ALL BETS
        </button>
        <button className="flex-1 py-2 bg-white/5 rounded-xl text-xs font-bold text-white/40 flex items-center justify-center gap-2">
          <History size={14} /> MY BETS
        </button>
      </div>
    </div>
  );
}
