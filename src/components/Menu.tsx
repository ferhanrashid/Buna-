import React, { useState } from 'react';
import { 
  X, Star, Clock, Trophy, Gamepad2, Flag, LayoutGrid, Activity, 
  ChevronDown, ChevronUp, Home, Zap, HelpCircle, Info, MessageSquare
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'main', name: 'Main page', icon: Home },
  { id: 'sports', name: 'Sports', icon: Trophy },
  { id: 'live', name: 'Live', icon: Activity },
  { id: 'top-events', name: 'TOP-EVENTS', icon: Trophy, hasSub: true },
  { id: 'esports', name: 'Esports', icon: Gamepad2 },
  { id: 'national', name: 'Bet on Your National Team', icon: Flag },
  { id: 'favorites', name: 'Favorites', icon: Star },
  { id: 'results', name: 'Results', icon: Clock },
  { id: 'tournaments', name: 'Bet on Big Tournaments', icon: Zap },
  { id: 'casino', name: 'Casino', icon: LayoutGrid, hasSub: true, subItems: ['Categories', 'Casino', 'Live Casino'] },
  { id: 'fast', name: 'Fast Games', icon: Gamepad2 },
  { id: 'promo', name: 'Promotions and offers', icon: Star, hasSub: true },
  { id: 'other', name: 'Other', icon: Zap, hasSub: true },
  { id: 'info', name: 'Information', icon: Info, hasSub: true },
  { id: 'support', name: 'Customer Support', icon: MessageSquare },
];

export default function Menu({ onClose, onNavigate }: { onClose: () => void, onNavigate: (view: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpanded(expanded === id ? null : id);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-bg-app text-white overflow-y-auto">
      <div className="sticky top-0 bg-panel p-4 flex items-center justify-between border-b border-border">
        <h2 className="text-xl font-black uppercase text-accent">Menu</h2>
        <button onClick={onClose} className="p-2 text-white">
          <X className="w-6 h-6" />
        </button>
      </div>
      <div className="p-4 space-y-2">
        {MENU_ITEMS.map((item) => (
          <div key={item.id}>
            <button 
              onClick={() => {
                if (item.hasSub) {
                  toggleExpand(item.id);
                } else {
                  onNavigate(item.id);
                  onClose();
                }
              }}
              className="w-full flex items-center justify-between p-3 hover:bg-panel rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-accent" />
                <span className="font-bold text-text-primary">{item.name}</span>
              </div>
              {item.hasSub && (
                expanded === item.id ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />
              )}
            </button>
            {item.hasSub && expanded === item.id && item.subItems && (
              <div className="pl-12 space-y-1 py-1">
                {item.subItems.map((sub, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className="block w-full text-left p-2 text-sm font-bold text-text-secondary hover:text-accent transition-colors"
                  >
                    • {sub}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
