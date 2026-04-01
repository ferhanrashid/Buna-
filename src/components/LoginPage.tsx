import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { mockDb } from '../mockDb';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export default function LoginPage({ onLoginSuccess, onGoToRegister, onBack }: { onLoginSuccess: (user: any) => void, onGoToRegister: () => void, onBack: () => void }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const isEmail = phone.includes('@');
    const email = isEmail ? phone : `+251${phone.startsWith('0') ? phone.slice(1) : phone}@bunagames.com`;
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      let user = mockDb.getUser(userCredential.user.uid);
      
      if (!user) {
        const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
        if (userDoc.exists()) {
          user = userDoc.data();
        }
      }

      if (user) {
        onLoginSuccess(user);
      } else {
        // If auth succeeds but document is missing, the account was deleted by admin
        throw new Error('Account has been deleted or disabled.');
      }
    } catch (err: any) {
      console.error("Login error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is not enabled in the Firebase Console. Please enable it under Authentication > Sign-in method.');
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError('Invalid phone/email or password. If you haven\'t registered yet, please create an account.');
      } else {
        setError(err.message === 'Account has been deleted or disabled.' ? err.message : 'Invalid phone number or password.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#003b32] flex flex-col font-sans text-white overflow-x-hidden">
      {/* Header */}
      <div className="p-4 flex items-center gap-4">
        <button onClick={onBack} className="p-1">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold">Login</h1>
      </div>

      {/* Logo/Branding Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-2 mb-12"
        >
          <div className="flex items-center gap-1">
            <span className="text-[#fcd116] font-black italic text-4xl leading-none tracking-tighter drop-shadow-lg">BUNA</span>
            <span className="text-white font-black italic text-4xl leading-none tracking-tighter drop-shadow-lg">GAMES</span>
          </div>
          <span className="text-[#00ff5e] text-[10px] font-black uppercase tracking-[0.4em] mt-1">The Buna Way To Win</span>
        </motion.div>

        {/* Form Card */}
        <div className="w-full bg-[#f0f0f0] rounded-3xl p-6 text-black shadow-2xl">
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Phone/Email Input */}
            <div className="bg-white rounded-lg border border-gray-300 flex items-center px-4 py-3 shadow-sm focus-within:border-[#00a859] transition-colors">
              {!phone.includes('@') && (
                <span className="font-bold text-black mr-2">+251</span>
              )}
              <input 
                type="text" 
                placeholder="Phone or Email" 
                className="flex-1 outline-none font-medium text-gray-800"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes('@')) {
                    setPhone(val);
                  } else {
                    let numeric = val.replace(/\D/g, '');
                    if (numeric.startsWith('0')) numeric = numeric.slice(1);
                    setPhone(numeric.slice(0, 9));
                  }
                }}
              />
            </div>

            {/* Password Input */}
            <div className="bg-white rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus-within:border-[#00a859] transition-colors relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="Password" 
                className="w-full outline-none font-medium text-gray-800 pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {error && (
              <p className="text-red-500 text-xs font-bold text-center">{error}</p>
            )}

            {/* Login Button */}
            <button 
              type="submit"
              className="w-full py-4 rounded-lg bg-[#00a859] text-white font-black text-lg uppercase tracking-widest shadow-[0_4px_15px_rgba(0,168,89,0.4)] active:scale-[0.98] transition-all duration-300"
            >
              LOG IN
            </button>

            {/* Register Link */}
            <div className="text-center pt-2">
              <p className="text-sm font-medium text-gray-600">
                Don't have an account?{' '}
                <button 
                  type="button"
                  onClick={onGoToRegister} 
                  className="text-black font-black underline uppercase tracking-widest hover:text-[#00a859] transition-colors"
                >
                  REGISTER
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
