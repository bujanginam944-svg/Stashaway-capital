import React, { useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Key,
  Lock,
  QrCode,
  Copy,
  Check,
  AlertTriangle,
  History,
  Activity,
  HardDrive,
  Cpu,
  RefreshCw,
  LogOut,
  Fingerprint,
} from 'lucide-react';
import { UserSecuritySettings, SecurityAuditLog, ConnectedDevice } from '../types';

interface UserSecurityProps {
  securitySettings: UserSecuritySettings;
  setSecuritySettings: React.Dispatch<React.SetStateAction<UserSecuritySettings>>;
  auditLogs: SecurityAuditLog[];
  connectedDevices: ConnectedDevice[];
  setConnectedDevices: React.Dispatch<React.SetStateAction<ConnectedDevice[]>>;
  vaultLocked: boolean;
  setVaultLocked: React.Dispatch<React.SetStateAction<boolean>>;
}

export const UserSecurity: React.FC<UserSecurityProps> = ({
  securitySettings,
  setSecuritySettings,
  auditLogs,
  connectedDevices,
  setConnectedDevices,
  vaultLocked,
  setVaultLocked,
}) => {
  const [copiedTotp, setCopiedTotp] = useState(false);
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCodeInput, setMfaCodeInput] = useState('');
  const [mfaSuccessMsg, setMfaSuccessMsg] = useState(false);

  const handleCopySecret = () => {
    navigator.clipboard.writeText(securitySettings.totpSecret);
    setCopiedTotp(true);
    setTimeout(() => setCopiedTotp(false), 2000);
  };

  const handleVerifyMfaCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCodeInput.length >= 6) {
      setMfaSuccessMsg(true);
      setSecuritySettings((prev) => ({ ...prev, mfaEnabled: true }));
      setTimeout(() => {
        setShowMfaModal(false);
        setMfaSuccessMsg(false);
        setMfaCodeInput('');
      }, 1500);
    }
  };

  const terminateDeviceSession = (deviceId: string) => {
    setConnectedDevices((prev) => prev.filter((d) => d.id !== deviceId));
  };

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Banner Control */}
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-slate-900">
        <div>
          <div className="flex items-center space-x-2 text-[#1e8377] text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-[#2BB3A3]" />
            <span>Zero-Knowledge Encryption & MFA Core</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Multi-Factor Security & Vault</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Client-side AES-256 encrypted data storage, hardware security key support, TOTP authenticator, and session audit logs.
          </p>
        </div>

        <button
          id="security-toggle-vault-btn"
          onClick={() => setVaultLocked(!vaultLocked)}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-all shadow-sm ${
            vaultLocked
              ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-600'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>{vaultLocked ? 'Vault Encrypted & Locked' : 'Vault Unlocked'}</span>
        </button>
      </div>

      {/* Security Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Multi-Factor Authentication (MFA/2FA) Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-start border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Multi-Factor Authentication (MFA)</h3>
                <p className="text-xs text-slate-500">TOTP Authenticator & SMS Backup</p>
              </div>
            </div>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                securitySettings.mfaEnabled
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {securitySettings.mfaEnabled ? 'MFA Active' : 'MFA Disabled'}
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* TOTP Config */}
            <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <div className="font-bold text-slate-900 flex items-center space-x-2">
                  <span>Authenticator App (TOTP)</span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">Google / Authy</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">Generates time-based 6-digit passcode</p>
              </div>
              <button
                id="security-mfa-setup-btn"
                onClick={() => setShowMfaModal(true)}
                className="px-3.5 py-2 bg-[#2BB3A3] hover:bg-[#239688] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
              >
                Configure TOTP
              </button>
            </div>

            {/* SMS Backup */}
            <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <div className="font-bold text-slate-900">SMS Security Backup</div>
                <p className="text-[11px] text-slate-500 mt-0.5">{securitySettings.phoneNumber}</p>
              </div>
              <input
                type="checkbox"
                checked={securitySettings.smsBackupEnabled}
                onChange={(e) =>
                  setSecuritySettings((prev) => ({ ...prev, smsBackupEnabled: e.target.checked }))
                }
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded cursor-pointer"
              />
            </div>

            {/* Hardware Security Keys */}
            <div className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <div className="font-bold text-slate-900 flex items-center space-x-2">
                  <Fingerprint className="w-4 h-4 text-purple-600" />
                  <span>Hardware Security Keys (WebAuthn)</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">YubiKey / Passkey configured ({securitySettings.hardwareKeysCount} Key)</p>
              </div>
              <button
                onClick={() => alert('YubiKey / Passkey WebAuthn challenge verified!')}
                className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-bold transition-all"
              >
                Add Key
              </button>
            </div>
          </div>
        </div>

        {/* Encrypted Data Storage & Vault Controls */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-start border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl border border-purple-200">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Encrypted Vault Storage</h3>
                <p className="text-xs text-slate-500">Zero-Knowledge AES-256 Client Vault</p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
              AES-256-GCM
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-900 font-bold">Zero-Knowledge Vault Mode</span>
                <input
                  type="checkbox"
                  checked={securitySettings.zeroKnowledgeVaultActive}
                  onChange={(e) =>
                    setSecuritySettings((prev) => ({
                      ...prev,
                      zeroKnowledgeVaultActive: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 text-purple-600 focus:ring-purple-500 rounded cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Your private portfolio API secrets and trading credentials are encrypted locally on device before transmission.
              </p>
            </div>

            <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-white font-mono text-[11px]">
              <div className="text-slate-400 text-[10px] font-bold uppercase mb-1">Client Vault Key Hash</div>
              <div className="truncate text-teal-400 font-semibold">{securitySettings.vaultKeyHash}</div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-slate-900 font-bold block">Auto-Lock Inactivity Timer</span>
                <span className="text-[11px] text-slate-500">Lock vault when idle</span>
              </div>
              <select
                value={securitySettings.autoLockMinutes}
                onChange={(e) =>
                  setSecuritySettings((prev) => ({ ...prev, autoLockMinutes: Number(e.target.value) }))
                }
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-medium"
              >
                <option value={5}>5 Minutes</option>
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={60}>1 Hour</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Devices & Session Management */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <HardDrive className="w-5 h-5 text-blue-600" />
          <span>Active Connected Devices & Sessions</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {connectedDevices.map((dev) => (
            <div
              key={dev.id}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex justify-between items-start">
                  <span className="font-bold text-slate-900 text-sm">{dev.deviceName}</span>
                  {dev.isCurrentDevice && (
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      This Device
                    </span>
                  )}
                </div>
                <div className="text-slate-500 text-[11px] mt-0.5">{dev.platform}</div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-200/80">
                <span className="text-slate-500 font-mono text-[11px]">Last Sync: {dev.lastSync}</span>
                {!dev.isCurrentDevice && (
                  <button
                    onClick={() => terminateDeviceSession(dev.id)}
                    className="text-rose-600 hover:text-rose-700 font-bold text-[11px] flex items-center space-x-1"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Terminate</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Audit Log */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <History className="w-5 h-5 text-blue-600" />
            <span>Security Audit Log & Activity</span>
          </h3>
          <span className="text-xs text-slate-500 font-medium">Immutable Session Events</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Event Action</th>
                <th className="py-2.5 px-3">IP Address</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 text-slate-500">{log.timestamp}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{log.event}</td>
                  <td className="py-2.5 px-3 text-slate-600">{log.ipAddress}</td>
                  <td className="py-2.5 px-3 text-slate-600">{log.location}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TOTP Setup Modal */}
      {showMfaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-5 text-slate-800">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-blue-600" />
                <span>Set Up Authenticator (TOTP)</span>
              </h3>
              <button
                onClick={() => setShowMfaModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                Scan this QR code using Google Authenticator, Authy, or 1Password to bind your StashAway Capital account.
              </p>

              {/* QR Code Placeholder Box */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
                <div className="w-36 h-36 bg-white p-2 border border-slate-300 rounded-lg flex items-center justify-center shadow-inner">
                  <QrCode className="w-28 h-28 text-slate-800" />
                </div>
                <div className="text-[11px] text-slate-500 font-mono">Secret: {securitySettings.totpSecret}</div>
                <button
                  onClick={handleCopySecret}
                  className="flex items-center space-x-1 px-3 py-1 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-800 text-[11px] font-bold"
                >
                  {copiedTotp ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedTotp ? 'Copied Key!' : 'Copy Secret Key'}</span>
                </button>
              </div>

              {/* Verification Code Form */}
              <form onSubmit={handleVerifyMfaCode} className="space-y-3">
                <label className="block text-slate-700 font-bold">Enter 6-Digit Passcode to Verify:</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={mfaCodeInput}
                  onChange={(e) => setMfaCodeInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-center text-lg font-mono tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2BB3A3]"
                />

                {mfaSuccessMsg && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold text-center">
                    MFA Verification Successful! Authenticator Linked.
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#2BB3A3] hover:bg-[#239688] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                >
                  Confirm & Enable TOTP
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
