import React, { useState } from 'react';
import { StashAwayLogo } from './StashAwayLogo';
import { AuthUser, CustomerAccountAdminView } from '../types';
import { DEMO_CUSTOMER_USER } from '../data/mockData';
import {
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  resetPassword,
  getAuthErrorMessage,
} from '../lib/authService';
import {
  Lock,
  Mail,
  User,
  Shield,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  UserPlus,
  UserCheck,
} from 'lucide-react';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  onRegisterCustomer?: (newCustomer: CustomerAccountAdminView) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onRegisterCustomer }) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

  // Form states
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setAuthError('');
    setIsLoading(true);

    try {
      const user = await loginWithEmail(emailInput, passwordInput);
      setSuccessMsg(`Welcome back, ${user.name || user.email}!`);
      setTimeout(() => {
        onLogin(user);
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      console.warn('Firebase login error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setIsLoading(true);

    try {
      const user = await loginWithGoogle();
      setSuccessMsg(`Signed in with Google as ${user.email}`);
      setTimeout(() => {
        onLogin(user);
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      console.warn('Google Auth Error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpName || !signUpEmail || !signUpPassword) return;
    setAuthError('');
    setIsLoading(true);

    try {
      const newUser = await registerWithEmail(
        signUpEmail,
        signUpPassword,
        signUpName,
        'client'
      );

      const newAccount: CustomerAccountAdminView = {
        id: newUser.id,
        name: signUpName,
        email: signUpEmail,
        aum: 100000,
        kycStatus: 'VERIFIED',
        riskProfile: 'Quantitative Balanced',
        activeBotsCount: 1,
        accountStatus: 'ACTIVE',
        joinedDate: new Date().toISOString().split('T')[0],
      };

      if (onRegisterCustomer) {
        onRegisterCustomer(newAccount);
      }

      setSuccessMsg(`Account created successfully! Welcome to StashAway, ${signUpName}.`);
      setTimeout(() => {
        onLogin(newUser);
        setIsLoading(false);
      }, 600);
    } catch (err: any) {
      console.warn('Firebase signup error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!emailInput) {
      setAuthError('Please enter your email address in the field above first.');
      return;
    }
    setAuthError('');
    setIsLoading(true);
    try {
      await resetPassword(emailInput);
      setSuccessMsg(`Password reset link sent to ${emailInput}. Check your email.`);
      setIsLoading(false);
    } catch (err: any) {
      console.warn('Password reset error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF8F3] via-[#F3F7FE] to-[#E4F0FF] text-slate-900 flex flex-col justify-between font-sans selection:bg-[#2BB3A3] selection:text-white antialiased">
      {/* Top Header Bar */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <StashAwayLogo className="w-10 h-10 shadow-md rounded-xl" />
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-black text-slate-900 tracking-tight">StashAway Capital</span>
                <span className="bg-[#0B2545] text-white text-[10px] font-extrabold px-2 py-0.5 rounded border border-[#0B2545] uppercase tracking-widest shadow-xs">
                  PRO QUANT
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Institutional Wealth Management Platform</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-600 bg-slate-100/80 px-3 py-1.5 rounded-full border border-slate-200 font-medium">
            <Shield className="w-4 h-4 text-[#2BB3A3]" />
            <span>256-Bit TLS Encrypted • MAS Compliant Engine</span>
          </div>
        </div>
      </header>

      {/* Main Login Content Area */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-12 flex flex-col justify-center items-center">
        {/* Auth Form Card */}
        <div className="w-full bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0B2545] via-[#2BB3A3] to-emerald-500" />

            {/* Title */}
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Access Your Account</h2>
              <p className="text-xs text-slate-500 mt-1 font-medium">Please log in to access the StashAway Capital platform.</p>
            </div>

            {/* Mode Selector Tabs */}
            <div className="flex border-b border-slate-100 pb-3 text-xs font-bold justify-between items-center">
              <div className="flex space-x-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('login');
                    setAuthError('');
                  }}
                  className={`pb-1 transition-all ${
                    activeTab === 'login'
                      ? 'text-[#0B2545] border-b-2 border-[#2BB3A3] font-black text-sm'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('signup');
                    setAuthError('');
                  }}
                  className={`pb-1 transition-all ${
                    activeTab === 'signup'
                      ? 'text-[#0B2545] border-b-2 border-[#2BB3A3] font-black text-sm'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </div>

            {/* SIGN IN FORM */}
            {activeTab === 'login' ? (
              <form onSubmit={handleCustomLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[11px] font-bold text-[#2BB3A3] hover:text-[#1e8377] transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                    />
                  </div>
                </div>

                {authError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2 animate-fadeIn font-medium">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 bg-[#0B2545] hover:bg-[#07182D] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#2BB3A3]" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-[#2BB3A3]" />
                      <span>Log In to Platform</span>
                    </>
                  )}
                </button>

                {/* Google Auth Button */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </div>
              </form>
            ) : (
              /* CREATE ACCOUNT FORM */
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="Alex Morgan"
                      value={signUpName}
                      onChange={(e) => setSignUpName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      placeholder="alex.m@example.com"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Min. 6 characters"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                    />
                  </div>
                </div>

                {authError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center space-x-2 animate-fadeIn font-medium">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 bg-[#0B2545] hover:bg-[#07182D] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#2BB3A3]" />
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 text-[#2BB3A3]" />
                      <span>Create Free Account</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/70 py-6 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 StashAway Capital Pte. Ltd. All rights reserved.</p>
          <div className="flex space-x-6 text-slate-500 font-medium">
            <span className="hover:text-slate-900 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-900 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-slate-900 cursor-pointer transition-colors">Security & Compliance</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
