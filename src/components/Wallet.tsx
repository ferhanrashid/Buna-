import React, { useState, useEffect } from 'react';
import { mockDb } from '../mockDb';
import { ArrowLeft, ArrowUpCircle, ArrowDownCircle, CheckCircle2, AlertCircle, User as UserIcon, History as HistoryIcon, Camera, Save, LogOut } from 'lucide-react';

export default function Wallet({ user, onBack, onClose, onUpdateBalance, onLogout }: { user: any, onBack?: () => void, onClose?: () => void, onUpdateBalance?: () => void, onLogout?: () => void }) {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'profile' | 'history'>('deposit');
  const [amount, setAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'telebirr' | 'cbe' | 'ebirr' | 'bank' | 'crypto'>('telebirr');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [balance, setBalance] = useState(user.balance || 0);
  const [settings, setSettings] = useState(mockDb.getSettings());
  
  // Profile state
  const [displayName, setDisplayName] = useState(user.displayName || '');
  const [avatarColor, setAvatarColor] = useState(user.avatarColor || '#7c3aed');
  const [profilePic, setProfilePic] = useState(user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}&backgroundColor=${(user.avatarColor || '#7c3aed').replace('#', '')}`);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // History state
  const [transactions, setTransactions] = useState<any[]>([]);

  const refreshBalance = () => {
    const profile = mockDb.getUser(user.uid);
    if (profile) {
      setBalance(profile.balance);
      setDisplayName(profile.displayName || '');
      setAvatarColor(profile.avatarColor || '#7c3aed');
      setProfilePic(profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}&backgroundColor=${(profile.avatarColor || '#7c3aed').replace('#', '')}`);
    }
    setSettings(mockDb.getSettings());
  };

  const loadHistory = () => {
    const deposits = mockDb.getDepositRequests().filter(r => r.userId === user.uid);
    const withdrawals = mockDb.getWithdrawalRequests().filter(r => r.userId === user.uid);
    
    const combined = [
      ...deposits.map(d => ({ ...d, type: 'deposit' })),
      ...withdrawals.map(w => ({ ...w, type: 'withdrawal' }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    setTransactions(combined);
  };

  useEffect(() => {
    refreshBalance();
    loadHistory();
    
    // Subscribe to mockDb changes for real-time updates
    const unsubscribe = mockDb.subscribe(() => {
      refreshBalance();
      loadHistory();
    });
    
    return () => { unsubscribe(); };
  }, [activeTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockDb.setUser(user.uid, {
      displayName,
      photoURL: profilePic,
      avatarColor
    });
    setIsEditingProfile(false);
    setStatus({ type: 'success', message: 'Profile updated successfully!' });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleBack = () => {
    if (onBack) onBack();
    if (onClose) onClose();
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setStatus({ type: 'error', message: 'Please enter a valid amount.' });
      return;
    }
    
    if (paymentMethod !== 'crypto' && !transactionId.trim()) {
      setStatus({ type: 'error', message: `Please enter the ${paymentMethod.toUpperCase()} transaction ID.` });
      return;
    }

    const requestId = Date.now().toString();
    await mockDb.addDepositRequest({
      id: requestId,
      userId: user.uid,
      amount: numAmount,
      method: paymentMethod,
      transactionId: paymentMethod === 'crypto' ? 'CRYPTO_TRANSFER' : transactionId.trim(),
      status: 'pending',
      timestamp: new Date().toISOString()
    });

    setStatus({ type: 'success', message: 'Deposit request submitted successfully! Pending admin approval.' });
    setAmount('');
    setTransactionId('');
    loadHistory();
    if (onUpdateBalance) onUpdateBalance();
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setStatus({ type: 'error', message: 'Please enter a valid amount.' });
      return;
    }

    const currentUser = mockDb.getUser(user.uid);
    if (!currentUser || currentUser.balance < numAmount) {
      setStatus({ type: 'error', message: 'Insufficient balance for this withdrawal.' });
      return;
    }

    if (paymentMethod !== 'crypto' && !phoneNumber.trim()) {
      setStatus({ type: 'error', message: `Please enter your ${paymentMethod.toUpperCase()} account/phone number.` });
      return;
    }

    const requestId = Date.now().toString();
    const success = await mockDb.addWithdrawalRequest({
      id: requestId,
      userId: user.uid,
      amount: numAmount,
      method: paymentMethod,
      phoneNumber: paymentMethod === 'crypto' ? 'CRYPTO_WALLET' : phoneNumber.trim(),
      status: 'pending',
      timestamp: new Date().toISOString()
    });

    if (success) {
      setStatus({ type: 'success', message: 'Withdrawal request submitted successfully! Pending admin approval.' });
      setAmount('');
      refreshBalance();
      loadHistory();
      if (onUpdateBalance) onUpdateBalance();
    } else {
      setStatus({ type: 'error', message: 'Failed to submit withdrawal request. Please check your balance.' });
    }
  };

  const AVATAR_COLORS = [
    '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#2563eb', '#4f46e5'
  ];

  return (
    <div className="fixed inset-0 z-[100] min-h-screen bg-[#0a0a0a] text-white font-sans p-4 md:p-8 overflow-y-auto">
      <div className="max-w-xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleBack} className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter">Wallet</h1>
              <p className="text-white/40 text-[10px] uppercase tracking-widest">Manage your funds</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Real Balance</p>
            <p className="text-2xl font-black text-yellow-500">{balance.toFixed(2)} ETB</p>
          </div>
        </header>

        <div className="bg-white/5 rounded-[32px] border border-white/10 overflow-hidden shadow-2xl p-6 md:p-8">
          {user.uid === 'guest' ? (
            <div className="text-center py-12 space-y-6">
              <div className="w-20 h-20 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-yellow-500" />
              </div>
              <h3 className="text-2xl font-black uppercase italic tracking-tighter">Login Required</h3>
              <p className="text-white/60 text-sm max-w-xs mx-auto">
                You need to be logged in to deposit or withdraw real funds.
              </p>
              <div className="flex flex-col gap-3 pt-4">
                <button 
                  onClick={() => window.location.reload()}
                  className="w-full py-4 rounded-2xl bg-[#fcd116] text-black font-black uppercase tracking-widest text-sm shadow-xl active:scale-95 transition-transform"
                >
                  Log in now
                </button>
                <button 
                  onClick={handleBack}
                  className="w-full py-4 rounded-2xl bg-white/5 text-white/60 font-bold uppercase tracking-widest text-xs hover:bg-white/10 transition-colors"
                >
                  Continue as Guest
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/50 p-1 rounded-2xl border border-white/5 mb-8">
                <button
                  onClick={() => { setActiveTab('deposit'); setStatus(null); setAmount(''); }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all ${activeTab === 'deposit' ? 'bg-green-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                >
                  <ArrowUpCircle className="w-3 h-3" /> Deposit
                </button>
                <button
                  onClick={() => { setActiveTab('withdraw'); setStatus(null); setAmount(''); }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all ${activeTab === 'withdraw' ? 'bg-blue-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                >
                  <ArrowDownCircle className="w-3 h-3" /> Withdraw
                </button>
                <button
                  onClick={() => { setActiveTab('profile'); setStatus(null); }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all ${activeTab === 'profile' ? 'bg-purple-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                >
                  <UserIcon className="w-3 h-3" /> Profile
                </button>
                <button
                  onClick={() => { setActiveTab('history'); setStatus(null); }}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all ${activeTab === 'history' ? 'bg-orange-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                >
                  <HistoryIcon className="w-3 h-3" /> History
                </button>
              </div>

              {status && (
                <div className={`mb-6 p-4 rounded-xl flex items-start gap-3 ${status.type === 'success' ? 'bg-green-600/20 text-green-400 border border-green-600/30' : 'bg-red-600/20 text-red-400 border border-red-600/30'}`}>
                  {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                  <p className="text-sm font-medium">{status.message}</p>
                </div>
              )}

              {activeTab === 'deposit' && (
                <form onSubmit={handleDeposit} className="space-y-6">
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-sm text-yellow-200/80">
                    <p className="font-bold text-yellow-500 mb-2 uppercase tracking-widest text-[10px]">Instructions for {paymentMethod.toUpperCase()}</p>
                    {paymentMethod === 'telebirr' && (
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Send the desired amount via Telebirr to <strong className="text-white">{settings.telebirrNumber}</strong> (Name: <strong className="text-white">{settings.telebirrName}</strong>)</li>
                        <li>Copy the Transaction ID from the SMS or Telebirr App.</li>
                        <li>Enter the Transaction ID and Amount below and click Submit.</li>
                      </ol>
                    )}
                    {paymentMethod === 'cbe' && (
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Send the desired amount via CBE Birr to <strong className="text-white">{settings.cbeAccount}</strong></li>
                        <li>Copy the Transaction ID from CBE</li>
                      </ol>
                    )}
                    {paymentMethod === 'ebirr' && (
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Send the desired amount via Ebirr to <strong className="text-white">{settings.ebirrNumber}</strong></li>
                        <li>Copy the Transaction ID from Ebirr</li>
                      </ol>
                    )}
                    {paymentMethod === 'bank' && (
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Transfer the desired amount to Bank Account <strong className="text-white">{settings.bankAccount}</strong> (CBE)</li>
                        <li>Copy the Reference Number from your bank transfer</li>
                      </ol>
                    )}
                    {paymentMethod === 'crypto' && (
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Send the desired amount to USDT Address <strong className="text-white">{settings.cryptoAddress}</strong></li>
                        <li>No Transaction ID required for crypto.</li>
                      </ol>
                    )}
                    <ol className="list-decimal pl-4 space-y-1 mt-2">
                      <li>Enter the amount and Transaction ID below</li>
                      <li>Wait for admin approval</li>
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-green-500 transition-colors uppercase font-bold"
                    >
                      <option value="telebirr">Telebirr</option>
                      <option value="cbe">CBE</option>
                      <option value="ebirr">Ebirr</option>
                      <option value="bank">Bank Transfer</option>
                      <option value="crypto">Cryptocurrency</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Amount (ETB)</label>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {[500, 1000, 5000].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setAmount(val.toString())}
                          className="py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-lg transition-colors border border-white/10"
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      required
                      min="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:border-green-500 transition-colors text-lg font-mono"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Telebirr Transaction ID</label>
                    <input
                      type="text"
                      required
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. 7A8B9C0D"
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:border-green-500 transition-colors font-mono uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-xl font-black uppercase italic tracking-widest transition-colors"
                  >
                    Submit Deposit Request
                  </button>
                </form>
              )}

              {activeTab === 'withdraw' && (
                <form onSubmit={handleWithdraw} className="space-y-6">
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-200/80">
                    <p className="font-bold text-blue-500 mb-2 uppercase tracking-widest text-[10px]">Information</p>
                    <p>Withdrawals are processed to your {paymentMethod.toUpperCase()} account. Please ensure your details are correct.</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-blue-500 transition-colors uppercase font-bold"
                    >
                      <option value="telebirr">Telebirr</option>
                      <option value="cbe">CBE</option>
                      <option value="ebirr">Ebirr</option>
                      <option value="bank">Bank Transfer</option>
                      <option value="crypto">Cryptocurrency</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Amount (ETB)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500 transition-colors text-lg font-mono"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Telebirr Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="09..."
                      className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-black uppercase italic tracking-widest transition-colors"
                  >
                    Submit Withdrawal Request
                  </button>
                </form>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative group">
                      <div className="w-32 h-32 rounded-full overflow-hidden border-4 shadow-2xl transition-colors duration-300" style={{ borderColor: `${avatarColor}4d` }}>
                        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          const newSeed = Math.random().toString(36).substring(7);
                          setProfilePic(`https://api.dicebear.com/7.x/avataaars/svg?seed=${newSeed}&backgroundColor=${avatarColor.replace('#', '')}`);
                        }}
                        className="absolute bottom-0 right-0 p-3 rounded-full shadow-xl transition-colors"
                        style={{ backgroundColor: avatarColor }}
                      >
                        <Camera className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="w-full max-w-xs">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1 mb-2 block">Avatar Theme Color</label>
                      <div className="flex flex-wrap justify-center gap-2">
                        {AVATAR_COLORS.map(color => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => {
                              setAvatarColor(color);
                              const currentSeed = profilePic.split('seed=')[1]?.split('&')[0] || user.uid;
                              setProfilePic(`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentSeed}&backgroundColor=${color.replace('#', '')}`);
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${avatarColor === color ? 'border-white scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="text-center">
                      <h2 className="text-2xl font-black uppercase italic tracking-tighter">{displayName || 'User'}</h2>
                      <p className="text-white/40 text-[10px] uppercase tracking-widest">{user.email || user.phoneNumber}</p>
                    </div>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1">Display Name</label>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-purple-500 transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full text-white py-4 rounded-xl font-black uppercase italic tracking-widest transition-colors flex items-center justify-center gap-2"
                      style={{ backgroundColor: avatarColor }}
                    >
                      <Save className="w-5 h-5" /> Save Changes
                    </button>
                  </form>

                  <div className="pt-4 border-t border-white/10">
                    <button 
                      onClick={() => onLogout?.()}
                      className="w-full py-4 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-500 font-black uppercase italic tracking-widest transition-colors flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-5 h-5" /> Logout from Account
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 ml-1 mb-4">Recent Transactions</h3>
                  {transactions.length === 0 ? (
                    <div className="text-center py-12 bg-black/20 rounded-2xl border border-white/5">
                      <HistoryIcon className="w-12 h-12 text-white/10 mx-auto mb-4" />
                      <p className="text-white/40 text-sm">No transactions found yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {transactions.map((tx) => (
                        <div key={tx.id} className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'deposit' ? 'bg-green-600/20 text-green-500' : 'bg-blue-600/20 text-blue-500'}`}>
                              {tx.type === 'deposit' ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-sm font-bold uppercase tracking-tight">{tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'}</p>
                              <p className="text-[10px] text-white/40">{new Date(tx.timestamp).toLocaleString()}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-black ${tx.type === 'deposit' ? 'text-green-500' : 'text-blue-500'}`}>
                              {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toFixed(2)} ETB
                            </p>
                            <p className={`text-[8px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full inline-block ${
                              tx.status === 'approved' ? 'bg-green-600/20 text-green-500' : 
                              tx.status === 'pending' ? 'bg-yellow-600/20 text-yellow-500' : 
                              'bg-red-600/20 text-red-500'
                            }`}>
                              {tx.status}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
