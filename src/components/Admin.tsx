import React, { useState, useEffect } from 'react';
import { mockDb, mockAuth } from '../mockDb';
import { 
  Users, TrendingUp, ShieldAlert, ArrowLeft, 
  Save, Trash2, ArrowUpCircle, ArrowDownCircle, Check, X, LogOut, Search, Filter, RefreshCcw, Eye, EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const UserRow = React.forwardRef<HTMLTableRowElement, { 
  user: any, 
  onUpdateBalance: (id: string, field: 'balance' | 'demoBalance', amount: number) => void,
  onDeleteUser: (id: string) => void,
  isSuperAdmin: boolean,
  currentAdminUid: string,
  isSelected: boolean,
  onToggleSelection: (uid: string) => void
}>(({ user, onUpdateBalance, onDeleteUser, isSuperAdmin, currentAdminUid, isSelected, onToggleSelection }, ref) => {
  const [inputBalance, setInputBalance] = useState(user.balance.toString());
  const [inputDemoBalance, setInputDemoBalance] = useState((user.demoBalance || 0).toString());
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setInputBalance(user.balance.toString());
    setInputDemoBalance((user.demoBalance || 0).toString());
  }, [user.balance, user.demoBalance]);

  const canDelete = (isSuperAdmin || currentAdminUid === 'mamofar925@gmail.com') && 
                    user.uid !== 'mamofar925@gmail.com' && 
                    user.uid !== currentAdminUid;

  const isChangingOwnRole = user.uid === currentAdminUid;

  return (
    <motion.tr 
      ref={ref}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`hover:bg-white/5 transition-colors border-b border-white/5 ${isSelected ? 'bg-white/10' : ''}`}
    >
      <td className="p-4">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelection(user.uid)}
          className="rounded border-white/10 bg-black/50 text-yellow-500 focus:ring-yellow-500"
        />
      </td>
      <td className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/10 shadow-inner">
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <div className="font-bold text-white text-xs flex items-center gap-2">
              {user.phoneNumber || user.email}
              {user.uid === 'mamofar925@gmail.com' && <ShieldAlert className="w-3 h-3 text-yellow-500" />}
            </div>
            <div className="text-[9px] text-white/30 font-mono tracking-tighter">{user.uid}</div>
          </div>
        </div>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2 text-xs font-mono text-white/70">
          {showPassword ? user.password : '••••••••'}
          <button onClick={() => setShowPassword(!showPassword)} className="text-white/30 hover:text-white">
            {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          </button>
        </div>
      </td>
      <td className="p-4">
        <div className="flex flex-col gap-1">
          <select
            value={user.role}
            onChange={(e) => {
              const newRole = e.target.value;
              if (window.confirm(`Are you sure you want to change ${user.phoneNumber || user.email}'s role to ${newRole}?`)) {
                mockDb.setUser(user.uid, { ...user, role: newRole });
                mockDb.addAuditLog('Role Change', `Changed role of ${user.uid} to ${newRole}`, currentAdminUid);
                window.location.reload();
              }
            }}
            className={`bg-black/50 border ${isChangingOwnRole ? 'border-red-500' : 'border-white/10'} rounded-lg px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white focus:outline-none focus:border-blue-500 transition-all`}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          {isChangingOwnRole && <span className="text-[8px] text-red-500 font-bold uppercase">Changing own role!</span>}
        </div>
      </td>
      <td className="p-4">
        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${user.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' : 'bg-green-500/20 text-green-500 border border-green-500/30'}`}>
          {user.status || 'approved'}
        </span>
      </td>
      <td className="p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 group">
            <div className="w-12 text-[8px] text-white/30 uppercase font-black tracking-widest">Real</div>
            <div className="relative flex-1 max-w-[100px]">
              <input
                type="number"
                value={inputBalance}
                onChange={(e) => setInputBalance(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-[#FCD116] font-mono focus:outline-none focus:border-blue-500/50 transition-all"
              />
            </div>
            <button
              onClick={() => {
                const num = Number(inputBalance);
                if (!isNaN(num) && num >= 0) onUpdateBalance(user.uid, 'balance', num);
              }}
              className="p-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white rounded-lg transition-all border border-blue-600/30"
              title="Save Real Balance"
            >
              <Save className="w-3 h-3" />
            </button>
          </div>
          <div className="flex items-center gap-2 group">
            <div className="w-12 text-[8px] text-white/30 uppercase font-black tracking-widest">Demo</div>
            <div className="relative flex-1 max-w-[100px]">
              <input
                type="number"
                value={inputDemoBalance}
                onChange={(e) => setInputDemoBalance(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white/70 font-mono focus:outline-none focus:border-yellow-500/50 transition-all"
              />
            </div>
            <button
              onClick={() => {
                const num = Number(inputDemoBalance);
                if (!isNaN(num) && num >= 0) onUpdateBalance(user.uid, 'demoBalance', num);
              }}
              className="p-1.5 bg-yellow-600/20 hover:bg-yellow-600 text-yellow-500 hover:text-black rounded-lg transition-all border border-yellow-600/30"
              title="Save Demo Balance"
            >
              <Save className="w-3 h-3" />
            </button>
          </div>
        </div>
      </td>
      <td className="p-4">
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => {
              const newPassword = prompt(`Enter new password for ${user.phoneNumber || user.email}:`);
              if (newPassword) {
                mockDb.setUser(user.uid, { password: newPassword });
                window.location.reload();
              }
            }}
            className="px-2 py-1.5 bg-white/5 hover:bg-purple-600/20 text-purple-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-purple-600/20 transition-all"
          >
            Reset Pass
          </button>
          {user.status === 'pending' && (
            <button
              onClick={() => {
                if (window.confirm(`Approve user ${user.phoneNumber || user.email}?`)) {
                  mockDb.setUser(user.uid, { ...user, status: 'approved' });
                  window.location.reload();
                }
              }}
              className="px-2 py-1.5 bg-green-600 hover:bg-green-500 text-white text-[8px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-1 shadow-lg shadow-green-600/20"
            >
              <Check className="w-3 h-3" />
              Approve
            </button>
          )}
          <button
            onClick={() => onUpdateBalance(user.uid, 'balance', user.balance + 100)}
            className="px-2 py-1.5 bg-white/5 hover:bg-green-600/20 text-green-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-green-600/20 transition-all"
          >
            +100
          </button>
          <button
            onClick={() => onUpdateBalance(user.uid, 'balance', user.balance + 500)}
            className="px-2 py-1.5 bg-white/5 hover:bg-green-600/20 text-green-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-green-600/20 transition-all"
          >
            +500
          </button>
          <button
            onClick={() => onUpdateBalance(user.uid, 'balance', user.balance + 1000)}
            className="px-2 py-1.5 bg-white/5 hover:bg-green-600/20 text-green-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-green-600/20 transition-all"
          >
            +1K
          </button>
          <button
            onClick={() => onUpdateBalance(user.uid, 'demoBalance', (user.demoBalance || 0) + 1000)}
            className="px-2 py-1.5 bg-white/5 hover:bg-yellow-600/20 text-yellow-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-yellow-600/20 transition-all"
          >
            +1K Demo
          </button>
          {user.role !== 'admin' && (
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to promote ${user.phoneNumber || user.email} to Admin?`)) {
                  mockDb.setUser(user.uid, { ...user, role: 'admin' });
                  window.location.reload();
                }
              }}
              className="px-2 py-1.5 bg-white/5 hover:bg-red-600/20 text-red-500 text-[8px] font-black uppercase tracking-widest rounded-lg border border-red-600/20 transition-all flex items-center gap-1"
              title="Promote to Admin"
            >
              <ShieldAlert className="w-3 h-3" />
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => onDeleteUser(user.uid)}
              className="px-2 py-1.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white text-[8px] font-black uppercase tracking-widest rounded-lg border border-red-600/20 transition-all flex items-center gap-1"
              title="Delete User"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
});

export default function Admin({ onBack, bypassCheck = false }: { onBack: () => void, bypassCheck?: boolean }) {
  const [users, setUsers] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'deposits' | 'withdrawals' | 'audit'>('users');
  const [isAdmin, setIsAdmin] = useState(bypassCheck);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // New User State
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');

  // New Transaction State
  const [transactionUserId, setTransactionUserId] = useState('');
  const [transactionAmount, setTransactionAmount] = useState('');
  const [transactionType, setTransactionType] = useState<'deposit' | 'withdrawal'>('deposit');

  const currentAdmin = mockAuth.currentUser;
  const isSuperAdmin = currentAdmin?.uid === 'mamofar925@gmail.com';

  useEffect(() => {
    const checkAdmin = () => {
      if (bypassCheck) {
        setIsAdmin(true);
        refreshData();
        return;
      }
      const u = mockAuth.currentUser;
      if (u) {
        const profile = mockDb.getUser(u.uid);
        if (profile?.role === 'admin') {
          setIsAdmin(true);
          refreshData();
        } else {
          setIsAdmin(false);
          setLoading(false);
        }
      } else {
        setIsAdmin(false);
        setLoading(false);
      }
    };

    checkAdmin();
    const unsubscribe = mockAuth.onAuthStateChanged(checkAdmin);
    const interval = setInterval(refreshData, 5000); // Auto refresh
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const refreshData = () => {
    if (!bypassCheck) {
      const u = mockAuth.currentUser;
      if (!u) return;
      const profile = mockDb.getUser(u.uid);
      if (profile?.role !== 'admin') return;
    }

    setUsers(mockDb.getAllUsers() || []);
    setSessions(mockDb.getSessions() || []);
    setDeposits(mockDb.getDepositRequests() || []);
    setWithdrawals(mockDb.getWithdrawalRequests() || []);
    setAuditLogs(mockDb.getAuditLogs() || []);
    setLoading(false);
  };

  const toggleUserSelection = (uid: string) => {
    setSelectedUserIds(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
  };

  const toggleSelectAll = () => {
    setSelectedUserIds(prev => 
      prev.length === filteredUsers.length ? [] : filteredUsers.map(u => u.uid)
    );
  };

  const bulkApprove = () => {
    if (window.confirm(`Approve ${selectedUserIds.length} users?`)) {
      selectedUserIds.forEach(uid => {
        const user = mockDb.getUser(uid);
        if (user && user.status === 'pending') {
          mockDb.setUser(uid, { ...user, status: 'approved' });
          mockDb.addAuditLog('Bulk Approve', `Approved user ${uid}`, currentAdmin?.uid || 'system');
        }
      });
      setSelectedUserIds([]);
      refreshData();
    }
  };

  const bulkDelete = () => {
    if (window.confirm(`CRITICAL: Delete ${selectedUserIds.length} users?`)) {
      selectedUserIds.forEach(uid => {
        mockDb.deleteUser(uid);
        mockDb.addAuditLog('Bulk Delete', `Deleted user ${uid}`, currentAdmin?.uid || 'system');
      });
      setSelectedUserIds([]);
      refreshData();
    }
  };

  const filteredUsers = users.filter(u => {
    const search = searchQuery.toLowerCase();
    return (u.phoneNumber || '').toLowerCase().includes(search) || 
           (u.email || '').toLowerCase().includes(search) || 
           (u.uid || '').toLowerCase().includes(search);
  });

  const getUserDisplay = (uid: string) => {
    const user = users.find(u => u.uid === uid);
    return user ? (user.phoneNumber || user.email || uid) : uid;
  };

  const updateUserBalance = (userId: string, field: 'balance' | 'demoBalance', newBalance: number) => {
    mockDb.setUser(userId, { [field]: newBalance });
    setUsers(mockDb.getAllUsers());
  };

  const deleteUser = (userId: string) => {
    const user = mockDb.getUser(userId);
    if (!user) return;
    
    if (window.confirm(`CRITICAL ACTION: Are you sure you want to permanently delete user ${user.phoneNumber || user.email}? This cannot be undone.`)) {
      mockDb.deleteUser(userId);
      refreshData();
    }
  };

  const clearDemoData = () => {
    if (confirm('Are you sure you want to clear all demo data? This will reset all balances and history.')) {
      mockDb.clear();
      window.location.reload(); // Reload to reset state
    }
  };

  const handleDepositAction = (id: string, status: 'approved' | 'rejected') => {
    mockDb.updateDepositStatus(id, status);
    refreshData();
  };

  const handleWithdrawalAction = (id: string, status: 'approved' | 'rejected') => {
    mockDb.updateWithdrawalStatus(id, status);
    refreshData();
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserPhone || !newUserPassword) return;
    const uid = '251' + newUserPhone.substring(1);
    mockDb.setUser(uid, {
      uid,
      phoneNumber: '+251' + newUserPhone.substring(1),
      password: newUserPassword,
      displayName: `Player ${newUserPhone.slice(-4)}`,
      role: 'user',
      balance: 0,
      demoBalance: 10000,
      status: 'approved',
      hasDeposited: false,
      createdAt: new Date().toISOString()
    });
    setNewUserPhone('');
    setNewUserPassword('');
    refreshData();
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionUserId || !transactionAmount) return;
    const amount = Number(transactionAmount);
    if (isNaN(amount) || amount <= 0) return;

    if (transactionType === 'deposit') {
      mockDb.addDepositRequest({
        userId: transactionUserId,
        amount,
        method: 'manual',
        transactionId: 'MANUAL-' + Math.random().toString(36).substr(2, 6).toUpperCase()
      });
    } else {
      mockDb.addWithdrawalRequest({
        userId: transactionUserId,
        amount,
        method: 'manual',
        phoneNumber: 'manual'
      });
    }
    setTransactionUserId('');
    setTransactionAmount('');
    refreshData();
  };

  const handleQuickAddBalance = (uid: string, amount: number) => {
    const user = mockDb.getUser(uid);
    if (user) {
      mockDb.setUser(uid, { balance: (user.balance || 0) + amount });
      refreshData();
    }
  };

  const handleLogout = () => {
    mockAuth.signOut();
    window.location.href = '/'; // Redirect to home on logout
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading Admin Panel...</div>;

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-red-600/20 rounded-full flex items-center justify-center mb-6">
          <ShieldAlert className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-2xl font-black uppercase italic tracking-widest text-white mb-2">Access Denied</h1>
        <p className="text-white/40 text-sm mb-8 max-w-xs">This area is restricted to administrators only. Please log in with an admin account.</p>
        <div className="flex gap-4">
          <button 
            onClick={onBack}
            className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-all border border-white/10"
          >
            Return to Site
          </button>
          <button 
            onClick={handleLogout}
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl transition-all shadow-lg flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-widest">Back</span>
            </button>
            <div>
              <h1 className="text-3xl font-black uppercase italic tracking-tighter">Admin Dashboard</h1>
              <p className="text-white/40 text-[10px] uppercase tracking-widest">Buna Games Management</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleLogout}
              className="bg-red-600/10 border border-red-600/20 rounded-2xl px-6 py-4 flex items-center gap-3 hover:bg-red-600/20 transition-colors text-red-500"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-[10px] uppercase font-bold tracking-widest">Logout</span>
            </button>
            <button
              onClick={clearDemoData}
              className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:bg-[#CE1126]/20 transition-colors"
            >
              <Trash2 className="text-[#CE1126]" />
              <div className="text-[10px] uppercase text-white/40">Clear Data</div>
            </button>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <Users className="text-[#FCD116]" />
              <div>
                <div className="text-[10px] uppercase text-white/40">Total Users</div>
                <div className="text-xl font-bold">{users.length}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-[10px] uppercase text-white/40 mb-1">Total Deposits</div>
            <div className="text-2xl font-black text-green-400">
              {deposits.filter(d => d.status === 'approved').reduce((acc, d) => acc + d.amount, 0).toLocaleString()} ETB
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-[10px] uppercase text-white/40 mb-1">Total Withdrawals</div>
            <div className="text-2xl font-black text-blue-400">
              {withdrawals.filter(w => w.status === 'approved').reduce((acc, w) => acc + w.amount, 0).toLocaleString()} ETB
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-[10px] uppercase text-white/40 mb-1">Net Profit</div>
            <div className="text-2xl font-black text-[#FCD116]">
              {(deposits.filter(d => d.status === 'approved').reduce((acc, d) => acc + d.amount, 0) - 
                withdrawals.filter(w => w.status === 'approved').reduce((acc, w) => acc + w.amount, 0)).toLocaleString()} ETB
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-[10px] uppercase text-white/40 mb-1">Active Sessions</div>
            <div className="text-2xl font-black text-purple-400">
              {sessions.filter(s => new Date(s.timestamp).getTime() > Date.now() - 3600000).length}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar / Quick Actions */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-4 flex items-center gap-2">
                <ShieldAlert className="w-3 h-3" /> Quick Actions
              </h3>
              <button 
                onClick={() => setActiveTab('deposits')}
                className="w-full flex items-center justify-between p-4 bg-green-600/10 hover:bg-green-600/20 border border-green-600/20 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <ArrowUpCircle className="w-5 h-5 text-green-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Review Deposits</span>
                </div>
                {deposits.filter(d => d.status === 'pending').length > 0 && (
                  <span className="bg-green-600 text-white px-2 py-0.5 rounded-full text-[8px] animate-pulse">
                    {deposits.filter(d => d.status === 'pending').length}
                  </span>
                )}
              </button>
              <button 
                onClick={() => setActiveTab('withdrawals')}
                className="w-full flex items-center justify-between p-4 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/20 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <ArrowDownCircle className="w-5 h-5 text-blue-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Review Payouts</span>
                </div>
                {withdrawals.filter(w => w.status === 'pending').length > 0 && (
                  <span className="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[8px] animate-pulse">
                    {withdrawals.filter(w => w.status === 'pending').length}
                  </span>
                )}
              </button>
              <button 
                onClick={() => {
                  const phone = window.prompt("Enter phone number for new Admin (e.g. 0912345678):");
                  if (phone && /^(09|07)\d{8}$/.test(phone)) {
                    const uid = '251' + phone.substring(1);
                    const newAdmin = {
                      uid,
                      phoneNumber: '+251' + phone.substring(1),
                      email: 'admin@bunagames.et',
                      displayName: 'Admin ' + phone.slice(-4),
                      role: 'admin',
                      balance: 1000000,
                      demoBalance: 1000000,
                      status: 'approved',
                      hasDeposited: true,
                      createdAt: new Date().toISOString()
                    };
                    mockDb.setUser(uid, newAdmin);
                    alert(`Admin created successfully! Phone: ${phone}`);
                    window.location.reload();
                  } else if (phone) {
                    alert("Invalid phone number format.");
                  }
                }}
                className="w-full flex items-center gap-3 p-4 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 rounded-2xl transition-all text-yellow-500"
              >
                <ShieldAlert className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Create New Admin</span>
              </button>
              <button 
                onClick={clearDemoData}
                className="w-full flex items-center gap-3 p-4 bg-red-600/10 hover:bg-red-600/20 border border-red-600/20 rounded-2xl transition-all text-red-500"
              >
                <Trash2 className="w-5 h-5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Reset Demo Data</span>
              </button>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-4 flex items-center gap-2">
                <Users className="w-3 h-3" /> Create User
              </h3>
              <form onSubmit={handleCreateUser} className="space-y-3">
                <input
                  type="text"
                  placeholder="Phone (e.g. 0912345678)"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-yellow-500"
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-yellow-500"
                  required
                />
                <button type="submit" className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 text-black text-[10px] font-bold uppercase tracking-widest rounded-xl transition-colors">
                  Create User
                </button>
              </form>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-[32px] p-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/40 mb-4 flex items-center gap-2">
                <TrendingUp className="w-3 h-3" /> Manual Transaction
              </h3>
              <form onSubmit={handleCreateTransaction} className="space-y-3">
                <select
                  value={transactionUserId}
                  onChange={(e) => setTransactionUserId(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-yellow-500"
                  required
                >
                  <option value="">Select User</option>
                  {users.map((u, index) => (
                    <option key={`${u.uid}-${index}`} value={u.uid}>{getUserDisplay(u.uid)}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTransactionType('deposit')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-colors ${transactionType === 'deposit' ? 'bg-green-600 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}`}
                  >
                    Deposit
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransactionType('withdrawal')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-colors ${transactionType === 'withdrawal' ? 'bg-blue-600 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}`}
                  >
                    Withdrawal
                  </button>
                </div>
                <input
                  type="number"
                  placeholder="Amount (ETB)"
                  value={transactionAmount}
                  onChange={(e) => setTransactionAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-yellow-500"
                  required
                />
                <button type="submit" className="w-full py-3 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-colors">
                  Submit Request
                </button>
              </form>
            </div>

            <div className="bg-gradient-to-br from-[#CE1126]/20 via-[#FCD116]/10 to-[#009E49]/20 border border-white/10 rounded-[32px] p-6">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-white mb-2">System Status</h3>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">All Systems Operational</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[8px] uppercase tracking-widest text-white/40">
                  <span>Server Load</span>
                  <span>12%</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[12%] h-full bg-green-500"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/10 overflow-x-auto">
              {[
                { id: 'users', label: 'Users', icon: Users },
                { id: 'deposits', label: 'Deposits', icon: ArrowUpCircle },
                { id: 'withdrawals', label: 'Withdrawals', icon: ArrowDownCircle },
                { id: 'audit', label: 'Audit Log', icon: ShieldAlert },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] uppercase font-bold tracking-widest transition-all ${activeTab === tab.id ? 'bg-white text-black' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="bg-white/5 rounded-[32px] border border-white/10 overflow-hidden shadow-2xl">
              {activeTab === 'users' && (
                <div className="flex flex-col">
                  <div className="p-6 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/5">
                    <div className="relative w-full md:w-96">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                      <input 
                        type="text"
                        placeholder="Search users by phone, email or UID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-xs text-white focus:outline-none focus:border-yellow-500/50 transition-all"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      {selectedUserIds.length > 0 && (
                        <>
                          <button onClick={bulkApprove} className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all">
                            Approve ({selectedUserIds.length})
                          </button>
                          <button onClick={bulkDelete} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all">
                            Delete ({selectedUserIds.length})
                          </button>
                        </>
                      )}
                      <button onClick={refreshData} className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10" title="Refresh Data">
                        <RefreshCcw className="w-4 h-4 text-white/60" />
                      </button>
                      <div className="text-[10px] uppercase font-black tracking-widest text-white/30">
                        Showing {filteredUsers.length} of {users.length} users
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[800px]">
                      <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-white/40">
                        <tr>
                          <th className="p-4">
                            <input
                              type="checkbox"
                              checked={selectedUserIds.length === filteredUsers.length && filteredUsers.length > 0}
                              onChange={toggleSelectAll}
                              className="rounded border-white/10 bg-black/50 text-yellow-500 focus:ring-yellow-500"
                            />
                          </th>
                          <th className="p-4">User Identity</th>
                          <th className="p-4">Password</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Status</th>
                          <th className="p-4">Balance Management</th>
                          <th className="p-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        <AnimatePresence mode="popLayout">
                          {filteredUsers.map((user, index) => (
                            <UserRow 
                              key={`${user.uid}-${index}`} 
                              user={user} 
                              onUpdateBalance={updateUserBalance} 
                              onDeleteUser={deleteUser}
                              isSuperAdmin={isSuperAdmin}
                              currentAdminUid={currentAdmin?.uid || ''}
                              isSelected={selectedUserIds.includes(user.uid)}
                              onToggleSelection={toggleUserSelection}
                            />
                          ))}
                        </AnimatePresence>
                        {filteredUsers.length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-20 text-center">
                              <div className="flex flex-col items-center gap-4 opacity-20">
                                <Search className="w-12 h-12" />
                                <p className="text-sm font-bold uppercase tracking-[0.2em]">No users found</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

          {activeTab === 'deposits' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-white/40">
                  <tr>
                    <th className="p-6">User</th>
                    <th className="p-6">Amount</th>
                    <th className="p-6">Method</th>
                    <th className="p-6">Ref/ID</th>
                    <th className="p-6">Status</th>
                    <th className="p-6">Timestamp</th>
                    <th className="p-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {deposits.map(req => (
                    <tr key={req.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 text-xs">{getUserDisplay(req.userId)}</td>
                      <td className="p-6 font-bold text-green-400">{req.amount} ETB</td>
                      <td className="p-6 uppercase text-[10px] font-bold">{req.method}</td>
                      <td className="p-6 font-mono text-[10px] text-white/40">{req.transactionId}</td>
                      <td className="p-6">
                        <span className={`px-2 py-1 rounded-md text-[8px] font-bold uppercase ${req.status === 'approved' ? 'bg-green-600/20 text-green-400' : req.status === 'rejected' ? 'bg-red-600/20 text-red-400' : 'bg-yellow-600/20 text-yellow-400'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-6 text-[10px] text-white/40">
                        {new Date(req.timestamp).toLocaleString()}
                      </td>
                      <td className="p-6">
                        {req.status === 'pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => handleDepositAction(req.id, 'approved')} className="p-2 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"><Check className="w-4 h-4" /></button>
                            <button onClick={() => handleDepositAction(req.id, 'rejected')} className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'withdrawals' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-white/40">
                  <tr>
                    <th className="p-6">User</th>
                    <th className="p-6">Amount</th>
                    <th className="p-6">Method</th>
                    <th className="p-6">Status</th>
                    <th className="p-6">Timestamp</th>
                    <th className="p-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {withdrawals.map(req => (
                    <tr key={req.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 text-xs">{getUserDisplay(req.userId)}</td>
                      <td className="p-6 font-bold text-blue-400">{req.amount} ETB</td>
                      <td className="p-6 uppercase text-[10px] font-bold">{req.method}</td>
                      <td className="p-6">
                        <span className={`px-2 py-1 rounded-md text-[8px] font-bold uppercase ${req.status === 'approved' ? 'bg-green-600/20 text-green-400' : req.status === 'rejected' ? 'bg-red-600/20 text-red-400' : 'bg-yellow-600/20 text-yellow-400'}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-6 text-[10px] text-white/40">
                        {new Date(req.timestamp).toLocaleString()}
                      </td>
                      <td className="p-6">
                        {req.status === 'pending' && (
                          <div className="flex gap-2">
                            <button onClick={() => handleWithdrawalAction(req.id, 'approved')} className="p-2 bg-green-600 hover:bg-green-500 rounded-lg transition-colors"><Check className="w-4 h-4" /></button>
                            <button onClick={() => handleWithdrawalAction(req.id, 'rejected')} className="p-2 bg-red-600 hover:bg-red-500 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'audit' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-white/40">
                  <tr>
                    <th className="p-6">Action</th>
                    <th className="p-6">Details</th>
                    <th className="p-6">Admin</th>
                    <th className="p-6">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {auditLogs.map((log, index) => (
                    <tr key={index} className="hover:bg-white/5 transition-colors">
                      <td className="p-6 text-xs font-bold text-white">{log.action}</td>
                      <td className="p-6 text-xs text-white/70">{log.details}</td>
                      <td className="p-6 text-xs text-white/40">{log.admin}</td>
                      <td className="p-6 text-[10px] text-white/40">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
</div>
);
}
