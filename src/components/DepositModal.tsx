import React, { useState } from 'react';
import {
  DollarSign,
  Building2,
  QrCode,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  X,
  Lock,
  Sparkles,
  ShieldCheck,
  Zap,
  Info,
  Check,
} from 'lucide-react';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  cashBalance: number;
  onUpdateCashBalance: (newBalance: number) => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  cashBalance,
  onUpdateCashBalance,
}) => {
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [method, setMethod] = useState<'ach' | 'wire' | 'crypto' | 'card'>('ach');
  const [amountInput, setAmountInput] = useState<string>('5000');
  const [selectedAccount, setSelectedAccount] = useState<string>('Chase Checking (•••• 4821)');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [successReceipt, setSuccessReceipt] = useState<{
    type: 'deposit' | 'withdraw';
    amount: number;
    method: string;
    account: string;
    txId: string;
    newBalance: number;
  } | null>(null);

  if (!isOpen) return null;

  const quickAmounts = [1000, 5000, 10000, 25000, 50000];

  const handleQuickAmountClick = (val: number) => {
    setAmountInput(val.toString());
  };

  const parsedAmount = parseFloat(amountInput) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;

    if (mode === 'withdraw' && parsedAmount > cashBalance) {
      alert(`Insufficient cash balance ($${cashBalance.toLocaleString()}) for withdrawal.`);
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const newBal = mode === 'deposit' ? cashBalance + parsedAmount : cashBalance - parsedAmount;
      onUpdateCashBalance(newBal);

      const txId = `TX-${Math.floor(100000 + Math.random() * 900000)}`;
      let methodName = 'ACH Bank Transfer';
      if (method === 'wire') methodName = 'Instant Fedwire';
      if (method === 'crypto') methodName = 'USDC / Solana On-Chain';
      if (method === 'card') methodName = 'Instant Debit Card';

      setSuccessReceipt({
        type: mode,
        amount: parsedAmount,
        method: methodName,
        account: selectedAccount,
        txId,
        newBalance: newBal,
      });

      setIsProcessing(false);
    }, 1200);
  };

  const resetModal = () => {
    setSuccessReceipt(null);
    setAmountInput('5000');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative text-slate-100 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-950/80 border border-emerald-700/60 rounded-2xl text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Cash Balance Gateway</h2>
              <p className="text-xs text-slate-400">
                Deposit or Withdraw Funds • Instant Buying Power
              </p>
            </div>
          </div>
          <button
            onClick={resetModal}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Available Balance Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-6 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current Available Cash
            </span>
            <div className="text-xl font-black text-white">
              ${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center space-x-1">
              <Zap className="w-3 h-3" />
              <span>4.85% APY Yield Active</span>
            </span>
            <p className="text-[10px] text-slate-400 mt-1">SIP-Insured Vault</p>
          </div>
        </div>

        {successReceipt ? (
          /* Receipt Screen */
          <div className="p-6 space-y-6 text-center animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-950/80 border-2 border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-900/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white">
                {successReceipt.type === 'deposit' ? 'Deposit Completed!' : 'Withdrawal Initiated!'}
              </h3>
              <p className="text-xs text-slate-400">
                {successReceipt.type === 'deposit'
                  ? 'Your funds have been credited to your available buying power.'
                  : 'Your cash transfer has been scheduled to your bank account.'}
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs space-y-3 text-left">
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Transaction ID</span>
                <span className="font-mono text-white font-bold">{successReceipt.txId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Amount</span>
                <span className="font-bold text-emerald-400">
                  {successReceipt.type === 'deposit' ? '+' : '-'}${successReceipt.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Payment Method</span>
                <span className="text-slate-200 font-semibold">{successReceipt.method}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/80 pb-2">
                <span className="text-slate-400">Account</span>
                <span className="text-slate-200">{successReceipt.account}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400 font-semibold">New Cash Balance</span>
                <span className="font-extrabold text-white text-sm">
                  ${successReceipt.newBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <button
              onClick={resetModal}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 transition-all"
            >
              Done & Return to Dashboard
            </button>
          </div>
        ) : (
          /* Form Screen */
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Mode Switcher: Deposit vs Withdraw */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-2xl border border-slate-800">
              <button
                type="button"
                onClick={() => setMode('deposit')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  mode === 'deposit'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Deposit Cash</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('withdraw')}
                className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                  mode === 'withdraw'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Withdraw Cash</span>
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Select Funding Method
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod('ach')}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    method === 'ach'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 mb-2 text-emerald-400" />
                  <div>
                    <div className="text-xs font-bold">ACH Bank</div>
                    <div className="text-[10px] text-slate-500">Free • 1-2 Days</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('wire')}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    method === 'wire'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <Zap className="w-4 h-4 mb-2 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold">Fedwire</div>
                    <div className="text-[10px] text-slate-500">Same Day</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('crypto')}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    method === 'crypto'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <QrCode className="w-4 h-4 mb-2 text-indigo-400" />
                  <div>
                    <div className="text-xs font-bold">Crypto / USDC</div>
                    <div className="text-[10px] text-slate-500">Instant Web3</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('card')}
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    method === 'card'
                      ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mb-2 text-purple-400" />
                  <div>
                    <div className="text-xs font-bold">Debit / Card</div>
                    <div className="text-[10px] text-slate-500">Instant Credit</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Linked Account Selector */}
            {method !== 'crypto' ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {mode === 'deposit' ? 'From Linked Account' : 'Transfer Destination Account'}
                </label>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="Chase Checking (•••• 4821)">Chase Bank Checking •••• 4821 (Verified)</option>
                  <option value="Bank of America Savings (•••• 9102)">Bank of America Savings •••• 9102</option>
                  <option value="Fidelity Investment Account (•••• 3310)">Fidelity Investment Account •••• 3310</option>
                  <option value="+ Connect New Bank via Plaid">+ Connect New Bank Account via Plaid</option>
                </select>
              </div>
            ) : (
              <div className="bg-indigo-950/40 border border-indigo-800/60 p-3 rounded-2xl flex items-center space-x-3 text-xs">
                <div className="p-2 bg-indigo-900/60 text-indigo-300 rounded-xl">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-indigo-200">USDC Solana / Ethereum Vault Address</div>
                  <div className="font-mono text-[10px] text-slate-400 break-all">
                    0x71C...9B2f (Auto-converts to USD Buying Power instantly)
                  </div>
                </div>
              </div>
            )}

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-semibold text-slate-300">Amount (USD)</label>
                <span className="text-[10px] text-slate-400">Select Preset or Custom</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {quickAmounts.map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => handleQuickAmountClick(val)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      parsedAmount === val
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    ${val >= 1000 ? `${val / 1000}k` : val}
                  </button>
                ))}
              </div>

              <div className="relative mt-2">
                <DollarSign className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                <input
                  type="number"
                  min="10"
                  step="100"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-base font-bold text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Calculation summary */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Requested Transfer</span>
                <span className="text-white font-semibold">${parsedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estimated Processing Fee</span>
                <span className="text-emerald-400 font-semibold">$0.00 (Waived)</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-800 text-xs font-bold">
                <span className="text-slate-300">New Available Balance</span>
                <span className="text-emerald-400">
                  $
                  {(mode === 'deposit'
                    ? cashBalance + parsedAmount
                    : Math.max(0, cashBalance - parsedAmount)
                  ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing || parsedAmount <= 0}
              className={`w-full py-3.5 rounded-xl text-xs font-bold shadow-lg transition-all flex items-center justify-center space-x-2 ${
                mode === 'deposit'
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
              } disabled:opacity-50`}
            >
              {isProcessing ? (
                <span>Executing Bank Settlement...</span>
              ) : (
                <>
                  <span>
                    {mode === 'deposit' ? `Confirm Deposit of $${parsedAmount.toLocaleString()}` : `Confirm Withdrawal of $${parsedAmount.toLocaleString()}`}
                  </span>
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
