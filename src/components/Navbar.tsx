import React from 'react';
import { StashAwayLogo } from './StashAwayLogo';
import {
  PieChart,
  TrendingUp,
  Receipt,
  ShieldCheck,
  User,
  RefreshCw,
  Lock,
  Unlock,
  Sparkles,
  LogOut,
  UserCheck,
  Sliders,
  AlertOctagon,
} from 'lucide-react';
import { ViewTab, AuthUser, UserRole } from '../types';

interface NavbarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  vaultLocked: boolean;
  setVaultLocked: React.Dispatch<React.SetStateAction<boolean>>;
  isSyncing: boolean;
  triggerManualSync: () => void;
  onOpenAiAdvisor: () => void;
  paperTrading: boolean;
  setPaperTrading: React.Dispatch<React.SetStateAction<boolean>>;
  currentUser: AuthUser | null;
  onOpenAuthModal: (role?: UserRole) => void;
  onLogout?: () => void;
  systemMaintenance?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  vaultLocked,
  setVaultLocked,
  isSyncing,
  triggerManualSync,
  onOpenAiAdvisor,
  paperTrading,
  setPaperTrading,
  currentUser,
  onOpenAuthModal,
  onLogout,
  systemMaintenance = false,
}) => {
  const isAdmin = currentUser?.role === 'admin' || currentUser?.id === 'FUdBXxrHtxXwCC7cDTkD9suhlzt2';

  const tabs: { id: ViewTab; label: string; icon: React.ReactNode }[] = [
    ...(isAdmin ? [{ id: 'admin' as ViewTab, label: 'Admin Dashboard', icon: <Sliders className="w-4 h-4 text-amber-500" /> }] : []),
    { id: 'portfolio', label: 'Portfolio', icon: <PieChart className="w-4 h-4" /> },
    { id: 'analytics', label: 'Real-Time Analytics', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'tax', label: 'Tax Reporting', icon: <Receipt className="w-4 h-4" /> },
    { id: 'security', label: 'MFA & Security', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'profile', label: 'User Profile', icon: <User className="w-4 h-4" /> },
    { id: 'sync', label: 'Platform Sync', icon: <RefreshCw className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 text-slate-900 shadow-sm">
      {/* System Maintenance Alert Banner */}
      {systemMaintenance && (
        <div className="bg-rose-600 text-white px-4 py-1.5 text-xs text-center font-bold flex items-center justify-center space-x-2 animate-pulse">
          <AlertOctagon className="w-4 h-4" />
          <span>SYSTEM MAINTENANCE MODE: Read-Only System Controls Active</span>
        </div>
      )}

      {/* Top Banner Status Bar */}
      <div className="bg-slate-50 px-4 py-1.5 text-xs border-b border-slate-200 flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-700 font-medium">Real-Time Market Data: Active</span>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-slate-500 border-l border-slate-200 pl-3">
            <span>Mode:</span>
            <button
              onClick={() => setPaperTrading(!paperTrading)}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase transition-colors ${
                paperTrading
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              }`}
            >
              {paperTrading ? 'Paper Trading' : 'Live Trading'}
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Sync Status Button */}
          <button
            id="navbar-sync-btn"
            onClick={triggerManualSync}
            disabled={isSyncing}
            className="flex items-center space-x-1.5 text-slate-500 hover:text-slate-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-indigo-600' : ''}`} />
            <span className="hidden sm:inline font-mono text-[11px]">
              {isSyncing ? 'Syncing...' : 'Synced 0s ago'}
            </span>
          </button>

          {/* Vault Lock State Toggle */}
          <button
            id="navbar-vault-lock-btn"
            onClick={() => setVaultLocked(!vaultLocked)}
            className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
              vaultLocked
                ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            {vaultLocked ? <Lock className="w-3 h-3 text-rose-600" /> : <Unlock className="w-3 h-3 text-emerald-600" />}
            <span>{vaultLocked ? 'Vault Encrypted' : 'Vault Unlocked'}</span>
          </button>

          {/* AI Quant Button */}
          <button
            id="navbar-ai-advisor-btn"
            onClick={onOpenAiAdvisor}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-sm transition-all"
          >
            <Sparkles className="w-3 h-3" />
            <span>AI Quant</span>
          </button>

          {/* User Account / Log Out Control */}
          {currentUser ? (
            <div className="flex items-center space-x-2 border-l border-slate-200 pl-3">
              <div className="flex items-center space-x-2">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-6 h-6 rounded-full object-cover border border-slate-300"
                />
                <span className="hidden md:inline text-xs font-bold text-slate-800">
                  {currentUser.name}
                </span>
                {currentUser.role === 'admin' && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-300">
                    ADMIN
                  </span>
                )}
              </div>

              <button
                id="navbar-logout-btn"
                onClick={onLogout}
                className="flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 transition-all"
                title="Log Out of StashAway Capital"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </div>
          ) : (
            <button
              id="navbar-login-btn"
              onClick={() => onOpenAuthModal()}
              className="flex items-center space-x-1.5 px-3.5 py-1 rounded-full text-xs font-bold bg-[#0B2545] hover:bg-[#07182D] text-white shadow-sm transition-all"
              title="Log in to StashAway"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#2BB3A3]" />
              <span>Log In</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Brand & Tab Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <StashAwayLogo className="w-10 h-10 shadow-sm rounded-xl" />
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">StashAway Capital</h1>
              <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded border border-emerald-200">
                PRO QUANT
              </span>
            </div>
            <p className="text-xs text-slate-500">Institutional Algorithmic Wealth & Analytics</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`group flex items-center space-x-2 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#0B2545] text-white shadow-sm ring-1 ring-slate-800/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/90'
                }`}
              >
                <span className={isActive ? 'text-[#2BB3A3]' : 'text-slate-400 group-hover:text-slate-600'}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
