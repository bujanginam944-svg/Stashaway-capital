import React, { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Activity,
  Zap,
  BarChart2,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { MarketTicker } from '../types';

interface RealTimeAnalyticsProps {
  tickers: MarketTicker[];
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  onOpenTradeModalSymbol: (symbol: string) => void;
}

export const RealTimeAnalytics: React.FC<RealTimeAnalyticsProps> = ({
  tickers,
  selectedSymbol,
  setSelectedSymbol,
  onOpenTradeModalSymbol,
}) => {
  const currentTicker = tickers.find((t) => t.symbol === selectedSymbol) || tickers[0];
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [indicatorRsi, setIndicatorRsi] = useState(true);
  const [indicatorSma, setIndicatorSma] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  // Generate mock intraday minute chart data for the current ticker
  const generateIntradayData = (basePrice: number) => {
    const data = [];
    let price = basePrice * 0.96;
    for (let i = 0; i < 24; i++) {
      const time = `${i < 10 ? '0' : ''}${i}:00`;
      const change = (Math.random() - 0.48) * (basePrice * 0.015);
      price += change;
      const sma = price * (1 + (Math.random() - 0.5) * 0.005);
      const rsiVal = 40 + Math.random() * 35;
      data.push({
        time,
        price: parseFloat(price.toFixed(2)),
        sma20: parseFloat(sma.toFixed(2)),
        rsi: parseFloat(rsiVal.toFixed(1)),
        volume: Math.floor(Math.random() * 8000) + 2000,
      });
    }
    return data;
  };

  const chartData = generateIntradayData(currentTicker.price);

  // Mock order book depth data
  const orderBookBids = [
    { price: (currentTicker.price * 0.999).toFixed(2), amount: '12.45', total: '$1,150,200' },
    { price: (currentTicker.price * 0.997).toFixed(2), amount: '24.10', total: '$2,230,100' },
    { price: (currentTicker.price * 0.995).toFixed(2), amount: '45.80', total: '$4,240,000' },
    { price: (currentTicker.price * 0.992).toFixed(2), amount: '82.00', total: '$7,580,000' },
  ];

  const orderBookAsks = [
    { price: (currentTicker.price * 1.001).toFixed(2), amount: '8.20', total: '$758,200' },
    { price: (currentTicker.price * 1.003).toFixed(2), amount: '19.40', total: '$1,795,000' },
    { price: (currentTicker.price * 1.005).toFixed(2), amount: '38.10', total: '$3,520,000' },
    { price: (currentTicker.price * 1.008).toFixed(2), amount: '64.50', total: '$5,960,000' },
  ];

  // Request AI Sentiment & Technical Report from backend endpoint
  const fetchAiSentiment = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/ai/market-sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: currentTicker.symbol,
          currentPrice: currentTicker.price,
          change24h: currentTicker.change24h,
          rsi: currentTicker.rsi,
          macd: currentTicker.macd,
        }),
      });
      const data = await response.json();
      setAiAnalysis(data);
    } catch (err) {
      console.error('Failed to fetch AI sentiment', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiSentiment();
  }, [selectedSymbol]);

  return (
    <div className="space-y-6 text-slate-900">
      {/* Real-time Ticker Carousel Bar */}
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-3 shadow-sm overflow-x-auto no-scrollbar">
        <div className="flex items-center space-x-3 min-w-max">
          <div className="flex items-center space-x-1.5 text-xs text-blue-700 font-bold uppercase tracking-wider pr-3 border-r border-slate-200">
            <Activity className="w-4 h-4 animate-pulse text-emerald-600" />
            <span>Watchlist</span>
          </div>
          {tickers.map((t) => {
            const isSelected = t.symbol === selectedSymbol;
            const isPositive = t.change24h >= 0;
            return (
              <button
                key={t.symbol}
                id={`ticker-bar-${t.symbol.replace('/', '-')}`}
                onClick={() => setSelectedSymbol(t.symbol)}
                className={`flex items-center space-x-3 px-3.5 py-2 rounded-full text-xs transition-all border ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div>
                  <div className="font-bold">{t.symbol}</div>
                  <div className={`text-[10px] font-mono ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>${t.price.toLocaleString()}</div>
                </div>
                <div
                  className={`font-mono font-bold text-[11px] ${
                    isSelected ? 'text-white' : isPositive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {isPositive ? '+' : ''}{(t.change24h || 0).toFixed(2)}%
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Chart & Technical Indicators */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            {/* Header / Selector controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center space-x-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <h2 className="text-2xl font-black text-slate-900">{currentTicker.symbol}</h2>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {currentTicker.category.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{currentTicker.name}</p>
                </div>
                <div className="border-l border-slate-200 pl-4 font-mono">
                  <div className="text-xl font-black text-slate-900">
                    ${(currentTicker.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div
                    className={`text-xs font-bold ${
                      (currentTicker.change24h || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {(currentTicker.change24h || 0) >= 0 ? '+' : ''}{(currentTicker.change24h || 0).toFixed(2)}% (24h)
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {/* Technical Indicator Toggles */}
                <button
                  onClick={() => setIndicatorSma(!indicatorSma)}
                  className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors ${
                    indicatorSma
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  SMA 20
                </button>
                <button
                  onClick={() => setIndicatorRsi(!indicatorRsi)}
                  className={`px-3 py-1 text-xs font-bold rounded-full border transition-colors ${
                    indicatorRsi
                      ? 'bg-blue-50 text-blue-800 border-blue-200'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  RSI (14)
                </button>
                <button
                  id="analytics-trade-now-btn"
                  onClick={() => onOpenTradeModalSymbol(currentTicker.symbol)}
                  className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-full shadow-sm transition-all"
                >
                  Trade {currentTicker.symbol}
                </button>
              </div>
            </div>

            {/* Price Chart */}
            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis
                    stroke="#64748b"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#cbd5e1',
                      borderRadius: '12px',
                      color: '#0f172a',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    name="Live Price"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorPrice)"
                  />
                  {indicatorSma && (
                    <Area
                      type="monotone"
                      dataKey="sma20"
                      name="SMA (20)"
                      stroke="#f59e0b"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                      fill="none"
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Volume Histogram */}
            <div className="h-24 w-full border-t border-slate-200 pt-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mb-1">
                Volume Depth Histogram
              </span>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <Bar dataKey="volume" fill="#2563eb" opacity={0.5} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Key Indicators Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 uppercase font-mono font-bold">24h High</span>
              <div className="text-lg font-black text-slate-900 font-mono mt-1">${currentTicker.high24h}</div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 uppercase font-mono font-bold">24h Low</span>
              <div className="text-lg font-black text-slate-900 font-mono mt-1">${currentTicker.low24h}</div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 uppercase font-mono font-bold">24h Volume</span>
              <div className="text-lg font-black text-slate-900 font-mono mt-1">{currentTicker.volume24h}</div>
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm">
              <span className="text-xs text-slate-500 uppercase font-mono font-bold">RSI (14) Signal</span>
              <div className="text-lg font-black text-blue-600 font-mono mt-1">{currentTicker.rsi}</div>
            </div>
          </div>
        </div>

        {/* Right Col: AI Quant Report & Order Book Depth */}
        <div className="space-y-6">
          {/* AI Technical Sentiment Widget */}
          <div className="bg-gradient-to-b from-blue-50/80 via-white to-sky-50/80 border border-blue-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-blue-100 pb-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
                <h3 className="text-sm font-bold text-slate-900">AI Technical Sentiment</h3>
              </div>
              <button
                onClick={fetchAiSentiment}
                disabled={isAiLoading}
                className="p-1.5 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
                title="Refresh AI Analysis"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {isAiLoading ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600" />
                <p>Generating Gemini 3.6 Quantitative Analysis...</p>
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-500 font-semibold">Signal Sentiment:</span>
                  <span
                    className={`font-bold px-2.5 py-0.5 rounded-full ${
                      aiAnalysis.sentiment === 'Bullish'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : aiAnalysis.sentiment === 'Bearish'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {aiAnalysis.sentiment} ({aiAnalysis.confidenceScore}% Confidence)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Support Level:</span>
                    <span className="text-emerald-600 font-bold text-xs">${aiAnalysis.supportLevel || ((currentTicker?.price || 100) * 0.96).toFixed(2)}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Resistance:</span>
                    <span className="text-rose-600 font-bold text-xs">${aiAnalysis.resistanceLevel || ((currentTicker?.price || 100) * 1.04).toFixed(2)}</span>
                  </div>
                </div>

                <div className="p-3 bg-white/90 rounded-xl border border-slate-200 leading-relaxed text-slate-700">
                  <span className="font-bold text-slate-900 block mb-1">Quantitative Summary:</span>
                  {aiAnalysis.summary}
                </div>

                <div className="p-3 bg-blue-50/90 rounded-xl border border-blue-200 text-blue-900">
                  <span className="font-bold text-blue-800 block mb-1">Recommended Bot Strategy:</span>
                  {aiAnalysis.automatedBotRecommendation}
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500">Click refresh to run technical analysis.</div>
            )}
          </div>

          {/* Order Book Depth Table */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Real-Time Order Book Depth</span>
            </h3>

            {/* Asks */}
            <div className="space-y-1">
              <div className="text-[10px] font-mono text-slate-400 flex justify-between uppercase font-bold">
                <span>Ask Price</span>
                <span>Size</span>
                <span>Total</span>
              </div>
              {orderBookAsks.map((ask, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs font-mono py-1 px-2 bg-rose-50/60 rounded-lg border border-rose-100">
                  <span className="text-rose-600 font-semibold">${ask.price}</span>
                  <span className="text-slate-700">{ask.amount}</span>
                  <span className="text-slate-500 text-[10px]">{ask.total}</span>
                </div>
              ))}
            </div>

            {/* Spread Indicator */}
            <div className="py-2 my-1 text-center bg-slate-50 rounded-xl border border-slate-200 text-[11px] font-mono text-slate-600 font-semibold">
              Spread: <span className="text-blue-600 font-bold">$0.15 (0.02%)</span>
            </div>

            {/* Bids */}
            <div className="space-y-1">
              <div className="text-[10px] font-mono text-slate-400 flex justify-between uppercase font-bold">
                <span>Bid Price</span>
                <span>Size</span>
                <span>Total</span>
              </div>
              {orderBookBids.map((bid, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs font-mono py-1 px-2 bg-emerald-50/60 rounded-lg border border-emerald-100">
                  <span className="text-emerald-600 font-semibold">${bid.price}</span>
                  <span className="text-slate-700">{bid.amount}</span>
                  <span className="text-slate-500 text-[10px]">{bid.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
