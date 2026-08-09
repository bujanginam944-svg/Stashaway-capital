import React, { useState } from 'react';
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
  X,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  Shield,
  UserPlus,
  ArrowRight,
  UserCheck,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser;
  onLogin: (user: AuthUser) => void;
  onRegisterCustomer?: (newCustomer: CustomerAccountAdminView) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onRegisterCustomer,
}) => {
  const [activeMode, setActiveMode] = useState<'login' | 'signup' | 'forgot'>('login');

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Sign up form state
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');

  if (!isOpen) return null;

  const handleSelectDemoCustomer = () => {
    setSuccessMessage('Logged in as Demo Account (Alex Morgan)');
    setTimeout(() => {
      onLogin(DEMO_CUSTOMER_USER);
      onClose();
      setSuccessMessage('');
    }, 500);
  };

  const handleCustomLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setAuthError('');
    setIsLoading(true);

    try {
      const user = await loginWithEmail(emailInput, passwordInput);
      setSuccessMessage(`Authenticated as ${user.email}`);
      setTimeout(() => {
        onLogin(user);
        onClose();
        setSuccessMessage('');
        setEmailInput('');
        setPasswordInput('');
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      console.warn('Firebase login error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setIsLoading(true);
    try {
      const user = await loginWithGoogle();
      setSuccessMessage(`Signed in with Google: ${user.email}`);
      setTimeout(() => {
        onLogin(user);
        onClose();
        setSuccessMessage('');
        setIsLoading(false);
      }, 500);
    } catch (err: any) {
      console.warn('Google Auth Error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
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

      setSuccessMessage(`Account created in Firebase! Welcome ${signUpName}.`);
      setTimeout(() => {
        onLogin(newUser);
        onClose();
        setSuccessMessage('');
        setSignUpName('');
        setSignUpEmail('');
        setSignUpPassword('');
        setIsLoading(false);
      }, 700);
    } catch (err: any) {
      console.warn('Firebase signup error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) {
      setAuthError('Please enter your email address.');
      return;
    }
    setAuthError('');
    setIsLoading(true);
    try {
      await resetPassword(emailInput);
      setSuccessMessage(`Password reset link sent to ${emailInput}. Please check your inbox.`);
      setIsLoading(false);
      setTimeout(() => {
        setActiveMode('login');
        setSuccessMessage('');
      }, 3500);
    } catch (err: any) {
      console.warn('Password reset error:', err);
      setAuthError(getAuthErrorMessage(err));
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl relative text-slate-800 border border-slate-100">
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/40 hover:bg-slate-800 transition-colors z-20"
        >
          <X className="w-4 h-4" />
        </button>

        {/* StashAway Header Bar */}
        <div className="bg-[#0B2341] py-6 px-8 text-center text-white relative">
          <h2 className="text-xl font-bold tracking-tight">Log in to StashAway</h2>
        </div>

        <div className="p-7 space-y-5 bg-white">
          {/* Mode Switcher: Sign In vs Create Account */}
          <div className="flex border-b border-slate-200 pb-3 text-xs font-semibold justify-between items-center text-slate-600">
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => {
                  setActiveMode('login');
                  setAuthError('');
                }}
                className={`pb-1 transition-colors ${
                  activeMode === 'login'
                    ? 'text-[#0B2341] border-b-2 border-[#2BB3A3] font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMode('signup');
                  setAuthError('');
                }}
                className={`pb-1 transition-colors ${
                  activeMode === 'signup'
                    ? 'text-[#0B2341] border-b-2 border-[#2BB3A3] font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            <button
              type="button"
              onClick={handleSelectDemoCustomer}
              className="text-[11px] text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200 font-bold transition-all flex items-center space-x-1"
            >
              <UserCheck className="w-3 h-3 text-emerald-600" />
              <span>Demo Login</span>
            </button>
          </div>

          {activeMode === 'login' ? (
            <>
              <form onSubmit={handleCustomLoginSubmit} className="space-y-4">
                {/* Email Address Input */}
                <div>
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                  />
                </div>

                {/* Forgot password link */}
                <div className="text-left">
                  <button
                    type="button"
                    onClick={() => setActiveMode('forgot')}
                    className="text-xs text-[#2BB3A3] hover:underline font-medium"
                  >
                    Forgot your password?
                  </button>
                </div>

                {authError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center space-x-2 animate-fadeIn font-medium">
                    <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {successMessage && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {/* StashAway Primary Teal Log In Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-[#2BB3A3] hover:bg-[#259B8E] text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-white" />
                      <span>Log In</span>
                    </>
                  )}
                </button>
              </form>

              {/* Alternative Google Login */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-all flex items-center justify-center space-x-2"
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
            </>
          ) : activeMode === 'signup' ? (
            /* CREATE ACCOUNT FORM */
            <form onSubmit={handleSignUpSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={signUpName}
                  onChange={(e) => setSignUpName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                />
              </div>

              <div>
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                />
              </div>

              <div>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (minimum 6 characters)"
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3] transition-all"
                />
              </div>

              {authError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center space-x-2 animate-fadeIn font-medium">
                  <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-[#2BB3A3] hover:bg-[#259B8E] text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Free Account</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* FORGOT PASSWORD FORM */
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your registered email address and we'll send you a link to reset your StashAway password via Firebase Auth.
              </p>
              <input
                type="email"
                required
                placeholder="Email address"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2BB3A3] focus:ring-1 focus:ring-[#2BB3A3]"
              />

              {authError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center space-x-2 animate-fadeIn font-medium">
                  <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs flex items-center space-x-2 animate-fadeIn font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-[#0B2341] text-white font-bold text-xs rounded-lg shadow-sm hover:bg-[#07182D] transition-all flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#2BB3A3]" />
                ) : (
                  <span>Send Reset Link</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveMode('login');
                  setAuthError('');
                  setSuccessMessage('');
                }}
                className="w-full text-xs text-slate-500 hover:text-slate-800 text-center block pt-1"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {/* StashAway Security Notice Box at Bottom */}
          <div className="bg-[#EDF5FD] border border-[#D0E3F7] p-3.5 rounded-xl text-slate-700 text-xs flex items-start space-x-3 mt-4">
            <div className="w-7 h-7 rounded-lg bg-[#2B73D9] flex items-center justify-center text-white flex-shrink-0 mt-0.5">
              <Shield className="w-4 h-4" />
            </div>
            <p className="text-[11px] leading-snug text-slate-600">
              Never share any of your login details with anyone. Always be aware of phishing attempts when asked for such details.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
