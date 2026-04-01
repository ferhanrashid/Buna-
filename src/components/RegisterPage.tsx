import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import { mockDb } from '../mockDb';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';

export default function RegisterPage({ onRegisterSuccess, onGoToLogin, onBack }: { onRegisterSuccess: (user: any) => void, onGoToLogin: () => void, onBack: () => void }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rePassword, setRePassword] = useState('');
  const [agree, setAgree] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  const isEmail = phone.includes('@');
  const isPhoneValid = !isEmail && (phone.length === 9 || (phone.length === 10 && phone.startsWith('0'))) && /^[0-9]+$/.test(phone);
  const isEmailValid = isEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(phone);
  const isPasswordValid = password.length >= 6;
  const passwordsMatch = password === rePassword && password !== '';
  const isFormValid = (isPhoneValid || isEmailValid) && isPasswordValid && passwordsMatch && agree;

  const handleNext = async () => {
    if (isFormValid) {
      const cleanPhone = phone.startsWith('0') ? phone.slice(1) : phone;
      const fullPhone = isEmail ? null : `+251${cleanPhone}`;
      const email = isEmail ? phone : `${fullPhone}@royalbet.com`;
      
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        const isAdminPhone = !isEmail && (cleanPhone === '911223344' || cleanPhone === '952779456');
        const isAdminEmail = isEmail && (phone === 'mamofar925@gmail.com' || phone === 'farrerashid09@gmail.com');
        const isAdmin = isAdminPhone || isAdminEmail;

        const user = {
          uid: firebaseUser.uid,
          phoneNumber: fullPhone || 'N/A',
          password: password,
          displayName: isAdmin ? 'System Admin' : (isEmail ? phone.split('@')[0] : `User ${cleanPhone.slice(-4)}`),
          role: isAdmin ? 'admin' as const : 'user' as const,
          balance: isAdmin ? 999999 : 0,
          demoBalance: 10000,
          status: 'approved' as const,
          hasDeposited: isAdmin,
          createdAt: new Date().toISOString()
        };
        
        await mockDb.addUser(user);
        onRegisterSuccess(user);
      } catch (err: any) {
        console.error("Registration error:", err);
        if (err.code === 'auth/operation-not-allowed') {
          setError('Email/Password sign-in is not enabled in the Firebase Console. Please enable it under Authentication > Sign-in method.');
        } else if (err.code === 'auth/email-already-in-use') {
          setError('User with this phone number already exists.');
        } else {
          setError(err.message || 'Failed to register.');
        }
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
        <h1 className="text-xl font-bold">Register</h1>
      </div>

      {/* Banner */}
      <div className="w-full px-4 mb-6">
        <div className="rounded-lg overflow-hidden shadow-lg border border-white/10 relative h-32">
          <img 
            src="https://images.unsplash.com/photo-1569154941061-e231b4725ef1?w=800&q=80" 
            alt="Promo Banner" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/90 to-orange-500/90 p-4 flex justify-between items-center">
            <div className="text-white">
              <p className="text-sm font-bold uppercase leading-tight">Deposit 50ETB</p>
              <p className="text-xl font-black italic leading-tight">AND GET 10 FREE SPINS</p>
            </div>
            <div className="bg-yellow-400 text-black font-black px-3 py-1 rounded italic text-sm shadow-md">
              SOCCER 13
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="px-8 mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-[15px] left-0 right-0 h-0.5 bg-white/20 z-0" />
          <div 
            className="absolute top-[15px] left-0 h-0.5 bg-white z-0 transition-all duration-500" 
            style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }} 
          />
          
          {[1, 2, 3].map((s) => (
            <div key={s} className="relative z-10 flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors ${
                s <= step ? 'bg-[#003b32] border-white text-white' : 'bg-[#003b32] border-white/20 text-white/40'
              }`}>
                {s < step ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-tighter ${s <= step ? 'text-white' : 'text-white/40'}`}>
                {s === 1 ? 'Register' : s === 2 ? 'Verification' : 'Congrats'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Card */}
      <div className="flex-1 bg-[#f0f0f0] rounded-t-[32px] p-6 text-black shadow-2xl">
        <div className="space-y-4">
          {error && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg text-sm font-bold text-center">
              {error}
            </div>
          )}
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
          <div className="bg-white rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus-within:border-[#00a859] transition-colors">
            <input 
              type="password" 
              placeholder="Password" 
              className="w-full outline-none font-medium text-gray-800"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Re-type Password Input */}
          <div className="bg-white rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus-within:border-[#00a859] transition-colors">
            <input 
              type="password" 
              placeholder="Re-Type Password" 
              className="w-full outline-none font-medium text-gray-800"
              value={rePassword}
              onChange={(e) => setRePassword(e.target.value)}
            />
          </div>

          {/* Terms Checkbox */}
          <div className="flex items-center gap-3 py-2">
            <div className="relative flex items-center">
              <input 
                type="checkbox" 
                id="terms" 
                className="w-6 h-6 rounded border-gray-300 text-[#00a859] focus:ring-[#00a859] transition-all cursor-pointer"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />
            </div>
            <label htmlFor="terms" className="text-sm font-medium text-gray-600 cursor-pointer">
              Agree with <span className="underline font-bold text-black">Terms and Conditions</span>
            </label>
          </div>

          {/* Next Button */}
          <button 
            onClick={handleNext}
            disabled={!isFormValid}
            className={`w-full py-4 rounded-lg font-black text-lg uppercase tracking-widest transition-all duration-300 ${
              isFormValid 
                ? 'bg-[#00a859] text-white shadow-[0_4px_15px_rgba(0,168,89,0.4)] active:scale-[0.98]' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            NEXT
          </button>

          {/* Login Link */}
          <div className="text-right pt-2">
            <button onClick={onGoToLogin} className="text-sm font-black underline uppercase tracking-widest text-black hover:text-[#00a859] transition-colors">
              LOGIN
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
