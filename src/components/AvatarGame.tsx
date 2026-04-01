import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Coins, Sparkles, User, Palette } from 'lucide-react';
import { mockDb } from '../mockDb';

export default function AvatarGame({ user, onBack, onUpdateBalance }: { user: any, onBack: () => void, onUpdateBalance: () => void }) {
  const [balance, setBalance] = useState(user?.balance || 0);
  const [avatarColor, setAvatarColor] = useState('#fcd116');
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  const playSoundEffect = (frequency: number, type: OscillatorType = 'sine', duration: number = 0.1, volume: number = 0.1) => {
    if (!audioCtxRef.current) return;
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, audioCtxRef.current.currentTime);
    gain.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtxRef.current.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    osc.start();
    osc.stop(audioCtxRef.current.currentTime + duration);
  };

  const playClickSound = () => playSoundEffect(800, 'sine', 0.05, 0.05);
  const playSuccessSound = () => {
    [523.25, 659.25, 783.99].forEach((freq, i) => setTimeout(() => playSoundEffect(freq, 'triangle', 0.15, 0.05), i * 100));
  };
  const playErrorSound = () => playSoundEffect(150, 'sawtooth', 0.2, 0.05);

  const handleCustomization = async (cost: number, color: string) => {
    playClickSound();
    if (balance >= cost) {
      const newBalance = balance - cost;
      setBalance(newBalance);
      setAvatarColor(color);
      await mockDb.setUser(user.uid, { balance: newBalance, avatarColor: color });
      onUpdateBalance();
      playSuccessSound();
    } else {
      playErrorSound();
      alert('Insufficient funds!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0b2e] to-[#0a0a0a] text-white p-6">
      <button 
        onClick={onBack}
        className="mb-6 p-2 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>
      
      <h1 className="text-4xl font-black uppercase tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Avatar Creator</h1>
      
      {/* Tutorial */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl mb-6">
        <h2 className="font-bold mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4 text-accent" /> How to Play</h2>
        <p className="text-sm text-text-secondary">Customize your avatar's appearance! Each change costs 50 ETB from your real balance. Express yourself and stand out in the casino!</p>
      </div>

      {/* Avatar Preview */}
      <div className="flex justify-center mb-8">
        <div className="w-40 h-40 rounded-full flex items-center justify-center border-4 border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.2)]" style={{ backgroundColor: avatarColor }}>
          <User className="w-20 h-20 text-black/50" />
        </div>
      </div>

      {/* Customization */}
      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => handleCustomization(50, '#ef4444')} className="bg-white/10 p-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-red-500/20 transition-colors">
          <Palette className="w-5 h-5" /> Red (50 ETB)
        </button>
        <button onClick={() => handleCustomization(50, '#22c55e')} className="bg-white/10 p-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-green-500/20 transition-colors">
          <Palette className="w-5 h-5" /> Green (50 ETB)
        </button>
        <button onClick={() => handleCustomization(50, '#3b82f6')} className="bg-white/10 p-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-blue-500/20 transition-colors">
          <Palette className="w-5 h-5" /> Blue (50 ETB)
        </button>
        <button onClick={() => handleCustomization(50, '#fcd116')} className="bg-white/10 p-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-yellow-500/20 transition-colors">
          <Palette className="w-5 h-5" /> Gold (50 ETB)
        </button>
      </div>

      {/* Balance */}
      <div className="mt-8 bg-black/40 p-4 rounded-2xl flex items-center justify-between border border-white/10">
        <span className="text-text-secondary">Your Balance:</span>
        <span className="font-black text-xl flex items-center gap-2"><Coins className="w-5 h-5 text-yellow-500" /> {balance.toFixed(2)} ETB</span>
      </div>
    </div>
  );
}
