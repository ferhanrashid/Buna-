import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, Lock, User, CheckCircle2, ArrowRight, Eye, EyeOff, ShieldCheck, 
  KeyRound, ShieldAlert, Mail, MessageSquare, Share2, ChevronLeft, X,
  Globe, ChevronDown
} from 'lucide-react';
import { mockAuth, mockDb } from '../mockDb';

export default function Auth({ onAuthSuccess, initialMode = 'login', onClose }: { onAuthSuccess: (user: any) => void, initialMode?: 'login' | 'register', onClose: () => void }) {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [authMethod, setAuthMethod] = useState<'phone' | 'email' | 'social'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpTimer > 0) {
      interval = setInterval(() => setOtpTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const handleSendCode = () => {
    if (!phoneNumber) {
      setError('Please enter your phone number first.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      let randomOtp;
      do {
        randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
      } while (randomOtp === generatedOtp);
      
      setGeneratedOtp(randomOtp);
      setOtpSent(true);
      setOtpTimer(60);
      setOtpCode(['', '', '', '', '', '']);
      setLoading(false);
      alert(`Your OTP Code is: ${randomOtp}`);
    }, 1000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Manual validation
    if (authMethod === 'phone' && !phoneNumber) {
      setError('Please enter your phone number.');
      return;
    }
    if (authMethod === 'email' && !identifier) {
      setError('Please enter your email address.');
      return;
    }
    if (authMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isLogin && authMethod === 'phone' && (!otpSent || otpCode.some(d => d === ''))) {
      setError('Please verify your phone number with OTP.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);

    try {
      if (!isLogin && authMethod === 'phone' && otpCode.join('') !== generatedOtp) {
        setError('Invalid OTP code.');
        setLoading(false);
        return;
      }
      
      let authIdentifier = (authMethod === 'phone') ? phoneNumber : identifier;
      
      // Normalize phone numbers: remove spaces, dashes, and handle +251
      if (authMethod === 'phone') {
        authIdentifier = authIdentifier.replace(/[\s-]/g, '');
        if (authIdentifier.startsWith('+251')) {
          authIdentifier = authIdentifier.slice(1);
        } else if (authIdentifier.startsWith('0')) {
          authIdentifier = '251' + authIdentifier.slice(1);
        }
      }
      
      if (isLogin) {
        // Standard login logic
        const profile = mockDb.getUser(authIdentifier);
        if (profile && profile.password === password) {
          if (profile.status === 'pending') {
            setError('Account pending admin approval.');
            setLoading(false);
            return;
          }
          const user = { uid: profile.uid, email: profile.email, displayName: profile.displayName, role: profile.role };
          mockAuth.signIn(user);
          onAuthSuccess(user);
        } else {
          setError('Invalid credentials.');
        }
      } else {
        // Registration logic
        const existing = mockDb.getUser(authIdentifier);
        if (existing) {
          setError('Account already exists.');
          setLoading(false);
          return;
        }

        const newUser = {
          uid: authIdentifier,
          email: authMethod === 'email' ? authIdentifier : undefined,
          phoneNumber: authMethod === 'phone' ? authIdentifier : undefined,
          password,
          displayName: `User ${authIdentifier.slice(-4)}`,
          role: 'user',
          balance: 0,
          demoBalance: 10000,
          status: 'approved', // Auto-approve for demo purposes
          hasDeposited: false,
          createdAt: new Date().toISOString()
        };
        mockDb.setUser(authIdentifier, newUser);
        const user = { uid: newUser.uid, email: newUser.email, displayName: newUser.displayName, role: newUser.role };
        mockAuth.signIn(user);
        onAuthSuccess(user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const LOGIN_TABS = [
    { id: 'email', name: 'By email', icon: <Mail className="w-5 h-5" /> },
    { id: 'phone', name: 'By phone', icon: <Phone className="w-5 h-5" /> },
    { id: 'social', name: 'Social networks', icon: <Share2 className="w-5 h-5" /> },
  ];

  const REGISTER_TABS = [
    { id: 'phone', name: 'By phone', icon: <Phone className="w-5 h-5" /> },
    { id: 'email', name: 'By e-mail', icon: <Mail className="w-5 h-5" /> },
    { id: 'social', name: 'Socials', icon: <Share2 className="w-5 h-5" /> },
  ];

  const currentTabs = isLogin ? LOGIN_TABS : REGISTER_TABS;

  return (
    <div className="bg-[#f4f4f4] min-h-screen flex flex-col font-sans">
      {/* Header */}
      <div className="bg-[#111] px-4 py-4 flex items-center gap-4">
        <button onClick={onClose} className="p-2 bg-[#2b2b2b] rounded-md">
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <h2 className="text-white font-black uppercase tracking-widest text-lg">
          {isLogin ? 'LOG IN' : 'REGISTRATION'}
        </h2>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 bg-white border-b border-gray-200">
        {currentTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setAuthMethod(tab.id as any)}
            className={`flex flex-col items-center gap-1 py-3 transition-colors relative ${
              authMethod === tab.id ? 'text-black' : 'text-gray-400'
            }`}
          >
            <div className={`p-2 rounded-lg ${authMethod === tab.id ? 'bg-[#2b2b2b] text-white' : 'bg-transparent'}`}>
              {tab.icon}
            </div>
            <span className="text-[10px] font-bold text-center leading-tight px-1">{tab.name}</span>
            {authMethod === tab.id && (
              <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-1 bg-accent" />
            )}
          </button>
        ))}
      </div>

      <div className="p-4 flex-1">
        <form onSubmit={handleAuth} className="space-y-4">
          {/* Phone Input Style */}
          {authMethod === 'phone' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="bg-white border border-gray-200 rounded-lg px-3 py-3 flex items-center gap-2 shadow-sm min-w-[100px]">
                  <img src="https://flagcdn.com/w20/et.png" alt="ET" className="w-5" />
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-bold text-gray-400">Code</span>
                  <span className="text-sm font-bold">+251</span>
                </div>
                <div className="flex-1 bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
                  <input
                    type="tel"
                    placeholder="09XXXXXXXX"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-transparent outline-none text-sm font-medium text-black"
                  />
                </div>
              </div>
              
              {!isLogin && (
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Sending method</label>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-black">OTP</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* OTP Input for Phone Registration */}
          {!isLogin && authMethod === 'phone' && (
            <div className="space-y-4">
              {otpSent && (
                <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 font-bold text-sm">
                  Your OTP is: {generatedOtp}
                </div>
              )}
              {otpSent && (
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
                  <div className="flex justify-between gap-2">
                    {otpCode.map((digit, index) => (
                      <input
                        key={index}
                        id={`otp-${index}`}
                        type="text"
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="w-10 h-12 border border-gray-300 rounded-lg text-center text-lg font-bold text-black outline-none focus:border-accent focus:ring-2 focus:ring-accent/50"
                        maxLength={1}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {!otpSent ? (
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={loading}
                  className="w-full bg-[#2b2b2b] text-white font-black py-4 rounded-lg uppercase tracking-widest text-sm shadow-md active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'SEND OTP'
                  )}
                </button>
              ) : (
                <div className="text-center space-y-2">
                  <button 
                    type="button"
                    onClick={handleSendCode}
                    disabled={otpTimer > 0}
                    className="text-xs font-bold text-gray-400 underline disabled:text-gray-300"
                  >
                    {otpTimer > 0 ? `Resend code in ${otpTimer}s` : 'Resend code'}
                  </button>
                  <div>
                    <button 
                      type="button"
                      onClick={() => { setOtpSent(false); setOtpTimer(0); }}
                      className="text-xs font-bold text-gray-400 underline"
                    >
                      Change phone number
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Email Input Style */}
          {authMethod === 'email' && (
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm">
              <input
                type="email"
                placeholder="Email address"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full bg-transparent outline-none text-sm font-medium text-black"
              />
            </div>
          )}

          {/* Password Input */}
          {(authMethod === 'email' || authMethod === 'phone') && (
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 shadow-sm relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password*"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent outline-none text-sm font-medium pr-10 text-black"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          )}

          {isLogin && (
            <div className="flex items-center justify-end px-1">
              <button type="button" className="text-sm font-bold text-accent underline">
                Forgot your password?
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-xs font-bold">
              <ShieldAlert className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent text-black font-black py-4 rounded-lg uppercase tracking-widest text-sm shadow-md active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              isLogin ? 'LOG IN' : 'REGISTER'
            )}
          </button>

          <div className="text-center pt-4">
            <p className="text-sm font-bold text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setAuthMethod('phone');
                  setError('');
                  setOtpSent(false);
                  setOtpCode(['', '', '', '', '', '']);
                  setGeneratedOtp('');
                  setOtpTimer(0);
                }}
                className="text-accent font-black underline"
              >
                {isLogin ? 'Register' : 'Log in'}
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
