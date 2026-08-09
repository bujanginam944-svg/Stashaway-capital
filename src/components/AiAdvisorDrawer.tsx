import React, { useState } from 'react';
import { Sparkles, RefreshCw, X, ShieldCheck, Zap, Bot, Receipt, CheckCircle2 } from 'lucide-react';
import { AssetHolding, UserProfile } from '../types';

interface AiAdvisorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  holdings: AssetHolding[];
  userProfile: UserProfile;
}

export const AiAdvisorDrawer: React.FC<AiAdvisorDrawerProps> = ({
  isOpen,
  onClose,
  holdings,
  userProfile,
}) => {
  if (!isOpen) return null;

  const [queryType, setQueryType] = useState<'audit' | 'tax-harvesting' | 'bot-optimization'>('audit');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runQuantAnalysis = async () => {
    setLoading(true);
    setErrorMsg(null);
    setAnalysis(null);

    try {
      const response = await fetch('/api/ai/quant-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolio: holdings,
          userProfile,
          queryType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch Gemini analysis');
      }

      setAnalysis(data.analysis);
    } catch (err: any) {
      console.error('AI Drawer error:', err);
      setErrorMsg(err.message || 'An error occurred while generating analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end">
      <div className="bg-white border-l border-slate-200 w-full max-w-xl h-full shadow-2xl flex flex-col text-slate-900 animate-slideInRight">
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <span>Apex AI Quant Advisor</span>
                <span className="text-[10px] bg-blue-50 text-blue-800 font-mono px-2 py-0.5 rounded-full border border-blue-200 font-bold">
                  GEMINI 3.6
                </span>
              </h3>
              <p className="text-xs text-slate-500">Institutional Portfolio & Tax Intelligence</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Query Type Selector */}
        <div className="p-5 space-y-4 border-b border-slate-200 bg-white">
          <label className="block text-xs font-bold text-slate-700">Select Intelligence Module</label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              onClick={() => setQueryType('audit')}
              className={`p-2.5 rounded-xl font-bold border flex flex-col items-center text-center gap-1 transition-all ${
                queryType === 'audit'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Portfolio Audit</span>
            </button>

            <button
              onClick={() => setQueryType('tax-harvesting')}
              className={`p-2.5 rounded-xl font-bold border flex flex-col items-center text-center gap-1 transition-all ${
                queryType === 'tax-harvesting'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>Tax Harvesting</span>
            </button>

            <button
              onClick={() => setQueryType('bot-optimization')}
              className={`p-2.5 rounded-xl font-bold border flex flex-col items-center text-center gap-1 transition-all ${
                queryType === 'bot-optimization'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Bot Tuning</span>
            </button>
          </div>

          <button
            id="ai-drawer-run-btn"
            onClick={runQuantAnalysis}
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-full shadow-sm transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Analyzing Portfolio Data with Gemini...' : 'Generate AI Strategy Report'}</span>
          </button>
        </div>

        {/* Analysis Result Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
          {loading && (
            <div className="py-16 text-center text-xs text-slate-500 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
              <p className="font-semibold text-slate-700">Evaluating position risk metrics & tax lots...</p>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs space-y-1">
              <div className="font-bold">Execution Error</div>
              <p>{errorMsg}</p>
            </div>
          )}

          {analysis && !loading && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-xs leading-relaxed text-slate-800 shadow-sm">
              <div className="flex items-center space-x-2 text-blue-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-100 pb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Quantitative Strategy Output</span>
              </div>
              <div className="whitespace-pre-line font-sans">{analysis}</div>
            </div>
          )}

          {!analysis && !loading && !errorMsg && (
            <div className="py-12 text-center text-xs text-slate-400 space-y-2">
              <Zap className="w-8 h-8 mx-auto text-slate-300" />
              <p>Select a module above and click "Generate AI Strategy Report".</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
