import React, { useState } from 'react';
import {
  RefreshCw,
  Monitor,
  Tablet,
  Smartphone,
  CheckCircle2,
  Cloud,
  HardDrive,
  Wifi,
  Radio,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { ConnectedDevice } from '../types';

interface CrossPlatformSyncProps {
  connectedDevices: ConnectedDevice[];
  isSyncing: boolean;
  triggerManualSync: () => void;
}

export const CrossPlatformSync: React.FC<CrossPlatformSyncProps> = ({
  connectedDevices,
  isSyncing,
  triggerManualSync,
}) => {
  const [offlineCacheEnabled, setOfflineCacheEnabled] = useState(true);
  const [backgroundSyncInterval, setBackgroundSyncInterval] = useState('30s');

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Banner Control */}
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-slate-900">
        <div>
          <div className="flex items-center space-x-2 text-[#1e8377] text-xs font-bold uppercase tracking-wider mb-1">
            <Cloud className="w-4 h-4 text-[#2BB3A3]" />
            <span>Cross-Platform Real-Time Sync Core</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Cross-Platform Synchronization Hub</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Synchronize portfolio trades, trading bot states, and tax records instantly across Web, macOS, iOS, and Android.
          </p>
        </div>

        <button
          id="sync-now-manual-btn"
          onClick={triggerManualSync}
          disabled={isSyncing}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#0B2545] hover:bg-[#07182D] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
          <RefreshCw className={`w-4 h-4 text-[#2BB3A3] ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Synchronizing Cloud State...' : 'Sync Cloud Now'}</span>
        </button>
      </div>

      {/* Platform Native Responsiveness & Sync Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <Radio className="w-5 h-5 text-blue-600" />
              <span>Unified Desktop & Mobile Sync Architecture</span>
            </h3>
            <p className="text-xs text-slate-500">
              Single unified interface optimized for desktop view that automatically adapts seamlessly to mobile devices
            </p>
          </div>
          <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fluid Responsive View</span>
          </span>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <span className="font-bold text-slate-900">Active Device Latency:</span>{' '}
              <span className="text-emerald-700 font-bold font-mono">14ms WebSocket Bridge</span>
            </div>
          </div>
          <span className="text-slate-500 text-[11px] font-mono">Cloud Run Edge node: asia-southeast1</span>
        </div>
      </div>

      {/* Connected Devices List */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <HardDrive className="w-5 h-5 text-blue-600" />
          <span>Registered Cloud-Synced Devices</span>
        </h3>

        <div className="space-y-3">
          {connectedDevices.map((dev) => (
            <div
              key={dev.id}
              className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-200 text-blue-600">
                  {dev.platform.includes('iPhone') ? (
                    <Smartphone className="w-5 h-5" />
                  ) : dev.platform.includes('iPad') ? (
                    <Tablet className="w-5 h-5" />
                  ) : (
                    <Monitor className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="font-bold text-slate-900 flex items-center space-x-2">
                    <span>{dev.deviceName}</span>
                    {dev.isCurrentDevice && (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                        Current Primary
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{dev.platform}</div>
                </div>
              </div>

              <div className="flex items-center space-x-4 font-mono">
                <div className="text-right">
                  <div className="text-slate-800 font-bold">{dev.lastSync}</div>
                  <div className="text-emerald-700 font-bold text-[10px] flex items-center justify-end space-x-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>State Synced</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sync Strategy Settings */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <Wifi className="w-5 h-5 text-blue-600" />
          <span>Synchronization & Offline Behavior</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">Offline Local Cache</div>
              <div className="text-slate-500 text-[11px] mt-0.5">Save pending order queue when internet drops</div>
            </div>
            <input
              type="checkbox"
              checked={offlineCacheEnabled}
              onChange={(e) => setOfflineCacheEnabled(e.target.checked)}
              className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded cursor-pointer"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">Background Sync Frequency</div>
              <div className="text-slate-500 text-[11px] mt-0.5">Auto-pulse order book updates</div>
            </div>
            <select
              value={backgroundSyncInterval}
              onChange={(e) => setBackgroundSyncInterval(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-bold"
            >
              <option value="5s">5 Seconds (Real-Time)</option>
              <option value="30s">30 Seconds</option>
              <option value="60s">1 Minute</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
