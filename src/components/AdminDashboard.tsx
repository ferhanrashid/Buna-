import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Users, Wallet, History, CheckCircle, XCircle, 
  TrendingUp, Shield, LogOut, Search, Filter, MoreVertical,
  Trash2, Edit2, AlertTriangle, Save, Settings
} from 'lucide-react';
import { mockDb, mockAuth } from '../mockDb';

export default function AdminDashboard({ onBack, onLogout }: { onBack: () => void, onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState<'users' | 'deposits' | 'withdrawals' | 'logs' | 'settings'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>(mockDb.getSettings());
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [deletingUser, setDeletingUser] = useState<any | null>(null);
  const [newBalance, setNewBalance] = useState<string>('');

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000); // Poll every 5 seconds
    
    // Also subscribe to changes from mockDb
    const unsubscribe = mockDb.subscribe(() => {
      refreshData();
    });
    
    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [activeTab]);

  const refreshData = () => {
    setUsers(mockDb.getAllUsers());
    setDeposits(mockDb.getDepositRequests());
    setWithdrawals(mockDb.getWithdrawalRequests());
    setLogs(mockDb.getAuditLogs());
    setSettings(mockDb.getSettings());
  };

  const handleApproveDeposit = async (id: string) => {
    await mockDb.updateDepositStatus(id, 'approved');
    await mockDb.addAuditLog('DEPOSIT_APPROVED', `Approved deposit ID: ${id}`, mockAuth.currentUser?.uid || 'admin');
    refreshData();
  };

  const handleRejectDeposit = async (id: string) => {
    await mockDb.updateDepositStatus(id, 'rejected');
    await mockDb.addAuditLog('DEPOSIT_REJECTED', `Rejected deposit ID: ${id}`, mockAuth.currentUser?.uid || 'admin');
    refreshData();
  };

  const handleApproveWithdrawal = async (id: string) => {
    await mockDb.updateWithdrawalStatus(id, 'approved');
    await mockDb.addAuditLog('WITHDRAWAL_APPROVED', `Approved withdrawal ID: ${id}`, mockAuth.currentUser?.uid || 'admin');
    refreshData();
  };

  const handleRejectWithdrawal = async (id: string) => {
    await mockDb.updateWithdrawalStatus(id, 'rejected');
    await mockDb.addAuditLog('WITHDRAWAL_REJECTED', `Rejected withdrawal ID: ${id}`, mockAuth.currentUser?.uid || 'admin');
    refreshData();
  };

  const handleDeleteUser = async (uid: string) => {
    if (uid === mockAuth.currentUser?.uid) {
      alert("You cannot delete your own admin account.");
      return;
    }
    await mockDb.deleteUser(uid);
    await mockDb.addAuditLog('USER_DELETED', `Deleted user UID: ${uid}`, mockAuth.currentUser?.uid || 'admin');
    setDeletingUser(null);
    refreshData();
  };

  const handleUpdateSetting = async (key: string, value: string) => {
    await mockDb.updateSetting(key, value);
    await mockDb.addAuditLog('SETTING_UPDATED', `Updated setting ${key} to ${value}`, mockAuth.currentUser?.uid || 'admin');
    refreshData();
  };

  const handleUpdateBalance = async () => {
    if (!editingUser) return;
    const balance = parseFloat(newBalance);
    if (isNaN(balance)) {
      alert("Invalid balance amount");
      return;
    }
    await mockDb.setUser(editingUser.uid, { balance });
    await mockDb.addAuditLog('BALANCE_UPDATED', `Updated balance for ${editingUser.displayName} to ${balance} ETB`, mockAuth.currentUser?.uid || 'admin');
    setEditingUser(null);
    refreshData();
  };

  const filteredUsers = users
    .filter(u => 
      u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.phoneNumber?.includes(searchQuery)
    )
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  return (
    <div className="min-h-screen bg-[#001a14] text-white font-sans flex flex-col">
      {/* Header */}
      <div className="bg-[#003b32] p-4 flex items-center justify-between sticky top-0 z-50 shadow-lg border-b border-white/10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 bg-white/5 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-black italic tracking-tighter">ADMIN PANEL</h1>
            <p className="text-[10px] text-[#00ff5e] font-bold uppercase tracking-widest">Buna Control Center</p>
          </div>
        </div>
        <button onClick={onLogout} className="p-2 bg-red-500/20 text-red-500 rounded-lg border border-red-500/30">
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Stats Summary */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-[#00ff5e]" />
            <span className="text-[10px] font-bold text-white/40 uppercase">Total Users</span>
          </div>
          <span className="text-2xl font-black">{users.length}</span>
        </div>
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-yellow-500" />
            <span className="text-[10px] font-bold text-white/40 uppercase">Pending Dep.</span>
          </div>
          <span className="text-2xl font-black">{deposits.filter(d => d.status === 'pending').length}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
        {[
          { id: 'users', icon: Users, label: 'Users' },
          { id: 'deposits', icon: Wallet, label: 'Deposits' },
          { id: 'withdrawals', icon: TrendingUp, label: 'Withdraws' },
          { id: 'logs', icon: History, label: 'Logs' },
          { id: 'settings', icon: Settings, label: 'Settings' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-[#00ff5e] text-black shadow-[0_0_15px_rgba(0,255,94,0.3)]' 
                : 'bg-white/5 text-white/60 border border-white/10'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      {activeTab === 'users' && (
        <div className="px-4 mb-4">
          <div className="bg-white/5 rounded-xl border border-white/10 flex items-center px-4 py-2">
            <Search className="w-4 h-4 text-white/40 mr-2" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="bg-transparent outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 px-4 pb-8">
        <AnimatePresence mode="wait">
          {activeTab === 'users' && (
            <motion.div 
              key="users"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {filteredUsers.map((u) => (
                <div key={u.uid} className="bg-white/5 p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold">
                      {u.displayName?.[0] || 'U'}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">{u.displayName || 'Unnamed User'}</h3>
                      <p className="text-[10px] text-white/40">{u.phoneNumber}</p>
                      <p className="text-[10px] text-white/20 italic">Joined: {new Date(u.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs font-black text-[#00ff5e]">{u.balance?.toFixed(2)} ETB</p>
                      <p className="text-[10px] text-white/40 uppercase font-bold">{u.role}</p>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => {
                          setEditingUser(u);
                          setNewBalance(u.balance.toString());
                        }}
                        className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-[#00ff5e] transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setDeletingUser(u)}
                        className="p-2 bg-white/5 rounded-lg text-white/60 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'deposits' && (
            <motion.div 
              key="deposits"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {deposits.length > 0 ? deposits.map((d) => (
                <div key={d.id} className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold mb-1">Deposit Request</p>
                      <h3 className="font-black text-lg text-white">{d.amount} ETB</h3>
                      <p className="text-[10px] text-white/60">User: {d.userId}</p>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      d.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                      d.status === 'approved' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                      {d.status}
                    </div>
                  </div>
                  {d.status === 'pending' && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleApproveDeposit(d.id)}
                        className="flex-1 py-2 bg-green-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-3 h-3" /> Approve
                      </button>
                      <button 
                        onClick={() => handleRejectDeposit(d.id)}
                        className="flex-1 py-2 bg-red-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              )) : (
                <div className="py-20 text-center text-white/20 italic">No deposit requests...</div>
              )}
            </motion.div>
          )}

          {activeTab === 'withdrawals' && (
            <motion.div 
              key="withdrawals"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {withdrawals.length > 0 ? withdrawals.map((w) => (
                <div key={w.id} className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="text-[10px] text-white/40 uppercase font-bold mb-1">Withdrawal Request</p>
                      <h3 className="font-black text-lg text-white">{w.amount} ETB</h3>
                      <p className="text-[10px] text-white/60">User: {w.userId}</p>
                    </div>
                    <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      w.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                      w.status === 'approved' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                      {w.status}
                    </div>
                  </div>
                  {w.status === 'pending' && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleApproveWithdrawal(w.id)}
                        className="flex-1 py-2 bg-green-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-3 h-3" /> Approve
                      </button>
                      <button 
                        onClick={() => handleRejectWithdrawal(w.id)}
                        className="flex-1 py-2 bg-red-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              )) : (
                <div className="py-20 text-center text-white/20 italic">No withdrawal requests...</div>
              )}
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div 
              key="logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2"
            >
              {logs.length > 0 ? logs.map((log) => (
                <div key={log.id} className="bg-white/5 p-3 rounded-xl border border-white/5 text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-[#00ff5e] uppercase">{log.action}</span>
                    <span className="text-white/40">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-white/60">{log.details}</p>
                </div>
              )) : (
                <div className="py-20 text-center text-white/20 italic">No audit logs...</div>
              )}
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-4">
                <h3 className="text-sm font-black italic text-[#00ff5e] uppercase mb-4">Deposit Instructions</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">Telebirr Number</label>
                    <input 
                      type="text" 
                      value={settings.telebirrNumber}
                      onChange={(e) => handleUpdateSetting('telebirrNumber', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">Telebirr Name</label>
                    <input 
                      type="text" 
                      value={settings.telebirrName}
                      onChange={(e) => handleUpdateSetting('telebirrName', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">CBE Account</label>
                    <input 
                      type="text" 
                      value={settings.cbeAccount}
                      onChange={(e) => handleUpdateSetting('cbeAccount', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">Ebirr Number</label>
                    <input 
                      type="text" 
                      value={settings.ebirrNumber}
                      onChange={(e) => handleUpdateSetting('ebirrNumber', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">Bank Account (CBE)</label>
                    <input 
                      type="text" 
                      value={settings.bankAccount}
                      onChange={(e) => handleUpdateSetting('bankAccount', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">Crypto Address</label>
                    <input 
                      type="text" 
                      value={settings.cryptoAddress}
                      onChange={(e) => handleUpdateSetting('cryptoAddress', e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors text-sm"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Edit Balance Modal */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingUser(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#003b32] w-full max-w-sm rounded-3xl p-6 relative z-10 border border-white/10 shadow-2xl"
            >
              <h2 className="text-xl font-black italic mb-2">EDIT BALANCE</h2>
              <p className="text-sm text-white/60 mb-6">Updating balance for <span className="text-white font-bold">{editingUser.displayName}</span></p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1 block">New Balance (ETB)</label>
                  <input 
                    type="number" 
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-[#00ff5e] transition-colors font-black text-lg"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-3 rounded-xl bg-white/5 font-bold text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleUpdateBalance}
                  className="flex-1 py-3 rounded-xl bg-[#00ff5e] text-black font-black text-sm flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeletingUser(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#1a0000] w-full max-w-sm rounded-3xl p-6 relative z-10 border border-red-500/20 shadow-2xl"
            >
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-xl font-black italic text-center mb-2">DELETE USER?</h2>
              <p className="text-sm text-white/60 text-center mb-8">
                Are you sure you want to delete <span className="text-white font-bold">{deletingUser.displayName}</span>? This action cannot be undone.
              </p>
              
              <div className="flex gap-3">
                <button 
                  onClick={() => setDeletingUser(null)}
                  className="flex-1 py-3 rounded-xl bg-white/5 font-bold text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleDeleteUser(deletingUser.uid)}
                  className="flex-1 py-3 rounded-xl bg-red-600 text-white font-black text-sm"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
