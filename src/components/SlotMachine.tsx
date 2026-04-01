import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useSpring, useTransform } from 'motion/react';
import { 
  Coins, Play, RotateCcw, Settings, X, Home, Info, Trophy, Wallet as WalletIcon, ShieldCheck, ArrowLeft, User, Activity, Zap, ShieldAlert, Flame
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { mockDb } from '../mockDb';
import Wallet from './Wallet';

const AnimatedBalance = ({ value }: { value: number }) => {
  const spring = useSpring(value, { mass: 1, stiffness: 50, damping: 20 });
  const display = useTransform(spring, (current) => current.toFixed(2));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
};

const SYMBOLS = [
  { id: 'cherry', type: 'emoji', char: '🍒', value: 2 },
  { id: 'lemon', type: 'emoji', char: '🍋', value: 3 },
  { id: 'orange', type: 'emoji', char: '🍊', value: 5 },
  { id: 'plum', type: 'emoji', char: '🫐', value: 8 },
  { id: 'grape', type: 'emoji', char: '🍇', value: 12 },
  { id: 'watermelon', type: 'emoji', char: '🍉', value: 20 },
  { id: 'bell', type: 'emoji', char: '🔔', value: 50 },
  { id: 'diamond', type: 'emoji', char: '💎', value: 100 },
  { id: 'seven', type: 'text', text: '7', value: 200 },
  { id: 'wild', type: 'text', text: 'WILD', value: 500 },
  { id: 'scatter', type: 'text', text: 'BONUS', value: 0 },
];

const MULTIPLIERS = [1, 2, 3, 5, 10, 15, 20, 50, 100];

const SYMBOL_WEIGHTS = [20, 15, 12, 10, 8, 6, 4, 2, 1, 1, 1]; // Cherry to Scatter

const getWeightedRandomSymbol = () => {
  const totalWeight = SYMBOL_WEIGHTS.reduce((a, b) => a + b, 0);
  const random = Math.random() * totalWeight;
  let sum = 0;
  for (let i = 0; i < SYMBOL_WEIGHTS.length; i++) {
    sum += SYMBOL_WEIGHTS[i];
    if (random < sum) return i;
  }
  return SYMBOL_WEIGHTS.length - 1;
};

const PAYLINES = [
  [0, 0, 0], // Top row
  [1, 1, 1], // Middle row
  [2, 2, 2], // Bottom row
  [0, 1, 2], // Diagonal 1
  [2, 1, 0], // Diagonal 2
];

const CountUp = ({ value }: { value: number }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const duration = 1000;
    const increment = value / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{count.toFixed(2)}</>;
};

const THEMES = [
  { id: 'buna', name: 'Buna', bg: 'bg-[#050505]', accent: '#d4af37', symbolBg: 'bg-[#1a0b2e]', symbolBorder: 'border-yellow-400', symbolGlow: 'rgba(250,204,21,0.4)' },
  { id: 'neon', name: 'Neon', bg: 'bg-[#0a0a0a]', accent: '#00f2ff', symbolBg: 'bg-[#111111]', symbolBorder: 'border-cyan-400', symbolGlow: 'rgba(34,211,238,0.6)' },
  { id: 'classic', name: 'Classic', bg: 'bg-[#1a3a1a]', accent: '#ff4444', symbolBg: 'bg-[#2a5a2a]', symbolBorder: 'border-white', symbolGlow: 'rgba(255,68,68,0.4)' },
];

export default function SlotMachine({ user, onBack, game, mode = 'demo' }: { user: any, onBack: () => void, game?: any, mode?: 'demo' | 'real' }) {
  const [gameMode, setGameMode] = useState<'demo' | 'real'>(mode);
  const [balance, setBalance] = useState(() => {
    if (user.uid === 'guest') return 10000;
    return 0;
  });
  const [bet, setBet] = useState(10.00);
  const [theme, setTheme] = useState(THEMES[0]);

  useEffect(() => {
    setGameMode(mode);
  }, [mode]);
  const [reels, setReels] = useState([[0, 1, 2], [3, 4, 5], [6, 7, 8]]);
  const [multiplierReel, setMultiplierReel] = useState([0, 1, 2]);
  const [spinning, setSpinning] = useState(false);
  const [stoppedReels, setStoppedReels] = useState([true, true, true, true]);
  const [winningSymbols, setWinningSymbols] = useState(new Set<string>());
  const [lastWin, setLastWin] = useState(0);
  const [showWinnerOverlay, setShowWinnerOverlay] = useState(false);
  const [showBonusOverlay, setShowBonusOverlay] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPaylines, setShowPaylines] = useState(false);
  const [showInsufficientFunds, setShowInsufficientFunds] = useState(false);
  const [showBetConfirm, setShowBetConfirm] = useState(false);
  const [pendingBet, setPendingBet] = useState(0);
  const [quickSpin, setQuickSpin] = useState(false);
  const [ambientSound, setAmbientSound] = useState(true);
  const [effectsSound, setEffectsSound] = useState(true);
  const [selectedPayline, setSelectedPayline] = useState<number | null>(null);
  const [stats, setStats] = useState({
    totalSpins: 0,
    totalWins: 0,
    totalBet: 0,
    currentStreak: 0,
    maxStreak: 0,
    history: [] as { win: number, bet: number }[]
  });
  const [showStats, setShowStats] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  const updateBalance = () => {
    if (user.uid === 'guest') return;
    const profile = mockDb.getUser(user.uid);
    if (profile) {
      setBalance(gameMode === 'real' ? (profile.balance || 0) : (profile.demoBalance || 0));
    }
  };

  useEffect(() => {
    updateBalance();
    
    // Subscribe to mockDb changes for real-time updates
    const unsubscribe = mockDb.subscribe(() => {
      updateBalance();
    });
    
    return () => { unsubscribe(); };
  }, [user.uid, gameMode]);

  useEffect(() => {
    if (game) {
      const gameTheme = THEMES.find(t => game.title.toLowerCase().includes(t.id)) || THEMES[0];
      setTheme(gameTheme);
    }
  }, [game]);

  useEffect(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const handleFirstInteraction = () => {
      if (audioCtxRef.current?.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    };

    window.addEventListener('click', handleFirstInteraction);

    if (ambientSound) {
      if (!bgMusicRef.current) {
        bgMusicRef.current = new Audio('https://assets.mixkit.co/music/preview/mixkit-casino-ambience-loop-1929.mp3');
        bgMusicRef.current.loop = true;
        bgMusicRef.current.volume = 0.1;
      }
      bgMusicRef.current.play().catch(() => {});
    } else if (bgMusicRef.current) {
      bgMusicRef.current.pause();
    }
    
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
    };
  }, [ambientSound]);

  const playSoundEffect = (frequency: number, type: OscillatorType = 'sine', duration: number = 0.1, volume: number = 0.1, fadeOut: boolean = true) => {
    if (!effectsSound || !audioCtxRef.current) return;
    
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtxRef.current.currentTime);
    
    gain.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    if (fadeOut) {
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtxRef.current.currentTime + duration);
    }
    
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    
    osc.start();
    osc.stop(audioCtxRef.current.currentTime + duration);
  };

  const playClickSound = () => playSoundEffect(800, 'sine', 0.05, 0.05);
  const playReelStopSound = () => playSoundEffect(150, 'triangle', 0.1, 0.1);
  const playSpinSound = () => playSoundEffect(1200, 'sine', 0.02, 0.01);
  
  const playWinSound = (isBigWin: boolean = false) => {
    if (!effectsSound || !audioCtxRef.current) return;
    if (isBigWin) {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => setTimeout(() => playSoundEffect(freq, 'square', 0.3, 0.1), i * 120));
    } else {
      [523.25, 659.25, 783.99].forEach((freq, i) => setTimeout(() => playSoundEffect(freq, 'triangle', 0.15, 0.05), i * 100));
    }
  };
  
  const playLoseSound = () => {
    [200, 150, 100].forEach((freq, i) => setTimeout(() => playSoundEffect(freq, 'sawtooth', 0.1, 0.03), i * 80));
  };

  const spin = async () => {
    if (spinning) return;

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
    
    let currentBalance = balance;
    if (currentBalance < bet) {
      if (gameMode === 'demo') {
        currentBalance += 1000;
        setBalance(currentBalance);
        if (user.uid !== 'guest') {
          mockDb.setUser(user.uid, { demoBalance: currentBalance });
        }
      } else {
        setShowInsufficientFunds(true);
        return;
      }
    }

    playSoundEffect(400, 'sawtooth', 0.1, 0.02);
    setSpinning(true);
    setLastWin(0);
    setWinningSymbols(new Set());
    setStoppedReels([false, false, false, false]);

    const newBalance = currentBalance - bet;
    setBalance(newBalance);
    if (user.uid !== 'guest') {
      await mockDb.updateBalance(user.uid, -bet, gameMode);
    }

    const spinDuration = quickSpin ? 800 : 2000;
    const startTime = Date.now();
    
    const finalReels = [
      [getWeightedRandomSymbol(), getWeightedRandomSymbol(), getWeightedRandomSymbol()],
      [getWeightedRandomSymbol(), getWeightedRandomSymbol(), getWeightedRandomSymbol()],
      [getWeightedRandomSymbol(), getWeightedRandomSymbol(), getWeightedRandomSymbol()]
    ];
    
    const finalMultiplierReel = [
      Math.floor(Math.random() * MULTIPLIERS.length),
      Math.floor(Math.random() * MULTIPLIERS.length),
      Math.floor(Math.random() * MULTIPLIERS.length)
    ];
    
    const tempStoppedReels = [false, false, false, false];
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      playSpinSound();
      
      setReels(prevReels => prevReels.map((reel, i) => {
        const stopTime = spinDuration + (i * (quickSpin ? 100 : 300));
        if (elapsed > stopTime) {
          if (!tempStoppedReels[i]) {
            tempStoppedReels[i] = true;
            playReelStopSound();
            setStoppedReels(prev => {
              const next = [...prev];
              next[i] = true;
              return next;
            });
          }
          return finalReels[i];
        }
        return [getWeightedRandomSymbol(), getWeightedRandomSymbol(), getWeightedRandomSymbol()];
      }));

      setMultiplierReel(prev => {
        const stopTime = spinDuration + (3 * (quickSpin ? 100 : 300));
        if (elapsed > stopTime) {
          if (!tempStoppedReels[3]) {
            tempStoppedReels[3] = true;
            playReelStopSound();
            setStoppedReels(prev => {
              const next = [...prev];
              next[3] = true;
              return next;
            });
          }
          return finalMultiplierReel;
        }
        return [
          Math.floor(Math.random() * MULTIPLIERS.length),
          Math.floor(Math.random() * MULTIPLIERS.length),
          Math.floor(Math.random() * MULTIPLIERS.length)
        ];
      });
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      setReels(finalReels);
      setMultiplierReel(finalMultiplierReel);
      setSpinning(false);
      checkWins(finalReels, finalMultiplierReel, newBalance);
    }, spinDuration + (quickSpin ? 500 : 1500));
  };

  const checkWins = async (finalReels: number[][], finalMultiplierReel: number[], currentBalance: number) => {
    let winAmount = 0;
    const winners = new Set<string>();
    
    PAYLINES.forEach((line, lineIdx) => {
      const s1 = SYMBOLS[finalReels[0][line[0]]];
      const s2 = SYMBOLS[finalReels[1][line[1]]];
      const s3 = SYMBOLS[finalReels[2][line[2]]];
      
      let rowMultiplier = 1;
      if (lineIdx < 3) rowMultiplier = MULTIPLIERS[finalMultiplierReel[lineIdx]];
      else rowMultiplier = MULTIPLIERS[finalMultiplierReel[1]];

      let matchId = s1.id;
      if (matchId === 'wild') {
        if (s2.id !== 'wild') matchId = s2.id;
        else matchId = s3.id;
      }
      
      if (matchId !== 'wild' && matchId !== 'scatter' &&
          (s1.id === matchId || s1.id === 'wild') && 
          (s2.id === matchId || s2.id === 'wild') && 
          (s3.id === matchId || s3.id === 'wild')) {
        
        const winSymbol = SYMBOLS.find(s => s.id === matchId) || s1;
        const lineWin = (bet / 5) * winSymbol.value * rowMultiplier;
        winAmount += lineWin;
        
        winners.add(`0-${line[0]}`);
        winners.add(`1-${line[1]}`);
        winners.add(`2-${line[2]}`);
        if (lineIdx < 3) winners.add(`m-${lineIdx}`);
      }
    });

    if (winAmount > 0) {
      setWinningSymbols(winners);
      setLastWin(winAmount);
      const updatedBalance = currentBalance + winAmount;
      setBalance(updatedBalance);
      if (user.uid !== 'guest') {
        await mockDb.updateBalance(user.uid, winAmount, gameMode);
      }
      playWinSound(winAmount >= bet * 10);
      if (winAmount >= bet * 10) {
        setShowWinnerOverlay(true);
        setTimeout(() => setShowWinnerOverlay(false), 3000);
      }
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      
      setStats(prev => {
        const newStreak = prev.currentStreak + 1;
        return {
          ...prev,
          totalSpins: prev.totalSpins + 1,
          totalWins: prev.totalWins + 1,
          totalBet: prev.totalBet + bet,
          currentStreak: newStreak,
          maxStreak: Math.max(prev.maxStreak, newStreak),
          history: [{ win: winAmount, bet }, ...prev.history].slice(0, 10)
        };
      });
    } else {
      playLoseSound();
      setStats(prev => ({
        ...prev,
        totalSpins: prev.totalSpins + 1,
        totalBet: prev.totalBet + bet,
        currentStreak: 0,
        history: [{ win: 0, bet }, ...prev.history].slice(0, 10)
      }));
    }

    await mockDb.addSession({ userId: user.uid, bet, win: winAmount, reels: finalReels, mode: gameMode });
  };

  const adjustBet = (dir: number) => {
    playClickSound();
    const amounts = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
    if (!amounts) console.error('amounts is undefined');
    const currentIndex = (amounts || []).indexOf(bet);
    console.log('amounts:', amounts, 'bet:', bet, 'currentIndex:', currentIndex);
    let nextIndex = currentIndex + dir;
    if (nextIndex < 0) nextIndex = 0;
    if (nextIndex >= amounts.length) nextIndex = amounts.length - 1;
    
    const newBet = amounts[nextIndex];
    setBetValue(newBet);
  };

  const addBet = (amount: number) => {
    playClickSound();
    const newBet = bet + amount;
    setBetValue(newBet);
  };

  const setMaxBet = () => {
    playClickSound();
    const maxBet = 1000; // Assuming 1000 is the max bet
    setBetValue(maxBet);
  };

  const setBetValue = (newBet: number) => {
    if (newBet >= 100 && newBet > bet) {
      setPendingBet(newBet);
      setShowBetConfirm(true);
    } else {
      setBet(newBet);
    }
  };



  const renderSymbol = (symbolIdx: number, isWinner: boolean, isSpinning: boolean, reelIdx: number) => {
    const sym = SYMBOLS[symbolIdx];
    if (!sym) return null;
    const isStopped = stoppedReels[reelIdx];
    
    return (
      <motion.div 
        animate={isWinner ? { scale: [1, 1.1, 1], boxShadow: [`0 0 0px ${theme.accent}`, `0 0 20px ${theme.accent}`, `0 0 0px ${theme.accent}`] } : isSpinning ? { y: [0, 50, -50, 0], filter: ['blur(0px)', 'blur(8px)', 'blur(0px)'] } : isStopped ? { y: [0, -10, 5, 0] } : {}}
        transition={isWinner ? { duration: 0.5, repeat: Infinity } : isSpinning ? { duration: 0.1, repeat: Infinity } : { duration: 0.4 }}
        className={`w-full h-full flex items-center justify-center rounded-xl relative overflow-hidden ${theme.symbolBg} border ${isWinner ? 'border-accent shadow-lg z-20' : 'border-white/5'}`}
      >
        <span className="text-4xl drop-shadow-lg">{sym.type === 'emoji' ? sym.char : sym.text}</span>
      </motion.div>
    );
  };

  return (
    <div className={`h-screen ${theme.bg} text-white font-sans relative flex flex-col items-center overflow-hidden`}>
      {/* Header */}
      <div className="w-full bg-black/40 backdrop-blur-md border-b border-white/10 p-3 flex justify-between items-center z-50 sticky top-0">
        <button onClick={() => { playClickSound(); onBack(); }} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-0.5">
            <button 
              onClick={() => {
                playClickSound();
                setGameMode(prev => prev === 'demo' ? 'real' : 'demo');
              }}
              className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-tighter transition-all shadow-md ${
                gameMode === 'real' 
                  ? 'bg-red-600 text-white shadow-red-500/40' 
                  : 'bg-blue-600 text-white shadow-blue-500/40'
              }`}
            >
              {gameMode === 'real' ? 'Real Mode' : 'Demo Mode'}
            </button>
            <span className="text-[10px] uppercase font-black tracking-widest text-accent">Balance</span>
          </div>
          <span className="text-xl font-black tracking-tighter text-white"><AnimatedBalance value={balance} /> ETB</span>
        </div>
        <button onClick={() => { playClickSound(); setShowWallet(true); }} className="p-2 bg-accent/20 rounded-lg border border-accent/30"><WalletIcon className="w-5 h-5 text-accent" /></button>
      </div>

      {/* Game Area */}
      <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center p-4 gap-4">
        <div className="w-full flex gap-2">
          {/* Multiplier Reel */}
          <div className="flex flex-col gap-2 w-16">
            {multiplierReel.map((mIdx, idx) => {
              const isWinner = winningSymbols.has(`m-${idx}`);
              return (
                <motion.div 
                  key={idx}
                  animate={isWinner ? { scale: [1, 1.1, 1], backgroundColor: ['rgba(16,185,129,0.2)', 'rgba(16,185,129,0.6)', 'rgba(16,185,129,0.2)'] } : {}}
                  className={`flex-1 flex items-center justify-center rounded-xl border-2 transition-all duration-300 ${isWinner ? 'border-emerald-500 shadow-lg' : 'bg-black/40 border-white/5 opacity-50'}`}
                >
                  <span className={`text-xl font-black italic ${isWinner ? 'text-white' : 'text-white/40'}`}>{MULTIPLIERS[mIdx]}x</span>
                </motion.div>
              );
            })}
          </div>

          {/* Main Reels */}
          <div className="flex-1 bg-black/60 rounded-2xl border-2 border-white/10 p-2 relative shadow-2xl">
            <div className="grid grid-cols-3 gap-2 h-[300px]">
              {reels.map((reel, i) => (
                <div key={i} className="flex flex-col gap-2 overflow-hidden bg-black/40 rounded-lg relative">
                  {reel.map((symbolIdx, j) => (
                    <div key={`${i}-${j}`} className="flex-1 relative">
                      {renderSymbol(symbolIdx, winningSymbols.has(`${i}-${j}`), spinning, i)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            
            <AnimatePresence>
              {lastWin > 0 && (
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.2, opacity: 0 }} className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                  <div className="bg-black/90 border-2 border-accent px-8 py-4 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col items-center">
                    <span className="text-accent font-black text-xl uppercase italic">Win!</span>
                    <span className="text-3xl font-black text-white"><CountUp value={lastWin} /></span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full flex flex-col gap-3">
          {/* Quick Bet Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {[10, 50, 100].map((amount) => (
              <button
                key={amount}
                onClick={() => addBet(amount)}
                className="py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60 transition-colors"
              >
                +{amount}
              </button>
            ))}
            <button
              onClick={setMaxBet}
              className="py-2 bg-accent/20 hover:bg-accent/30 rounded-xl border border-accent/30 text-[10px] font-black uppercase tracking-widest text-accent transition-colors"
            >
              MAX
            </button>
          </div>

          <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-2xl p-3">
            <div className="flex flex-col">
              <span className="text-[10px] text-white/40 uppercase font-bold">Bet Amount</span>
              <div className="flex items-center gap-3">
                <button onClick={() => adjustBet(-1)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white font-bold hover:bg-white/20 transition-colors">-</button>
                <div className="relative px-4 py-1 bg-black/40 rounded-lg border border-white/5 min-w-[80px] flex justify-center">
                  <span className="text-white font-black text-lg tracking-tighter">{bet.toFixed(2)}</span>
                  <motion.div 
                    initial={false}
                    animate={{ width: `${(bet / 1000) * 100}%` }}
                    className="absolute bottom-0 left-0 h-0.5 bg-accent rounded-full"
                  />
                </div>
                <button onClick={() => adjustBet(1)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white font-bold hover:bg-white/20 transition-colors">+</button>
              </div>
            </div>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              onClick={spin}
              disabled={spinning}
              className="w-20 h-20 rounded-full bg-accent border-4 border-black/20 flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.4)] disabled:opacity-50 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              {spinning ? (
                <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Play className="w-10 h-10 text-white fill-current ml-1 relative z-10" />
              )}
            </motion.button>
            <button onClick={() => { playClickSound(); setShowSettings(true); }} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"><Settings className="w-6 h-6 text-white/60" /></button>
            <button onClick={() => { playClickSound(); setShowStats(true); }} className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"><Activity className="w-6 h-6 text-white/60" /></button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="w-full bg-black/60 backdrop-blur-md border-t border-white/10 px-6 py-4 flex justify-between items-center z-50">
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center border border-emerald-500/30"><WalletIcon className="w-6 h-6 text-emerald-500" /></div>
          <span className="text-white font-black text-xs"><AnimatedBalance value={balance} /></span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl bg-yellow-600/20 flex items-center justify-center border border-yellow-500/30"><Trophy className="w-6 h-6 text-yellow-500" /></div>
          <span className="text-white font-black text-xs">{lastWin.toFixed(0)}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 flex items-center justify-center border border-blue-500/30"><ShieldCheck className="w-6 h-6 text-blue-500" /></div>
          <span className="text-white font-black text-xs">SAFE</span>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showBetConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[160] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="bg-[#111] border border-yellow-500/50 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
              <h3 className="text-xl font-black uppercase italic tracking-widest text-white mb-2">High Bet Warning</h3>
              <p className="text-white/60 text-sm mb-6">You are setting your bet to <strong className="text-yellow-500">{pendingBet.toFixed(2)} ETB</strong>. Are you sure?</p>
              <div className="flex gap-3">
                <button onClick={() => { playClickSound(); setShowBetConfirm(false); }} className="flex-1 py-3 rounded-xl bg-white/5 text-white font-bold uppercase text-xs">Cancel</button>
                <button onClick={() => { playClickSound(); setBet(pendingBet); setShowBetConfirm(false); }} className="flex-1 py-3 rounded-xl bg-yellow-600 text-black font-bold uppercase text-xs">Confirm</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInsufficientFunds && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="bg-[#111] border border-red-500/50 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
              <h3 className="text-xl font-black uppercase italic tracking-widest text-white mb-2">Insufficient Funds</h3>
              <p className="text-white/60 text-sm mb-6">You don't have enough balance. Please deposit more funds.</p>
              <div className="flex gap-3">
                <button onClick={() => { playClickSound(); setShowInsufficientFunds(false); }} className="flex-1 py-3 rounded-xl bg-white/5 text-white font-bold uppercase text-xs">Cancel</button>
                <button onClick={() => { playClickSound(); setShowInsufficientFunds(false); setShowWallet(true); }} className="flex-1 py-3 rounded-xl bg-accent text-white font-bold uppercase text-xs">Deposit</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStats && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-x-0 bottom-0 z-[200] bg-black/95 backdrop-blur-xl rounded-t-[40px] border-t border-white/10 p-8 shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black uppercase italic text-white flex items-center gap-2">
                <Activity className="w-6 h-6 text-accent" />
                Session Stats
              </h3>
              <button onClick={() => { playClickSound(); setShowStats(false); }} className="p-3 bg-white/5 rounded-full"><X className="w-6 h-6 text-white" /></button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[10px] uppercase font-bold text-white/40 block mb-1">Total Spins</span>
                <span className="text-2xl font-black text-white">{stats.totalSpins}</span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[10px] uppercase font-bold text-white/40 block mb-1">Win Rate</span>
                <span className="text-2xl font-black text-accent">
                  {stats.totalSpins > 0 ? ((stats.totalWins / stats.totalSpins) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[10px] uppercase font-bold text-white/40 block mb-1">Avg Bet</span>
                <span className="text-2xl font-black text-white">
                  {stats.totalSpins > 0 ? (stats.totalBet / stats.totalSpins).toFixed(2) : '0.00'}
                </span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[10px] uppercase font-bold text-white/40 block mb-1">Max Streak</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-orange-500">{stats.maxStreak}</span>
                  <Flame className="w-5 h-5 text-orange-500" />
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h4 className="text-xs font-black uppercase tracking-widest text-white/60 mb-4">Recent History</h4>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {stats.history.length > 0 ? stats.history.map((h, i) => (
                  <div key={i} className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border ${h.win > 0 ? 'bg-emerald-500/20 border-emerald-500/50' : 'bg-white/5 border-white/10'}`}>
                    <span className={`text-[10px] font-black ${h.win > 0 ? 'text-emerald-400' : 'text-white/20'}`}>
                      {h.win > 0 ? `+${h.win.toFixed(0)}` : 'L'}
                    </span>
                  </div>
                )) : (
                  <div className="w-full py-8 text-center text-white/20 italic text-xs">No spins yet...</div>
                )}
              </div>
            </div>

            <div className="bg-accent/10 border border-accent/20 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-accent block">Current Streak</span>
                  <span className="text-lg font-black text-white">{stats.currentStreak} Wins</span>
                </div>
              </div>
              {stats.currentStreak >= 3 && (
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }}>
                  <Flame className="w-8 h-8 text-orange-500 fill-current" />
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-x-0 bottom-0 z-[200] bg-black/95 backdrop-blur-xl rounded-t-[40px] border-t border-white/10 p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black uppercase italic text-white">Settings</h3>
              <button onClick={() => { playClickSound(); setShowSettings(false); }} className="p-3 bg-white/5 rounded-full"><X className="w-6 h-6 text-white" /></button>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-10">
              <button onClick={() => { playClickSound(); onBack(); }} className="flex flex-col items-center gap-2"><div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center"><Home className="w-6 h-6 text-white/60" /></div><span className="text-[10px] font-bold uppercase text-white/40">Lobby</span></button>
              <button onClick={() => { playClickSound(); setShowSettings(false); setShowWallet(true); }} className="flex flex-col items-center gap-2"><div className="w-14 h-14 rounded-2xl bg-purple-600/10 flex items-center justify-center"><User className="w-6 h-6 text-purple-500" /></div><span className="text-[10px] font-bold uppercase text-white/40">Profile</span></button>
              <button onClick={() => { playClickSound(); setShowPaylines(true); }} className="flex flex-col items-center gap-2"><div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center"><Info className="w-6 h-6 text-accent" /></div><span className="text-[10px] font-bold uppercase text-white/40">Paytable</span></button>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                <span className="text-sm font-bold uppercase text-white">Ambient Sound</span>
                <button onClick={() => { playClickSound(); setAmbientSound(!ambientSound); }} className={`w-14 h-7 rounded-full p-1 transition-colors ${ambientSound ? 'bg-green-600' : 'bg-white/10'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${ambientSound ? 'translate-x-7' : 'translate-x-0'}`} /></button>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                <span className="text-sm font-bold uppercase text-white">Quick Spin</span>
                <button onClick={() => { playClickSound(); setQuickSpin(!quickSpin); }} className={`w-14 h-7 rounded-full p-1 transition-colors ${quickSpin ? 'bg-green-600' : 'bg-white/10'}`}><div className={`w-5 h-5 rounded-full bg-white transition-transform ${quickSpin ? 'translate-x-7' : 'translate-x-0'}`} /></button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showWallet && <Wallet user={user} onClose={() => setShowWallet(false)} onUpdateBalance={updateBalance} />}
    </div>
  );
}
