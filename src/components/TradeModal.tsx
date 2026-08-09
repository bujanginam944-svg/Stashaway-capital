import React, { useState } from 'react';
import { AssetHolding, TradeOrder, MarketTicker } from '../types';
import { DollarSign, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { saveTradeOrderToFirestore, saveHoldingToFirestore } from '../lib/firestoreService';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedAsset?: AssetHolding;
  tickers: MarketTicker[];
  cashBalance: number;
  setCashBalance: React.Dispatch<React.SetStateAction<number>>;
  holdings: AssetHolding[];
  setHoldings: React.Dispatch<React.SetStateAction<AssetHolding[]>>;
  orders: TradeOrder[];
  setOrders: React.Dispatch<React.SetStateAction<TradeOrder[]>>;
  paperTrading: boolean;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen,
  onClose,
  selectedAsset,
  tickers,
  cashBalance,
  setCashBalance,
  holdings,
  setHoldings,
  orders,
  setOrders,
  paperTrading,
}) => {
  if (!isOpen) return null;

  const initialSymbol = selectedAsset ? selectedAsset.symbol : tickers[0]?.symbol || 'NVDA';
  const matchingTicker = tickers.find((t) => t.symbol === initialSymbol) || tickers[0];
  const matchingPrice = matchingTicker?.price ?? 100;

  const [symbol, setSymbol] = useState(initialSymbol);
  const [tradeSide, setTradeSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP_LOSS'>('MARKET');
  const [shares, setShares] = useState(10);
  const [limitPrice, setLimitPrice] = useState(matchingPrice);
  const [stopLoss, setStopLoss] = useState((matchingPrice * 0.92).toFixed(2));
  const [takeProfit, setTakeProfit] = useState((matchingPrice * 1.15).toFixed(2));
  const [successMessage, setSuccessMessage] = useState(false);

  const currentPrice = matchingPrice;
  const executionPrice = orderType === 'LIMIT' ? Number(limitPrice) : currentPrice;
  const totalCost = Number(shares) * executionPrice;

  const handleExecuteTrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (shares <= 0) return;

    if (tradeSide === 'BUY' && totalCost > cashBalance) {
      alert(`Insufficient cash balance ($${cashBalance.toLocaleString()}) for this order ($${totalCost.toLocaleString()}).`);
      return;
    }

    // Process Cash
    if (tradeSide === 'BUY') {
      setCashBalance((prev) => prev - totalCost);
    } else {
      setCashBalance((prev) => prev + totalCost);
    }

    // Process Holding
    setHoldings((prev) => {
      const existing = prev.find((h) => h.symbol === symbol);
      if (existing) {
        if (tradeSide === 'BUY') {
          const newShares = existing.shares + Number(shares);
          const newTotal = existing.totalValue + totalCost;
          const newAvgPrice = newTotal / newShares;
          const updatedHolding: AssetHolding = {
            ...existing,
            shares: newShares,
            avgBuyPrice: newAvgPrice,
            totalValue: newShares * currentPrice,
            unrealizedGainLoss: newShares * currentPrice - newShares * newAvgPrice,
          };
          saveHoldingToFirestore(updatedHolding).catch((err) =>
            console.error('Firestore save holding error:', err)
          );
          return prev.map((h) => (h.symbol === symbol ? updatedHolding : h));
        } else {
          const newShares = Math.max(0, existing.shares - Number(shares));
          if (newShares === 0) {
            const clearedHolding: AssetHolding = { ...existing, shares: 0, totalValue: 0 };
            saveHoldingToFirestore(clearedHolding).catch((err) =>
              console.error('Firestore save holding error:', err)
            );
            return prev.filter((h) => h.symbol !== symbol);
          }
          const updatedHolding: AssetHolding = {
            ...existing,
            shares: newShares,
            totalValue: newShares * currentPrice,
          };
          saveHoldingToFirestore(updatedHolding).catch((err) =>
            console.error('Firestore save holding error:', err)
          );
          return prev.map((h) => (h.symbol === symbol ? updatedHolding : h));
        }
      } else {
        if (tradeSide === 'BUY') {
          const newHolding: AssetHolding = {
            id: `h-${Date.now()}`,
            symbol,
            name: matchingTicker.name,
            category: matchingTicker.category,
            shares: Number(shares),
            avgBuyPrice: executionPrice,
            currentPrice,
            change24h: matchingTicker.change24h,
            totalValue: totalCost,
            allocationPercent: 5.0,
            unrealizedGainLoss: 0,
            unrealizedGainLossPercent: 0,
            stopLossPrice: Number(stopLoss),
            takeProfitPrice: Number(takeProfit),
          };
          saveHoldingToFirestore(newHolding).catch((err) =>
            console.error('Firestore save holding error:', err)
          );
          return [...prev, newHolding];
        }
        return prev;
      }
    });

    // Add Order
    const newOrder: TradeOrder = {
      id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      symbol,
      type: tradeSide,
      orderType,
      shares: Number(shares),
      price: executionPrice,
      totalAmount: totalCost,
      status: 'EXECUTED',
      executedBy: 'MANUAL',
    };

    setOrders([newOrder, ...orders]);
    saveTradeOrderToFirestore(newOrder).catch((err) =>
      console.error('Error saving trade order to Firestore:', err)
    );
    setSuccessMessage(true);

    setTimeout(() => {
      setSuccessMessage(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl text-slate-900">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <span>Execute Order</span>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${paperTrading ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'}`}>
                {paperTrading ? 'Paper Trade' : 'Live Order'}
              </span>
            </h3>
            <p className="text-xs text-slate-500">Institutional order routing engine</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            ✕
          </button>
        </div>

        {/* Side Selector (BUY vs SELL) */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-full border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTradeSide('BUY')}
            className={`py-2 rounded-full transition-colors ${
              tradeSide === 'BUY'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            BUY / LONG
          </button>
          <button
            type="button"
            onClick={() => setTradeSide('SELL')}
            className={`py-2 rounded-full transition-colors ${
              tradeSide === 'SELL'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            SELL / SHORT
          </button>
        </div>

        <form onSubmit={handleExecuteTrade} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Asset Symbol</label>
            <select
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {tickers.map((t) => (
                <option key={t.symbol} value={t.symbol}>
                  {t.symbol} - {t.name} (${t.price})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Order Type</label>
              <select
                value={orderType}
                onChange={(e: any) => setOrderType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              >
                <option value="MARKET">Market Order</option>
                <option value="LIMIT">Limit Order</option>
                <option value="STOP_LOSS">Stop-Loss Trigger</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">Quantity / Shares</label>
              <input
                type="number"
                min={0.01}
                step="any"
                value={shares}
                onChange={(e) => setShares(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {orderType === 'LIMIT' && (
            <div>
              <label className="block text-slate-700 font-bold mb-1">Limit Price ($)</label>
              <input
                type="number"
                step="any"
                value={limitPrice}
                onChange={(e) => setLimitPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3">
            <div>
              <label className="block text-slate-600 font-bold mb-1">Stop-Loss Guard ($)</label>
              <input
                type="number"
                step="any"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="w-full bg-rose-50/60 border border-rose-200 rounded-full px-4 py-2 text-rose-800 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-bold mb-1">Take-Profit Target ($)</label>
              <input
                type="number"
                step="any"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="w-full bg-emerald-50/60 border border-emerald-200 rounded-full px-4 py-2 text-emerald-800 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1 font-mono">
            <div className="flex justify-between text-slate-600">
              <span>Est. Total Cost:</span>
              <span className="text-slate-900 font-bold">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-[11px]">
              <span>Avail. Buying Power:</span>
              <span className="text-blue-700 font-bold">${cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {successMessage && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs text-center font-bold flex items-center justify-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Order Executed & Filled!</span>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 rounded-full font-bold shadow-sm transition-all ${
                tradeSide === 'BUY'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              Confirm {tradeSide} Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
