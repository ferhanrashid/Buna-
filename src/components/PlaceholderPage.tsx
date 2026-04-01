import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function PlaceholderPage({ title, onBack }: { title: string, onBack: () => void }) {
  return (
    <div className="min-h-screen bg-[#003b32] flex flex-col font-sans text-white">
      <div className="p-4 flex items-center gap-4 border-b border-white/5">
        <button onClick={onBack} className="p-1">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold uppercase tracking-widest">{title}</h1>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
          <div className="w-10 h-10 rounded-full bg-brand-neon/20 animate-pulse" />
        </div>
        <h2 className="text-2xl font-black italic mb-2 uppercase tracking-tighter">Coming Soon</h2>
        <p className="text-white/60 text-sm font-medium">
          The <span className="text-brand-neon uppercase">{title}</span> feature is currently under development. Stay tuned for updates!
        </p>
        <button 
          onClick={onBack}
          className="mt-8 px-8 py-3 rounded-lg bg-white/10 hover:bg-white/20 transition-colors font-bold uppercase tracking-widest text-sm border border-white/10"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
}
