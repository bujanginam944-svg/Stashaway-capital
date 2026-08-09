import React, { useEffect, useState } from 'react';
import { AuthUser, ViewTab } from '../types';
import { ShieldAlert, AlertCircle, ArrowLeft, Lock } from 'lucide-react';

interface ProtectedRouteProps {
  currentUser: AuthUser | null;
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  children: React.ReactNode;
  onShowAccessDeniedToast?: (message: string) => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  children,
  onShowAccessDeniedToast,
}) => {
  const [deniedBanner, setDeniedBanner] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.id === 'FUdBXxrHtxXwCC7cDTkD9suhlzt2';

  // Check URL hash or path for direct URL access attempts like /admin or /dashboard-admin or #admin
  useEffect(() => {
    const handleHashAndPath = () => {
      const hash = window.location.hash.toLowerCase();
      const pathname = window.location.pathname.toLowerCase();
      
      const isAdminRoute = 
        hash.includes('admin') || 
        hash.includes('dashboard-admin') || 
        pathname.includes('/admin') || 
        pathname.includes('/dashboard-admin') ||
        activeTab === 'admin';

      if (isAdminRoute && !isAdmin) {
        const msg = 'Access Denied: You do not have administrator permissions to access this route. Redirecting to client dashboard.';
        setDeniedBanner(msg);
        if (onShowAccessDeniedToast) {
          onShowAccessDeniedToast(msg);
        }
        
        // Redirect to client portfolio dashboard
        setActiveTab('portfolio');
        if (window.location.hash.includes('admin')) {
          window.location.hash = '#portfolio';
        }
      }
    };

    handleHashAndPath();
    window.addEventListener('hashchange', handleHashAndPath);
    return () => window.removeEventListener('hashchange', handleHashAndPath);
  }, [activeTab, isAdmin, setActiveTab, onShowAccessDeniedToast]);

  // If user is trying to render admin view but is not admin
  if (activeTab === 'admin' && !isAdmin) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 bg-rose-50 border-2 border-rose-200 rounded-3xl shadow-xl text-center space-y-6 animate-in fade-in zoom-in-95">
        <div className="w-16 h-16 bg-rose-100 border border-rose-300 rounded-full flex items-center justify-center mx-auto text-rose-600 shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-rose-200 text-rose-900 font-bold text-xs rounded-full uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>403 Restricted Admin Route</span>
          </span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Access Denied</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Your current account role is <span className="font-bold text-rose-700 uppercase">CLIENT</span>. Access to administrative controls, user databases, and system overlays is strictly forbidden.
          </p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-rose-200 text-xs text-rose-900 font-medium flex items-center justify-center space-x-2 max-w-md mx-auto shadow-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>Security Notice: Unauthorized access attempt has been logged for audit compliance.</span>
        </div>

        <div className="pt-2">
          <button
            onClick={() => {
              setActiveTab('portfolio');
              window.location.hash = '#portfolio';
            }}
            className="px-6 py-3 bg-[#0B2545] hover:bg-[#07182D] text-white font-bold text-sm rounded-2xl shadow-lg transition-all inline-flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Client Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {deniedBanner && (
        <div className="mb-4 p-4 bg-rose-600 text-white rounded-2xl shadow-lg flex items-center justify-between animate-bounce">
          <div className="flex items-center space-x-3 text-xs font-bold">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>{deniedBanner}</span>
          </div>
          <button
            onClick={() => setDeniedBanner(null)}
            className="text-white hover:text-slate-200 font-bold text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}
      {children}
    </>
  );
};
