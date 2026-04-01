import React, { useState, useEffect } from 'react';
import RegisterPage from './components/RegisterPage';
import LoginPage from './components/LoginPage';
import CasinoHomepage from './components/CasinoHomepage';
import PlaceholderPage from './components/PlaceholderPage';
import Sidebar from './components/Sidebar';

import SlotMachine from './components/SlotMachine';
import CrashGame from './components/CrashGame';
import AdminDashboard from './components/AdminDashboard';
import Wallet from './components/Wallet';
import { games } from './data/mockData';
import { mockAuth } from './mockDb';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<'register' | 'login' | 'home' | 'account' | 'transactions' | 'deposit' | 'withdraw' | 'promotions' | 'app' | 'game' | 'admin'>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [gameMode, setGameMode] = useState<'demo' | 'real'>('demo');

  useEffect(() => {
    let initialLoad = true;
    const unsubscribe = mockAuth.onAuthStateChanged((u) => {
      setUser(u);
      if (initialLoad) {
        if (u?.role === 'admin') {
          setView('admin');
        } else {
          setView('home');
        }
        setIsAuthReady(true);
        initialLoad = false;
      } else if (!u) {
        setView('home');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleRegisterSuccess = (userData: any) => {
    setUser(userData);
    if (userData.role === 'admin') setView('admin');
    else setView('home');
  };

  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    if (userData.role === 'admin') setView('admin');
    else setView('home');
  };

  const handleLogout = () => {
    mockAuth.signOut();
    setUser(null);
    setView('home');
    setIsSidebarOpen(false);
  };

  const handleSelectGame = (gameId: string, mode: 'demo' | 'real' = 'demo') => {
    setSelectedGameId(gameId);
    setGameMode(mode);
    setView('game');
  };

  if (!isAuthReady) return null;

  const renderView = () => {
    if (view === 'login') {
      return <LoginPage onLoginSuccess={handleLoginSuccess} onGoToRegister={() => setView('register')} onBack={() => setView('home')} />;
    }
    if (view === 'register') {
      return <RegisterPage onRegisterSuccess={handleRegisterSuccess} onGoToLogin={() => setView('login')} onBack={() => setView('home')} />;
    }

    if (view === 'game') {
      const game = games.find(g => g.id.toString() === selectedGameId);
      const isCrashGame = game?.title.toLowerCase().includes('avia') || game?.title.toLowerCase().includes('crash');
      
      if (isCrashGame) {
        return <CrashGame onBack={() => setView('home')} user={user || { uid: 'guest', displayName: 'Guest', balance: 0 }} mode={gameMode} />;
      }
      
      return <SlotMachine 
        onBack={() => setView('home')} 
        user={user || { uid: 'guest', displayName: 'Guest', balance: 0 }} 
        game={game}
        mode={gameMode}
      />;
    }

    if (view === 'admin' && user?.role === 'admin') {
      return <AdminDashboard onBack={() => setView('home')} onLogout={handleLogout} />;
    }

    if (['account', 'transactions', 'deposit', 'withdraw'].includes(view)) {
      return (
        <Wallet 
          user={user || { uid: 'guest', balance: 0 }} 
          onBack={() => setView('home')} 
          onLogout={handleLogout}
        />
      );
    }

    switch (view) {
      case 'home':
        return (
          <div className="relative">
            <CasinoHomepage 
              onNavigate={(v) => setView(v as any)} 
              onSelectGame={handleSelectGame} 
              onMenuClick={() => setIsSidebarOpen(true)}
              isLoggedIn={!!user}
              user={user}
            />
            {user && (
              <Sidebar 
                isOpen={isSidebarOpen} 
                onClose={() => setIsSidebarOpen(false)} 
                user={user} 
                onLogout={handleLogout} 
                onNavigate={(v) => setView(v as any)}
              />
            )}
          </div>
        );
      case 'promotions':
      case 'app':
        return <PlaceholderPage title={view} onBack={() => setView('home')} />;
      default:
        return (
          <div className="relative">
            <CasinoHomepage 
              onNavigate={(v) => setView(v as any)} 
              onSelectGame={handleSelectGame} 
              onMenuClick={() => setIsSidebarOpen(true)}
              isLoggedIn={!!user}
              user={user}
            />
            {user && (
              <Sidebar 
                isOpen={isSidebarOpen} 
                onClose={() => setIsSidebarOpen(false)} 
                user={user} 
                onLogout={handleLogout} 
                onNavigate={(v) => setView(v as any)}
              />
            )}
          </div>
        );
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-bg-app text-text-primary font-sans overflow-x-hidden transition-colors duration-300">
        {renderView()}
      </div>
    </ThemeProvider>
  );
}

export default App;
