import React, { useState } from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  Sliders,
  ArrowUpRight,
  Plus,
  Search,
  Sparkles,
  ShieldCheck,
  Receipt,
  History,
  CheckCircle2,
  PackageOpen,
  ArrowDownLeft,
  RotateCcw,
} from 'lucide-react';
import { AssetHolding, UserProfile, TradeOrder } from '../types';
import { PERFORMANCE_SERIES } from '../data/mockData';

interface PortfolioDashboardProps {
  holdings: AssetHolding[];
  cashBalance: number;
  userProfile: UserProfile;
  orders?: TradeOrder[];
  onOpenTradeModal: (holding?: AssetHolding) => void;
  onOpenAiAdvisor: () => void;
  onOpenDepositModal?: () => void;
  onCancelOrder?: (orderId: string) => void;
  onCancelLastOrder?: () => void;
  onZeroAllAssets?: () => void;
}

const ALLOCATION_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({
  holdings,
  cashBalance,
  userProfile,
  orders = [],
  onOpenTradeModal,
  onOpenAiAdvisor,
  onOpenDepositModal,
  onCancelOrder,
  onCancelLastOrder,
  onZeroAllAssets,
}) => {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y' | 'ALL'>('1M');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showRebalanceModal, setShowRebalanceModal] = useState(false);

  // Compute portfolio metrics cleanly
  const holdingsValue = holdings.reduce((sum, h) => sum + (h.totalValue || 0), 0);
  const totalPortfolioValue = holdingsValue + cashBalance;
  const dayChangeAmount = holdings.reduce((sum, h) => sum + ((h.totalValue || 0) * ((h.change24h || 0) / 100)), 0);
  const dayChangePercent = holdingsValue > 0 ? (dayChangeAmount / holdingsValue) * 100 : 0;
  const totalUnrealizedGain = holdings.reduce((sum, h) => sum + (h.unrealizedGainLoss || 0), 0);
  const totalUnrealizedGainPercent = holdingsValue > 0 ? (totalUnrealizedGain / Math.max(1, holdingsValue - totalUnrealizedGain)) * 100 : 0;

  const activeHoldings = holdings.filter((h) => h.shares > 0);
  const isFirstTimeUser = totalPortfolioValue === 0 && activeHoldings.length === 0;

  // Allocation data by category
  const categoryTotals: Record<string, number> = {};
  if (activeHoldings.length > 0) {
    activeHoldings.forEach((h) => {
      categoryTotals[h.category] = (categoryTotals[h.category] || 0) + h.totalValue;
    });
  }
  if (cashBalance > 0 || activeHoldings.length === 0) {
    categoryTotals['Cash'] = cashBalance;
  }

  const pieData = Object.keys(categoryTotals).length > 0
    ? Object.keys(categoryTotals).map((cat) => ({
        name: cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' '),
        value: Math.round(categoryTotals[cat]),
        percentage: totalPortfolioValue > 0 ? Math.round((categoryTotals[cat] / totalPortfolioValue) * 100) : 100,
      }))
    : [{ name: 'Unfunded Cash', value: 0, percentage: 100 }];

  // Filtered holdings (only show assets with shares > 0)
  const filteredHoldings = activeHoldings.filter((h) => {
    const matchesSearch =
      h.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      h.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || h.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Empty baseline performance chart data for first-time login
  const chartData = isFirstTimeUser
    ? [
        { date: 'Start', portfolio: 0, sp500: 0 },
        { date: 'Day 1', portfolio: 0, sp500: 0 },
        { date: 'Today', portfolio: 0, sp500: 0 },
      ]
    : PERFORMANCE_SERIES;

  return (
    <div className="text-slate-900 space-y-6">
      {/* Top Dynamic Welcome & Executive Summary Bar */}
      <div className="bg-white/95 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-slate-500 text-xs font-mono uppercase tracking-wider mb-1">
            <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-full border border-blue-200 text-[10px]">
              {isFirstTimeUser ? 'First-Time Investor Account' : 'Active Account'}
            </span>
            <span>•</span>
            <span>Account #{userProfile.id || 'ACC-88219'}</span>
            <span>•</span>
            <span className="text-blue-600 font-bold">{userProfile.investorStatus || 'ACCREDITED INVESTOR'}</span>
          </div>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Welcome, {userProfile.name || 'Valued Investor'}!
          </h2>

          <p className="text-sm text-slate-600 mt-1">
            {isFirstTimeUser
              ? 'Your StashAway institutional account is active.'
              : 'Your portfolio analytics and tax-loss harvesting engine are actively monitoring your positions.'}
          </p>
        </div>
      </div>

      {/* First-Time User Quick Start Banner */}
      {isFirstTimeUser && (
        <div className="bg-gradient-to-r from-teal-500/10 via-blue-500/10 to-indigo-500/10 border border-teal-200/80 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start space-x-3 mb-4">
            <div className="p-2.5 bg-[#2BB3A3] text-white rounded-xl shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Get Started with StashAway Capital Quantitative Investing
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Complete these 3 simple steps to start building your automated asset portfolio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white/90 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-teal-100 text-teal-800 font-black text-xs flex items-center justify-center">1</span>
                <span className="text-xs font-bold text-slate-800">Deposit USD Capital</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Add cash via FedWire, ACH, or debit card into your high-yield 4.85% APY cash reserve.
              </p>
            </div>

            <div className="bg-white/90 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-800 font-black text-xs flex items-center justify-center">2</span>
                <span className="text-xs font-bold text-slate-800">Purchase First Asset</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Buy top equities (NVDA, AAPL, TSLA), crypto (BTC, ETH), or commodities with zero commissions.
              </p>
            </div>

            <div className="bg-white/90 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-xs">
              <div className="flex items-center space-x-2">
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 font-black text-xs flex items-center justify-center">3</span>
                <span className="text-xs font-bold text-slate-800">Consult AI Advisor</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Receive personalized asset allocation insights, risk analysis, and tax optimization advice.
              </p>
              <button
                onClick={onOpenAiAdvisor}
                className="w-full py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-200 transition-all text-center"
              >
                Consult AI Portfolio Assistant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Key Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL NET ASSETS */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">TOTAL NET ASSETS</span>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-200">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              ${totalPortfolioValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center space-x-2 mt-2">
              <span
                className={`inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  dayChangeAmount >= 0
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
                {dayChangeAmount >= 0 ? '+' : ''}${(dayChangeAmount || 0).toFixed(2)} ({(dayChangePercent || 0).toFixed(2)}%)
              </span>
            </div>
          </div>
        </div>

        {/* UNREALIZED GAIN */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">UNREALIZED GAIN</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-200">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3
              className={`text-xl sm:text-2xl font-black tracking-tight ${
                totalUnrealizedGain >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {totalUnrealizedGain >= 0 ? '+' : ''}${totalUnrealizedGain.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              All-Time ROI:{' '}
              <span className={`font-bold ${totalUnrealizedGain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {totalUnrealizedGain >= 0 ? '+' : ''}{(totalUnrealizedGainPercent || 0).toFixed(1)}%
              </span>
            </p>
          </div>
        </div>

        {/* AVAILABLE CASH */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">AVAILABLE CASH</span>
            <div className="p-1.5 bg-purple-50 text-purple-600 rounded-xl border border-purple-200">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              ${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-slate-500">
                Buying Power <span className="text-slate-400">■</span> Yield: <span className="text-purple-700 font-semibold">4.85% APY</span>
              </p>
            </div>
          </div>
        </div>

        {/* RISK PROFILE */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[11px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">RISK PROFILE</span>
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-xl border border-amber-200">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="inline-block px-3 py-0.5 bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs rounded-full">
              {isFirstTimeUser ? 'Cash Conservative' : 'Quantitative Dynamic'}
            </span>
            <p className="text-xs text-slate-500 mt-2">
              Beta vs S&P: <span className="text-slate-800 font-mono font-semibold">{isFirstTimeUser ? '0.00' : '1.14'}</span> <span className="text-slate-400">■</span> Sharpe: <span className="text-emerald-600 font-mono font-semibold">{isFirstTimeUser ? 'N/A' : '2.18'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Charts & Allocation Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Line Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <span>Portfolio Growth vs Benchmark</span>
              </h3>
              <p className="text-xs text-slate-500">
                {isFirstTimeUser ? 'Initial zero-asset baseline balance trajectory' : 'Net asset value trajectory including bot execution profits'}
              </p>
            </div>
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-full border border-slate-200">
              {(['1D', '1W', '1M', '3M', '1Y', 'ALL'] as const).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 text-[11px] font-bold rounded-full transition-all ${
                    timeframe === tf ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPortfolio" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `$${Number(val).toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, '']}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="portfolio"
                  name="StashAway Portfolio"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPortfolio)"
                />
                <Area
                  type="monotone"
                  dataKey="sp500"
                  name="S&P 500 Index"
                  stroke="#10b981"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#colorSp)"
                />
              </AreaChart>
            </ResponsiveContainer>

            {isFirstTimeUser && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center p-4 text-center">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl mb-2 border border-blue-200 shadow-sm">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-800">Performance Chart Pending First Transaction</p>
                <p className="text-[11px] text-slate-500 max-w-xs mt-0.5">
                  Fund your account or execute your first trade to begin tracking your portfolio growth against benchmarks.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Asset Allocation Pie Chart */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2 mb-1">
              <PieChart className="w-5 h-5 text-blue-600" />
              <span>Asset Allocation</span>
            </h3>
            <p className="text-xs text-slate-500">Diversification across asset classes</p>
          </div>

          <div className="h-52 my-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={ALLOCATION_COLORS[index % ALLOCATION_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Value']}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-500">Holdings</span>
              <span className="text-sm font-bold text-slate-900">{activeHoldings.length} Assets</span>
            </div>
          </div>

          <div className="space-y-2">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center space-x-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length] }}
                  />
                  <span className="text-slate-700 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center space-x-2 font-mono">
                  <span className="text-slate-900 font-semibold">${item.value.toLocaleString()}</span>
                  <span className="text-slate-500 text-[11px]">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Advisory Card Banner */}
      <div className="bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-sm shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <span>Apex AI Quant Portfolio Recommendation</span>
              <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full border border-blue-200">
                GEMINI 3.6
              </span>
            </h4>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              {isFirstTimeUser
                ? 'Your new portfolio is ready for capital allocation. We recommend allocating 50% Equities, 30% Crypto, and 20% Cash for an optimal Sharpe ratio strategy.'
                : 'Your crypto exposure is currently aligned with quantitative targets. Consult AI Advisor for tax-loss harvesting and automated rebalancing recommendations.'}
            </p>
          </div>
        </div>
        <button
          id="portfolio-ai-consult-btn"
          onClick={onOpenAiAdvisor}
          className="shrink-0 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-semibold shadow-sm transition-all flex items-center space-x-1.5"
        >
          <span>Get AI Strategy Report</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Holdings Table Section */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Asset Portfolio Holdings</h3>
            <p className="text-xs text-slate-500">Live positions, stop-loss triggers, and order management</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-none">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search symbol or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-48 pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Asset Classes</option>
              <option value="equity">Equities</option>
              <option value="crypto">Crypto</option>
              <option value="commodity">Commodities</option>
            </select>
          </div>
        </div>

        {/* Table or Empty State */}
        {filteredHoldings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50/80 text-slate-500 font-mono uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Asset</th>
                  <th className="py-3.5 px-4 text-right">Holdings</th>
                  <th className="py-3.5 px-4 text-right">Avg Cost</th>
                  <th className="py-3.5 px-4 text-right">Current Price</th>
                  <th className="py-3.5 px-4 text-right">24h Change</th>
                  <th className="py-3.5 px-4 text-right">Total Value</th>
                  <th className="py-3.5 px-4 text-right">Unrealized PnL</th>
                  <th className="py-3.5 px-4 text-center">Safety Triggers</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHoldings.map((h) => {
                  const isGain = h.unrealizedGainLoss >= 0;
                  return (
                    <tr key={h.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs border border-blue-100">
                            {h.symbol.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{h.symbol}</div>
                            <div className="text-[11px] text-slate-500">{h.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-medium">
                        {h.shares.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-right font-mono text-slate-500">
                        ${h.avgBuyPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-900">
                        ${h.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 text-right font-mono">
                        <span
                          className={`inline-flex items-center font-bold px-2 py-0.5 rounded-full text-[11px] ${
                            (h.change24h || 0) >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {(h.change24h || 0) >= 0 ? '+' : ''}{(h.change24h || 0).toFixed(2)}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-mono font-bold text-slate-900">
                        ${(h.totalValue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 text-right font-mono">
                        <div className={`font-bold ${isGain ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isGain ? '+' : ''}${(h.unrealizedGainLoss || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div className={`text-[10px] ${isGain ? 'text-emerald-700' : 'text-rose-700'}`}>
                          ({isGain ? '+' : ''}{(h.unrealizedGainLossPercent || 0).toFixed(1)}%)
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center font-mono text-[10px]">
                        {h.stopLossPrice ? (
                          <span className="inline-block bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full">
                            SL: ${h.stopLossPrice}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          id={`trade-asset-${h.symbol.replace('/', '-')}`}
                          onClick={() => onOpenTradeModal(h)}
                          className="px-3.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-full text-xs font-semibold transition-colors"
                        >
                          Trade
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State UI for Asset Holdings */
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto border border-slate-200 shadow-inner">
              <PackageOpen className="w-6 h-6 text-slate-500" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">No Asset Positions Found</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Your portfolio currently has 0 asset holdings.
            </p>
          </div>
        )}
      </div>

      {/* TRANSACTION HISTORY SECTION */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-slate-100 text-slate-700 rounded-xl border border-slate-200">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Transaction & Execution History</h3>
              <p className="text-xs text-slate-500">Real-time ledger of trade fills, deposits, and orders</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {onCancelLastOrder && orders.some((o) => o.status !== 'CANCELLED') && (
              <button
                onClick={onCancelLastOrder}
                className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                title="Cancel the most recently submitted trade order"
              >
                <span>Cancel Last Order</span>
              </button>
            )}
            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200 font-semibold">
              {orders.length} Records
            </span>
          </div>
        </div>

        {orders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50/80 text-slate-500 font-mono uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Asset</th>
                  <th className="py-3 px-4">Side</th>
                  <th className="py-3 px-4 text-right">Shares</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Total Cost</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {orders.map((ord) => {
                  const orderSide = (ord as any).side || ord.type;
                  const totalVal = ord.totalAmount || (ord as any).totalCost || (ord.shares * ord.price);
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{ord.id}</td>
                      <td className="py-3.5 px-4 text-slate-500">{ord.timestamp}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{ord.symbol}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            orderSide === 'BUY'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {orderSide}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-slate-800">{(ord.shares || 0)}</td>
                      <td className="py-3.5 px-4 text-right text-slate-800">${(ord.price || 0).toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900">${(totalVal || 0).toFixed(2)}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            ord.status === 'EXECUTED' || ord.status === 'FILLED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : ord.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {ord.status !== 'CANCELLED' ? (
                          <button
                            onClick={() => onCancelOrder?.(ord.id)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-bold transition-all"
                          >
                            Cancel Order
                          </button>
                        ) : (
                          <span className="text-slate-400 text-[10px] italic">Cancelled</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE UI FOR TRANSACTION HISTORY */
          <div className="p-10 sm:p-14 text-center space-y-4">
            <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto border border-slate-200 shadow-inner">
              <Receipt className="w-7 h-7 text-slate-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900">No Transaction History</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                You haven't performed any trades or deposits yet. Your execution log and receipt trail will appear here.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Auto-Rebalance Modal */}
      {showRebalanceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-indigo-400" />
                <span>Quantitative Portfolio Rebalance</span>
              </h3>
              <button
                onClick={() => setShowRebalanceModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              StashAway Capital Algorithmic Rebalancing aligns your current portfolio weightings with your target asset allocation matrix.
            </p>

            <div className="space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-800 text-xs">
              <div className="flex justify-between font-semibold border-b border-slate-800 pb-1">
                <span className="text-slate-400">Asset Class</span>
                <span className="text-slate-400">Current</span>
                <span className="text-indigo-400">Target</span>
                <span className="text-slate-400">Action Needed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white">Crypto (BTC/ETH)</span>
                <span className="text-slate-300 font-mono">52.1%</span>
                <span className="text-indigo-300 font-mono">40.0%</span>
                <span className="text-amber-400 font-semibold font-mono">Sell -$41,500</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white">Equities (Tech)</span>
                <span className="text-slate-300 font-mono">43.7%</span>
                <span className="text-indigo-300 font-mono">50.0%</span>
                <span className="text-emerald-400 font-semibold font-mono">Buy +$21,500</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white">Fixed Income / Cash</span>
                <span className="text-slate-300 font-mono">4.2%</span>
                <span className="text-indigo-300 font-mono">10.0%</span>
                <span className="text-emerald-400 font-semibold font-mono">Buy +$20,000</span>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowRebalanceModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert('Rebalance orders submitted to execution engine!');
                  setShowRebalanceModal(false);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md"
              >
                Confirm Algorithmic Rebalance
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

