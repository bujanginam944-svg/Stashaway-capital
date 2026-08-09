import React, { useState, useEffect } from 'react';
import { CustomerAccountAdminView } from '../types';
import {
  X,
  DollarSign,
  ShieldCheck,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  Bot,
  UserCheck,
  FileText,
  Save,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Wallet,
  Building2,
  Lock,
} from 'lucide-react';

interface CustomerManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerAccountAdminView | null;
  onSaveCustomer: (updatedCustomer: CustomerAccountAdminView, auditNote?: string) => void;
  onUpdateCashBalance?: React.Dispatch<React.SetStateAction<number>>;
}

export const CustomerManageModal: React.FC<CustomerManageModalProps> = ({
  isOpen,
  onClose,
  customer,
  onSaveCustomer,
  onUpdateCashBalance,
}) => {
  const [name, setName] = useState(customer?.name || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [aum, setAum] = useState<number>(customer?.aum || 0);
  const [kycStatus, setKycStatus] = useState(customer?.kycStatus || 'VERIFIED');
  const [riskProfile, setRiskProfile] = useState(customer?.riskProfile || 'Quantitative Dynamic');
  const [activeBotsCount, setActiveBotsCount] = useState(customer?.activeBotsCount || 0);
  const [accountStatus, setAccountStatus] = useState(customer?.accountStatus || 'ACTIVE');

  // Quick Balance Adjustment tools
  const [adjustAmount, setAdjustAmount] = useState<string>('');
  const [adjustReason, setAdjustReason] = useState<string>('Administrative Deposit');
  const [adjustmentLogs, setAdjustmentLogs] = useState<
    { id: string; timestamp: string; type: 'CREDIT' | 'DEBIT' | 'SET'; amount: number; note: string }[]
  >([
    {
      id: 'LOG-101',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'CREDIT',
      amount: 25000,
      note: 'Institutional Wire Deposit Confirmed',
    },
  ]);

  const [activeTab, setActiveTab] = useState<'balance' | 'strategy' | 'compliance' | 'bots'>('balance');
  const [notification, setNotification] = useState<string>('');

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setEmail(customer.email);
      setAum(customer.aum);
      setKycStatus(customer.kycStatus);
      setRiskProfile(customer.riskProfile);
      setActiveBotsCount(customer.activeBotsCount);
      setAccountStatus(customer.accountStatus);
    }
  }, [customer]);

  if (!isOpen || !customer) return null;

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  // Balance Credit (+)
  const handleCreditBalance = (amountToCredit: number, noteOverride?: string) => {
    if (amountToCredit <= 0) return;
    const newAum = aum + amountToCredit;
    setAum(newAum);
    const note = noteOverride || adjustReason || 'Admin Credit';
    setAdjustmentLogs((prev) => [
      {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'CREDIT',
        amount: amountToCredit,
        note,
      },
      ...prev,
    ]);
    setAdjustAmount('');
    showToast(`✅ Credited $${amountToCredit.toLocaleString()} to ${customer.name}'s account`);

    // Sync with Alex Morgan customer cash balance if active
    if (customer.email === 'alex.morgan@stashawaycapital.com' && onUpdateCashBalance) {
      onUpdateCashBalance((prev) => prev + amountToCredit);
    }
  };

  // Balance Debit (-)
  const handleDebitBalance = (amountToDebit: number, noteOverride?: string) => {
    if (amountToDebit <= 0) return;
    const newAum = Math.max(0, aum - amountToDebit);
    setAum(newAum);
    const note = noteOverride || adjustReason || 'Admin Debit';
    setAdjustmentLogs((prev) => [
      {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'DEBIT',
        amount: amountToDebit,
        note,
      },
      ...prev,
    ]);
    setAdjustAmount('');
    showToast(`⚠️ Debited $${amountToDebit.toLocaleString()} from ${customer.name}'s account`);

    if (customer.email === 'alex.morgan@stashawaycapital.com' && onUpdateCashBalance) {
      onUpdateCashBalance((prev) => Math.max(0, prev - amountToDebit));
    }
  };

  const handleSetExactBalance = (exactVal: number) => {
    if (isNaN(exactVal) || exactVal < 0) return;
    const diff = exactVal - aum;
    setAum(exactVal);
    setAdjustmentLogs((prev) => [
      {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'SET',
        amount: exactVal,
        note: `Direct balance override (${diff >= 0 ? '+' : ''}$${diff.toLocaleString()})`,
      },
      ...prev,
    ]);
    showToast(`Set account balance to $${exactVal.toLocaleString()}`);

    if (customer.email === 'alex.morgan@stashawaycapital.com' && onUpdateCashBalance) {
      onUpdateCashBalance(exactVal);
    }
  };

  const handleSaveAll = () => {
    const updatedCustomer: CustomerAccountAdminView = {
      ...customer,
      name,
      email,
      aum,
      kycStatus,
      riskProfile,
      activeBotsCount,
      accountStatus,
    };

    onSaveCustomer(
      updatedCustomer,
      `Updated account ${customer.id} (${name}): AUM = $${aum.toLocaleString()}, KYC = ${kycStatus}, Status = ${accountStatus}`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-purple-800/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-purple-950 via-slate-900 to-slate-950 border-b border-purple-800/60 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-900/80 border border-purple-500/50 flex items-center justify-center text-purple-200 font-black text-xl shadow-lg">
              {customer.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white">{customer.name}</h2>
                <span className="bg-purple-950 text-purple-300 border border-purple-700 text-[10px] font-bold px-2 py-0.5 rounded font-mono">
                  {customer.id}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-0.5">
                {customer.email} • Joined {customer.joinedDate}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification Toast inside Modal */}
        {notification && (
          <div className="bg-purple-950/90 border-b border-purple-700 px-6 py-2 text-xs font-semibold text-purple-200 flex items-center space-x-2 animate-fadeIn">
            <RefreshCw className="w-4 h-4 text-purple-400 animate-spin" />
            <span>{notification}</span>
          </div>
        )}

        {/* Admin Navigation Tabs */}
        <div className="flex items-center space-x-1 px-6 pt-4 border-b border-slate-800 bg-slate-950/50 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('balance')}
            className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'balance'
                ? 'border-emerald-500 text-emerald-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Balance & Funds Tool</span>
          </button>

          <button
            onClick={() => setActiveTab('strategy')}
            className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'strategy'
                ? 'border-purple-500 text-purple-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Risk & Strategy</span>
          </button>

          <button
            onClick={() => setActiveTab('compliance')}
            className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'compliance'
                ? 'border-indigo-500 text-indigo-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>KYC & Account Status</span>
          </button>

          <button
            onClick={() => setActiveTab('bots')}
            className={`pb-3 px-4 flex items-center space-x-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'bots'
                ? 'border-cyan-500 text-cyan-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Quant Bots Allocation</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200 text-xs">
          {/* TAB 1: BALANCE & FUNDS TOOL */}
          {activeTab === 'balance' && (
            <div className="space-y-6">
              {/* Current Account Value Display */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-inner">
                <div>
                  <div className="text-slate-400 font-medium text-xs">Current Portfolio AUM / Account Balance</div>
                  <div className="text-3xl font-black text-white font-mono mt-1">
                    ${aum.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                  <p className="text-[11px] text-emerald-400 mt-1">
                    Tier-1 Custodial Wallet Synced • Live Liquidity Available
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleCreditBalance(10000, 'Admin $10,000 Deposit Credit')}
                    className="px-3 py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-emerald-300 font-bold rounded-xl transition-all flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+$10k Credit</span>
                  </button>

                  <button
                    onClick={() => handleCreditBalance(50000, 'Admin $50,000 Deposit Credit')}
                    className="px-3 py-2 bg-emerald-900 hover:bg-emerald-800 border border-emerald-600 text-emerald-200 font-bold rounded-xl transition-all flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+$50k Credit</span>
                  </button>

                  <button
                    onClick={() => handleDebitBalance(5000, 'Admin $5,000 Debit Fee')}
                    className="px-3 py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-300 font-bold rounded-xl transition-all flex items-center space-x-1"
                  >
                    <Minus className="w-3.5 h-3.5" />
                    <span>-$5k Debit</span>
                  </button>
                </div>
              </div>

              {/* Custom Credit/Debit Tool */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <h3 className="font-bold text-white text-xs flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span>Custom Deposit / Withdrawal Action</span>
                  </h3>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Dollar Amount ($USD)</label>
                      <input
                        type="number"
                        placeholder="e.g. 25000"
                        value={adjustAmount}
                        onChange={(e) => setAdjustAmount(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Reason / Reference Memo</label>
                      <input
                        type="text"
                        placeholder="Reason for adjustment..."
                        value={adjustReason}
                        onChange={(e) => setAdjustReason(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => {
                          const val = parseFloat(adjustAmount);
                          if (!isNaN(val)) handleCreditBalance(val);
                        }}
                        className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-1 shadow-lg shadow-emerald-900/30"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        <span>Credit Account</span>
                      </button>

                      <button
                        onClick={() => {
                          const val = parseFloat(adjustAmount);
                          if (!isNaN(val)) handleDebitBalance(val);
                        }}
                        className="py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-1 shadow-lg shadow-rose-900/30"
                      >
                        <ArrowDownRight className="w-4 h-4" />
                        <span>Debit Account</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Direct Set Balance Override */}
                <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white text-xs flex items-center space-x-2">
                      <Lock className="w-4 h-4 text-purple-400" />
                      <span>Direct Balance Override (Set Exact AUM)</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Overwrite the user's account total balance directly for administrative reconciliation.
                    </p>

                    <div className="mt-3">
                      <label className="block text-[11px] text-slate-400 mb-1">Exact New Target Balance ($)</label>
                      <input
                        type="number"
                        value={aum}
                        onChange={(e) => setAum(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-900 border border-purple-800/80 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none font-mono font-bold"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleSetExactBalance(aum)}
                    className="w-full py-2 bg-purple-900 hover:bg-purple-800 text-purple-200 border border-purple-600 font-bold rounded-xl transition-all mt-3"
                  >
                    Confirm Balance Override
                  </button>
                </div>
              </div>

              {/* Adjustment Activity Ledger */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-300 text-xs flex items-center justify-between">
                  <span>Recent Administrative Balance Ledger</span>
                  <span className="text-[10px] text-slate-500 font-mono">AUDIT TRAIL LOGS</span>
                </h4>

                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {adjustmentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-2.5 bg-slate-900 rounded-xl border border-slate-800/80 flex items-center justify-between font-mono text-[11px]"
                    >
                      <div className="flex items-center space-x-2">
                        {log.type === 'CREDIT' ? (
                          <span className="p-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                            +CREDIT
                          </span>
                        ) : log.type === 'DEBIT' ? (
                          <span className="p-1 rounded bg-rose-950 text-rose-400 border border-rose-800">
                            -DEBIT
                          </span>
                        ) : (
                          <span className="p-1 rounded bg-purple-950 text-purple-400 border border-purple-800">
                            SET
                          </span>
                        )}
                        <span className="text-slate-300 font-sans">{log.note}</span>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-white">
                          ${log.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] text-slate-500 block">{log.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RISK & STRATEGY */}
          {activeTab === 'strategy' && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-white text-xs flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-purple-400" />
                  <span>Target Quantitative Strategy & Risk Profile</span>
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Strategy Selection</label>
                  <select
                    value={riskProfile}
                    onChange={(e) => setRiskProfile(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="Quantitative Dynamic">Quantitative Dynamic (Multi-Factor Alpha)</option>
                    <option value="Aggressive Growth">Aggressive Growth (High Volatility Tech & Crypto)</option>
                    <option value="Moderate Balanced">Moderate Balanced (60/40 Equity Core)</option>
                    <option value="Capital Preservation">Capital Preservation (Low Risk Yield)</option>
                    <option value="Institutional Yield">Institutional Yield (Fixed Income Arbitrage)</option>
                  </select>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-slate-400 block font-semibold">Active Strategy Description:</span>
                  <p className="text-slate-300 text-xs">
                    {riskProfile === 'Quantitative Dynamic' &&
                      'Uses automated machine-learning momentum signals, mean reversion algorithms, and real-time market sentiment scanning.'}
                    {riskProfile === 'Aggressive Growth' &&
                      'Focuses on high-beta equity tech stocks and tier-1 cryptocurrency momentum strategies.'}
                    {riskProfile === 'Moderate Balanced' &&
                      'Maintains a steady asset allocation across equities, fixed income, and commodities with 2.5% drift rebalancing.'}
                    {riskProfile === 'Capital Preservation' &&
                      'Prioritizes principal protection via short-term Treasury ETFs and automated trailing stop-losses.'}
                    {riskProfile === 'Institutional Yield' &&
                      'Exploits yield curves and liquidity arbitrage with low volatility parameters.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KYC & COMPLIANCE */}
          {activeTab === 'compliance' && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-white text-xs flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span>Identity KYC Verification & Account Authorization Status</span>
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">KYC Document Status</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setKycStatus('VERIFIED')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        kycStatus === 'VERIFIED'
                          ? 'bg-emerald-950 text-emerald-200 border-emerald-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span>VERIFIED</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setKycStatus('PENDING')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        kycStatus === 'PENDING'
                          ? 'bg-amber-950 text-amber-200 border-amber-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                      <span>PENDING</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setKycStatus('ACTION_REQUIRED')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        kycStatus === 'ACTION_REQUIRED'
                          ? 'bg-rose-950 text-rose-200 border-rose-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <XCircle className="w-5 h-5 text-rose-400" />
                      <span>ACTION REQ</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="block text-xs font-medium text-slate-300 mb-2">Account Operational Status</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setAccountStatus('ACTIVE')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        accountStatus === 'ACTIVE'
                          ? 'bg-emerald-950 text-emerald-200 border-emerald-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <UserCheck className="w-5 h-5 text-emerald-400" />
                      <span>ACTIVE</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAccountStatus('UNDER_REVIEW')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        accountStatus === 'UNDER_REVIEW'
                          ? 'bg-amber-950 text-amber-200 border-amber-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <AlertTriangle className="w-5 h-5 text-amber-400" />
                      <span>REVIEW</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAccountStatus('SUSPENDED')}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all flex flex-col items-center space-y-1 ${
                        accountStatus === 'SUSPENDED'
                          ? 'bg-rose-950 text-rose-200 border-rose-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      <Lock className="w-5 h-5 text-rose-400" />
                      <span>SUSPENDED</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: QUANT BOTS */}
          {activeTab === 'bots' && (
            <div className="space-y-6">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
                <h3 className="font-bold text-white text-xs flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <span>Quantitative Trading Bot Instances Allocation</span>
                </h3>

                <div className="flex items-center justify-between p-4 bg-slate-900 rounded-2xl border border-slate-800">
                  <div>
                    <span className="text-slate-400 font-medium text-xs block">Active Trading Bots</span>
                    <span className="text-2xl font-black text-white font-mono">{activeBotsCount} Bots Assigned</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setActiveBotsCount((prev) => Math.max(0, prev - 1))}
                      className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center text-lg border border-slate-700"
                    >
                      -
                    </button>
                    <button
                      onClick={() => setActiveBotsCount((prev) => prev + 1)}
                      className="w-10 h-10 rounded-xl bg-cyan-900 hover:bg-cyan-800 text-cyan-200 font-bold flex items-center justify-center text-lg border border-cyan-600"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all"
          >
            Cancel
          </button>

          <button
            onClick={handleSaveAll}
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/30 transition-all flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save & Apply Account Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
