import { db, auth } from './firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  addDoc,
  increment
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

type Listener = () => void;
const listeners: Set<Listener> = new Set();
const notifyListeners = () => listeners.forEach(listener => listener());

let data = {
  users: {} as Record<string, any>,
  sessions: [] as any[],
  depositRequests: [] as any[],
  withdrawalRequests: [] as any[],
  auditLogs: [] as any[],
  settings: {
    telebirrNumber: '0952779456',
    telebirrName: 'Farhan',
    cbeAccount: '1000123456789',
    ebirrNumber: '0912345678',
    bankAccount: '1000234567890',
    cryptoAddress: '0x123...abc'
  } as Record<string, string>
};

let unsubscribes: (() => void)[] = [];

let currentListeningUid: string | null = null;
let currentListeningRole: string | null = null;

const startListening = (user: any) => {
  if (!user) {
    unsubscribes.forEach(unsub => unsub());
    unsubscribes = [];
    currentListeningUid = null;
    currentListeningRole = null;
    data = { 
      users: {}, 
      sessions: [], 
      depositRequests: [], 
      withdrawalRequests: [], 
      auditLogs: [],
      settings: {
        telebirrNumber: '0952779456',
        telebirrName: 'Farhan',
        cbeAccount: '1000123456789',
        ebirrNumber: '0912345678',
        bankAccount: '1000234567890',
        cryptoAddress: '0x123...abc'
      }
    };
    notifyListeners();
    return;
  }

  if (currentListeningUid === user.uid && currentListeningRole === user.role) {
    // Already listening with the correct parameters
    return;
  }

  // Clear previous listeners
  unsubscribes.forEach(unsub => unsub());
  unsubscribes = [];
  currentListeningUid = user.uid;
  currentListeningRole = user.role;

  const isAdmin = user.role === 'admin';

  try {
    if (isAdmin) {
      unsubscribes.push(onSnapshot(collection(db, 'users'), (snapshot) => {
        const newUsers: Record<string, any> = {};
        snapshot.forEach(doc => { newUsers[doc.id] = doc.data(); });
        data.users = newUsers;
        notifyListeners();
      }, (err) => console.error("Users sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'sessions'), (snapshot) => {
        data.sessions = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("Sessions sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'depositRequests'), (snapshot) => {
        data.depositRequests = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("Deposits sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'withdrawalRequests'), (snapshot) => {
        data.withdrawalRequests = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("Withdrawals sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'auditLogs'), (snapshot) => {
        data.auditLogs = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("AuditLogs sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'settings'), (snapshot) => {
        const newSettings: Record<string, string> = { ...data.settings };
        snapshot.forEach(doc => { newSettings[doc.id] = doc.data().value; });
        data.settings = newSettings;
        notifyListeners();
      }, (err) => console.error("Settings sync error:", err)));
    } else {
      // Regular user: only listen to their own data
      unsubscribes.push(onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          data.users = { [user.uid]: docSnap.data() };
          notifyListeners();
        }
      }, (err) => console.error("User sync error:", err)));

      unsubscribes.push(onSnapshot(collection(db, 'settings'), (snapshot) => {
        const newSettings: Record<string, string> = { ...data.settings };
        snapshot.forEach(doc => { newSettings[doc.id] = doc.data().value; });
        data.settings = newSettings;
        notifyListeners();
      }, (err) => console.error("Settings sync error:", err)));

      unsubscribes.push(onSnapshot(query(collection(db, 'sessions'), where('userId', '==', user.uid)), (snapshot) => {
        data.sessions = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("User sessions sync error:", err)));

      unsubscribes.push(onSnapshot(query(collection(db, 'depositRequests'), where('userId', '==', user.uid)), (snapshot) => {
        data.depositRequests = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("User deposits sync error:", err)));

      unsubscribes.push(onSnapshot(query(collection(db, 'withdrawalRequests'), where('userId', '==', user.uid)), (snapshot) => {
        data.withdrawalRequests = snapshot.docs.map(doc => doc.data());
        notifyListeners();
      }, (err) => console.error("User withdrawals sync error:", err)));
    }
  } catch (e) {
    console.error("Failed to start listening:", e);
  }
};

export const mockDb = {
  subscribe: (listener: Listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getUser: (uid: string) => data.users[uid] || null,
  addUser: async (userData: any) => {
    await setDoc(doc(db, 'users', userData.uid), userData);
  },
  setUser: async (uid: string, userData: any) => {
    await updateDoc(doc(db, 'users', uid), userData);
  },
  updateBalance: async (uid: string, amount: number, mode: 'real' | 'demo') => {
    const field = mode === 'real' ? 'balance' : 'demoBalance';
    await updateDoc(doc(db, 'users', uid), {
      [field]: increment(amount)
    });
  },
  deleteUser: async (uid: string) => {
    await deleteDoc(doc(db, 'users', uid));
  },
  getAllUsers: () => Object.values(data.users),
  addSession: async (session: any) => {
    await setDoc(doc(db, 'sessions', session.id), session);
  },
  getSessions: () => data.sessions,
  addDepositRequest: async (request: any) => {
    await setDoc(doc(db, 'depositRequests', request.id), request);
  },
  getDepositRequests: () => data.depositRequests,
  updateDepositStatus: async (id: string, status: 'approved' | 'rejected') => {
    const requestDoc = await getDoc(doc(db, 'depositRequests', id));
    if (!requestDoc.exists()) return;
    const request = requestDoc.data();
    
    if (request.status !== 'pending') return; // Already processed

    await updateDoc(doc(db, 'depositRequests', id), { status });
    
    if (status === 'approved') {
      const userDoc = await getDoc(doc(db, 'users', request.userId));
      if (userDoc.exists()) {
        const user = userDoc.data();
        await updateDoc(doc(db, 'users', request.userId), { 
          balance: (user.balance || 0) + request.amount, 
          hasDeposited: true 
        });
      }
    }
  },
  addWithdrawalRequest: async (request: any) => {
    const user = data.users[request.userId];
    if (!user || user.balance < request.amount) return false;

    // Deduct balance immediately
    await updateDoc(doc(db, 'users', request.userId), { balance: user.balance - request.amount });
    await setDoc(doc(db, 'withdrawalRequests', request.id), request);
    return true;
  },
  getWithdrawalRequests: () => data.withdrawalRequests,
  updateWithdrawalStatus: async (id: string, status: 'approved' | 'rejected') => {
    const requestDoc = await getDoc(doc(db, 'withdrawalRequests', id));
    if (!requestDoc.exists()) return;
    const request = requestDoc.data();

    if (request.status !== 'pending') return; // Already processed

    await updateDoc(doc(db, 'withdrawalRequests', id), { status });
    
    if (status === 'rejected') {
      const userDoc = await getDoc(doc(db, 'users', request.userId));
      if (userDoc.exists()) {
        const user = userDoc.data();
        // Refund balance if rejected
        await updateDoc(doc(db, 'users', request.userId), { 
          balance: (user.balance || 0) + request.amount 
        });
      }
    }
  },
  getSettings: () => data.settings,
  updateSetting: async (key: string, value: string) => {
    await setDoc(doc(db, 'settings', key), { value });
  },
  addAuditLog: async (action: string, details: string, adminUid: string) => {
    const id = Date.now().toString();
    await setDoc(doc(db, 'auditLogs', id), { id, action, details, adminId: adminUid, timestamp: new Date().toISOString() });
  },
  getAuditLogs: () => data.auditLogs,
  clear: async () => {
    console.warn("Clear DB not implemented for shared database");
  }
};

const authListeners: ((user: any) => void)[] = [];

export const mockAuth = {
  currentUser: null as any,
  onAuthStateChanged: (callback: (user: any) => void) => {
    authListeners.push(callback);
    let userUnsub: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (userUnsub) {
        userUnsub();
        userUnsub = null;
      }

      if (firebaseUser) {
        let wasExisting = false;
        userUnsub = onSnapshot(doc(db, 'users', firebaseUser.uid), (userDoc) => {
          if (userDoc.exists()) {
            wasExisting = true;
            const userData = userDoc.data();
            mockAuth.currentUser = userData;
            startListening(userData);
            callback(userData);
          } else {
            if (wasExisting) {
              // Document was deleted by admin, log out
              signOut(auth);
            } else {
              // New registration, document not created yet
              const userData = { uid: firebaseUser.uid, role: 'user' };
              mockAuth.currentUser = userData;
              startListening(userData);
              callback(userData);
            }
          }
        });
      } else {
        mockAuth.currentUser = null;
        startListening(null);
        callback(null);
      }
    });
    return () => {
      if (!authListeners) console.error('authListeners is undefined');
      const index = (authListeners || []).indexOf(callback);
      console.log('authListeners:', authListeners, 'callback:', callback, 'index:', index);
      if (index > -1) authListeners.splice(index, 1);
      if (userUnsub) userUnsub();
      unsubscribe();
    };
  },
  signIn: async (user: any) => {
    // This is handled by RegisterPage / LoginPage calling Firebase Auth directly
    // but we keep this for compatibility if needed.
    mockAuth.currentUser = user;
    authListeners.forEach(cb => cb(user));
  },
  signOut: async () => {
    await signOut(auth);
    mockAuth.currentUser = null;
    authListeners.forEach(cb => cb(null));
  }
};
