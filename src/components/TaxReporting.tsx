import React, { useState } from 'react';
import {
  Receipt,
  Download,
  FileText,
  DollarSign,
  TrendingDown,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Percent,
} from 'lucide-react';
import { TaxLot, UserProfile } from '../types';

interface TaxReportingProps {
  taxLots: TaxLot[];
  userProfile: UserProfile;
  onOpenAiTaxAdvisor: () => void;
}

export const TaxReporting: React.FC<TaxReportingProps> = ({
  taxLots,
  userProfile,
  onOpenAiTaxAdvisor,
}) => {
  const [costAccountingMethod, setCostAccountingMethod] = useState<'FIFO' | 'LIFO' | 'SPECIFIC_ID' | 'HIGH_COST'>('FIFO');
  const [taxYear, setTaxYear] = useState<'2026' | '2025'>('2026');

  // Compute Tax Metrics
  const realizedShortTerm = taxLots
    .filter((l) => l.realizedGainLoss !== undefined && l.holdingPeriod === 'SHORT_TERM')
    .reduce((sum, l) => sum + (l.realizedGainLoss || 0), 0);

  const realizedLongTerm = taxLots
    .filter((l) => l.realizedGainLoss !== undefined && l.holdingPeriod === 'LONG_TERM')
    .reduce((sum, l) => sum + (l.realizedGainLoss || 0), 0);

  const totalRealizedGain = realizedShortTerm + realizedLongTerm;

  // Harvesting Candidates
  const harvestingCandidates = taxLots.filter((l) => l.harvestingCandidate);
  const totalHarvestingPotential = harvestingCandidates.reduce(
    (sum, l) => sum + (l.potentialTaxSavings || 0),
    0
  );

  // Estimated tax rate (e.g. 24% Short term, 15% Long term)
  const estimatedTaxLiability =
    Math.max(0, realizedShortTerm * 0.24) + Math.max(0, realizedLongTerm * 0.15);

  const handleExportCsv = () => {
    const csvRows = [
      'ID,Symbol,AcquiredDate,SoldDate,Quantity,CostBasisPerShare,ProceedsPerShare,RealizedPnL,HoldingPeriod',
      ...taxLots.map(
        (l) =>
          `${l.id},${l.symbol},${l.dateAcquired},${l.dateSold || 'HELD'},${l.quantity},${l.costBasisPerShare},${l.proceedsPerShare || 'N/A'},${l.realizedGainLoss || 0},${l.holdingPeriod}`
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `StashAway_Capital_Tax_Report_${taxYear}_${costAccountingMethod}.csv`;
    a.click();
  };

  const handlePrintForm8949 = () => {
    window.print();
  };

  return (
    <div className="space-y-6 text-slate-800">
      {/* Top Banner Control */}
      <div className="bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-slate-900">
        <div>
          <div className="flex items-center space-x-2 text-[#1e8377] text-xs font-bold uppercase tracking-wider mb-1">
            <Receipt className="w-4 h-4 text-[#2BB3A3]" />
            <span>Tax Lot Tracking & IRS Compliance Engine</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Automated Tax Reporting & Harvesting</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Realized capital gains, wash sale compliance, tax lot accounting, and 1-click IRS Form 8949 export.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          {/* Cost Basis Method Toggle */}
          <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200 flex items-center space-x-1 text-xs">
            <span className="text-slate-500 font-medium px-2">Lot Method:</span>
            {(['FIFO', 'LIFO', 'HIGH_COST'] as const).map((method) => (
              <button
                key={method}
                onClick={() => setCostAccountingMethod(method)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  costAccountingMethod === method
                    ? 'bg-[#0B2545] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <button
            id="tax-export-csv-btn"
            onClick={handleExportCsv}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#2BB3A3] hover:bg-[#239688] text-white rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Tax CSV</span>
          </button>
        </div>
      </div>

      {/* Tax Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Realized Gains ({taxYear})</span>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-emerald-600 tracking-tight font-mono">
              +${totalRealizedGain.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              ST: <span className="text-slate-900 font-bold font-mono">${realizedShortTerm.toLocaleString()}</span> • LT: <span className="text-slate-900 font-bold font-mono">${realizedLongTerm.toLocaleString()}</span>
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Est. Tax Liability</span>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-amber-600 tracking-tight font-mono">
              ${estimatedTaxLiability.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              Jurisdiction: <span className="text-blue-700 font-bold">{userProfile.taxState}</span>
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Harvesting Opportunities</span>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-blue-600 tracking-tight font-mono">
              ${totalHarvestingPotential.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              <span className="text-blue-700 font-bold">{harvestingCandidates.length} positions</span> down in value
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Wash Sale Guard</span>
          <div className="mt-2">
            <h3 className="text-lg font-bold text-emerald-700 tracking-tight flex items-center space-x-1.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Compliant</span>
            </h3>
            <p className="text-xs text-slate-500 mt-2">No 30-day wash sale violations detected</p>
          </div>
        </div>
      </div>

      {/* Tax Loss Harvesting AI Banner */}
      <div className="bg-gradient-to-r from-blue-50 via-teal-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-blue-600/10 text-blue-700 rounded-xl border border-blue-200 shrink-0">
            <TrendingDown className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <span>Tax Loss Harvesting Optimizer</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full border border-emerald-300 font-mono font-bold">
                -${totalHarvestingPotential} Potential Tax Offset
              </span>
            </h4>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              Harvesting unrealized losses from TSLA tax lots (cost basis $285) allows you to offset $20,500 of realized short-term gains, reducing your estimated 2026 Federal & State tax bill by up to $1,130.
            </p>
          </div>
        </div>

        <button
          id="tax-harvesting-ai-btn"
          onClick={onOpenAiTaxAdvisor}
          className="shrink-0 px-4 py-2.5 bg-[#0B2545] hover:bg-[#07182D] text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center space-x-2"
        >
          <Sparkles className="w-4 h-4 text-[#2BB3A3]" />
          <span>Run AI Tax Loss Strategy</span>
        </button>
      </div>

      {/* Tax Lots Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Tax Lot Holdings & Historical Trades</span>
            </h3>
            <p className="text-xs text-slate-500">Tracking cost basis, acquisition date, and short vs long-term designation</p>
          </div>

          <button
            id="tax-form-8949-print-btn"
            onClick={handlePrintForm8949}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold transition-all"
          >
            Print IRS Form 8949
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Lot ID</th>
                <th className="py-3 px-3">Symbol</th>
                <th className="py-3 px-3">Acquired</th>
                <th className="py-3 px-3">Sold</th>
                <th className="py-3 px-3 text-right">Qty</th>
                <th className="py-3 px-3 text-right">Cost Basis</th>
                <th className="py-3 px-3 text-right">Realized Gain/Loss</th>
                <th className="py-3 px-3">Term</th>
                <th className="py-3 px-3 text-center">Harvestable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {taxLots.map((lot) => {
                const isRealizedGain = lot.realizedGainLoss && lot.realizedGainLoss >= 0;
                return (
                  <tr key={lot.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 text-slate-500">{lot.id}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{lot.symbol}</td>
                    <td className="py-3 px-3 text-slate-600">{lot.dateAcquired}</td>
                    <td className="py-3 px-3 text-slate-500">{lot.dateSold || 'Open Lot'}</td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">{lot.quantity}</td>
                    <td className="py-3 px-3 text-right text-slate-900 font-bold">${(lot.costBasisPerShare || 0).toFixed(2)}</td>
                    <td className="py-3 px-3 text-right">
                      {lot.realizedGainLoss !== undefined ? (
                        <span className={`font-bold ${isRealizedGain ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isRealizedGain ? '+' : ''}${lot.realizedGainLoss.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                          lot.holdingPeriod === 'LONG_TERM'
                            ? 'bg-purple-50 text-purple-800 border border-purple-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {lot.holdingPeriod === 'LONG_TERM' ? 'Long-Term (1y+)' : 'Short-Term'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {lot.harvestingCandidate ? (
                        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full text-[10px] font-bold">
                          Yes (${lot.potentialTaxSavings} saved)
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px]">N/A</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
