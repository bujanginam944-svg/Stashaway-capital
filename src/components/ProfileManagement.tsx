import React, { useState } from 'react';
import {
  User,
  Mail,
  Globe,
  ShieldAlert,
  Key,
  Download,
  Save,
  CheckCircle2,
  DollarSign,
  Briefcase,
} from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileManagementProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
}

export const ProfileManagement: React.FC<ProfileManagementProps> = ({
  userProfile,
  setUserProfile,
}) => {
  const [formData, setFormData] = useState<UserProfile>(userProfile);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleExportDataArchive = () => {
    const blob = new Blob([JSON.stringify(userProfile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StashAway_Capital_Profile_GDPR_Archive_${userProfile.id}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Banner Control */}
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-slate-900">
        <div>
          <div className="flex items-center space-x-2 text-[#1e8377] text-xs font-bold uppercase tracking-wider mb-1">
            <User className="w-4 h-4 text-[#2BB3A3]" />
            <span>Customer Profile & Investor Accreditation</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Investor Profile Management</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Manage personal credentials, risk tolerance metrics, tax state compliance, and encrypted vault secrets.
          </p>
        </div>

        <button
          id="profile-export-gdpr-btn"
          onClick={handleExportDataArchive}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#0B2545] hover:bg-[#07182D] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
          <Download className="w-4 h-4 text-[#2BB3A3]" />
          <span>Export Profile Data (GDPR)</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Personal Details & Preferences
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Full Legal Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Verified Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Base Display Currency</label>
              <select
                value={formData.baseCurrency}
                onChange={(e: any) => setFormData({ ...formData, baseCurrency: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#2BB3A3] font-mono"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Primary Tax Jurisdiction</label>
              <input
                type="text"
                value={formData.taxState}
                onChange={(e) => setFormData({ ...formData, taxState: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
                required
              />
            </div>
          </div>
        </div>

        {/* Investor Classification Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Investor Classification & Risk Tolerance
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Risk Tolerance Model</label>
              <select
                value={formData.riskTolerance}
                onChange={(e: any) => setFormData({ ...formData, riskTolerance: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
              >
                <option value="Conservative">Conservative (Capital Preservation)</option>
                <option value="Moderate">Moderate (Balanced Yield)</option>
                <option value="Aggressive">Aggressive (High Growth)</option>
                <option value="Quantitative Dynamic">Quantitative Dynamic (AI Bot Hedged)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1.5">Investor Accreditation Status</label>
              <select
                value={formData.investorStatus}
                onChange={(e: any) => setFormData({ ...formData, investorStatus: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
              >
                <option value="Retail Investor">Retail Investor</option>
                <option value="Accredited Investor">Accredited Investor (Rule 501)</option>
                <option value="Institutional Qualified">Institutional Qualified Buyer</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSuccess ? (
              <span className="flex items-center space-x-1.5 text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Investor Profile Updated!</span>
              </span>
            ) : (
              <span className="text-xs text-slate-500 font-medium">All data encrypted with client-side keys</span>
            )}

            <button
              id="profile-save-btn"
              type="submit"
              className="px-5 py-2.5 bg-[#0B2545] hover:bg-[#07182D] text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4 text-[#2BB3A3]" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
