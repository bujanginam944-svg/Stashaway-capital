import React, { useState } from 'react';
import { CustomerAccountAdminView } from '../types';
import { X, UserPlus, DollarSign, Sliders, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface AddCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCustomer: (newCustomer: CustomerAccountAdminView) => void;
}

export const AddCustomerModal: React.FC<AddCustomerModalProps> = ({ isOpen, onClose, onAddCustomer }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [aum, setAum] = useState<number>(100000);
  const [riskProfile, setRiskProfile] = useState('Quantitative Dynamic');
  const [kycStatus, setKycStatus] = useState<'VERIFIED' | 'PENDING' | 'ACTION_REQUIRED'>('VERIFIED');
  const [activeBotsCount, setActiveBotsCount] = useState<number>(3);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const newCustomer: CustomerAccountAdminView = {
      id: `SAC-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      email: email.trim(),
      aum,
      kycStatus,
      riskProfile,
      activeBotsCount,
      accountStatus: 'ACTIVE',
      joinedDate: new Date().toISOString().split('T')[0],
    };

    onAddCustomer(newCustomer);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-purple-800/80 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-purple-950 via-slate-900 to-slate-950 border-b border-purple-800/60 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-900/80 border border-purple-500/50 flex items-center justify-center text-purple-200">
              <UserPlus className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Create Managed Customer Account</h2>
              <p className="text-xs text-slate-400">Add a new institutional client to the capital management ledger</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-slate-200">
          <div>
            <label className="block font-medium text-slate-300 mb-1">Full Client Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Victoria Sterling"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="e.g. victoria@sterlingwealth.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-300 mb-1">Initial Deposit AUM ($USD)</label>
              <div className="relative">
                <DollarSign className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                <input
                  type="number"
                  min="1000"
                  step="5000"
                  required
                  value={aum}
                  onChange={(e) => setAum(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Risk & Target Strategy</label>
              <select
                value={riskProfile}
                onChange={(e) => setRiskProfile(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="Quantitative Dynamic">Quantitative Dynamic</option>
                <option value="Aggressive Growth">Aggressive Growth</option>
                <option value="Moderate Balanced">Moderate Balanced</option>
                <option value="Capital Preservation">Capital Preservation</option>
                <option value="Institutional Yield">Institutional Yield</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-300 mb-1">Initial KYC Status</label>
              <select
                value={kycStatus}
                onChange={(e) => setKycStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="VERIFIED">Verified</option>
                <option value="PENDING">Pending Documents</option>
                <option value="ACTION_REQUIRED">Action Required</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Allocated Trading Bots</label>
              <input
                type="number"
                min="0"
                max="20"
                value={activeBotsCount}
                onChange={(e) => setActiveBotsCount(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-purple-500 focus:outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-600/30 transition-all flex items-center space-x-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
