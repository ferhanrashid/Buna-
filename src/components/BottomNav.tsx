"use client";

import { Home, Trophy, Smartphone, Megaphone } from "lucide-react";
import { useState } from "react";

export default function BottomNav({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [activeTab, setActiveTab] = useState('promotions'); // Promotions is purple active tab in request

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onNavigate(tabId);
  };

  const tabs = [
    { id: 'home', name: 'Home', icon: Home },
    { id: 'winners', name: 'Winners', icon: Trophy },
    { id: 'app', name: 'App', icon: Smartphone },
    { id: 'promotions', name: 'Promotions', icon: Megaphone, purple: true },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-panel border-t border-border z-50 h-[60px] flex items-stretch justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.5)] transition-colors duration-300">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`flex-1 flex flex-col items-center justify-center transition-all relative ${
              tab.purple ? 'bg-[#8000ff] text-white' : 'text-text-secondary'
            } ${isActive && !tab.purple ? 'text-emerald-main' : ''}`}
          >
            <Icon 
              size={20} 
              className={isActive && !tab.purple ? "text-emerald-main" : ""} 
            />
            <span className={`text-[9px] mt-1 font-black uppercase tracking-tighter ${
              isActive && !tab.purple ? "text-emerald-main" : ""
            }`}>
              {tab.name}
            </span>
            
            {isActive && !tab.purple && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-emerald-main rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}
