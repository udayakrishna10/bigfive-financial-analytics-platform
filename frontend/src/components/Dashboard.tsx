import { useEffect, useState } from 'react';
import { api, TickerData } from '../services/api';
import { AlertTriangle, RefreshCw, Radio } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, YAxis } from 'recharts';
import { getLogo } from '../helpers/logos';
import { CryptoCards } from './CryptoCards';
import { useRealtimeData } from '../hooks/useRealtimeData';
import { FundamentalsCards } from './FundamentalsCards';
import { SentimentFeed } from './SentimentFeed';
import { MacroCards } from './MacroCards';

interface DashboardProps {
  onTickerSelect?: (ticker: string) => void;
}

export const Dashboard = ({ onTickerSelect }: DashboardProps) => {
  const [stocks, setStocks] = useState<TickerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { realtimeData, isLive, latency } = useRealtimeData();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    setError("");
    api.getDashboard()
      .then(data => {
        if (data && Array.isArray(data.tickers)) {
          setStocks(data.tickers);
        } else {
          console.warn("Invalid data format:", data);
          setStocks([]);
        }
      })
      .catch(err => {
        console.error("Dashboard fetch failed:", err);
        setError("Failed to load market data. " + (err.message || ""));
      })
      .finally(() => setLoading(false));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-gradient-to-br from-rose-50 to-red-50 dark:from-rose-950 dark:to-red-950 border border-rose-200 dark:border-rose-900/30 rounded-3xl text-center shadow-xl">
        <AlertTriangle className="mx-auto text-rose-500 dark:text-rose-400 mb-4" size={40} />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Connection Error</h3>
        <p className="text-gray-700 dark:text-rose-300 text-sm mb-6">{error}</p>
        <button onClick={loadData} className="px-6 py-3 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-xl">
          Retry Connection
        </button>
      </div>
    );
  }

  // Separate crypto and tech stocks
  const techStocks = stocks.filter(s => !['BTC', 'ETH'].includes(s.ticker));
  const cryptoStocks = stocks.filter(s => ['BTC', 'ETH'].includes(s.ticker));

  return (
    <div className="flex flex-col gap-4 w-full max-w-[1600px] mx-auto h-full lg:overflow-hidden pb-2">
      {/* Tech Stocks Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/30 shadow-lg flex-shrink-0">
        <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.05))]" style={{ backgroundSize: '24px 24px' }}></div>
        <div className="relative">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">Tech Stocks</h2>
            {isLive && (
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                <Radio className="text-emerald-500 animate-pulse" size={12} />
                <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Live: {Math.round(latency / 1000)}s Latency</span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {techStocks.map((s, i) => {
              const livePoint = realtimeData[s.ticker];
              const displayPrice = livePoint ? livePoint.price : s.close;
              const displayReturn = livePoint?.daily_return ?? s.daily_return;

              return (
                <div
                  key={s.ticker}
                  onClick={() => onTickerSelect?.(s.ticker)}
                  className={`bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700/50 p-2.5 rounded-xl hover:border-blue-500/40 dark:hover:border-blue-500/40 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-0.5 flex flex-col justify-between h-[100px] overflow-hidden relative ${livePoint ? 'ring-1 ring-emerald-500/20 shadow-lg shadow-emerald-500/5' : ''}`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {/* Top Row: Logo, Ticker, Price, Return */}
                  <div className="relative flex justify-between items-center z-10 w-full mb-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {getLogo(s.ticker) && <img src={getLogo(s.ticker) || ""} alt={s.ticker} className="w-4 h-4 object-contain" />}
                      <span className="text-gray-900 dark:text-white text-xs font-black uppercase tracking-tight">{s.ticker}</span>
                      {livePoint && (
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shrink-0" title="LIVE" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-gray-900 dark:text-white font-mono">
                        ${typeof displayPrice === 'number' ? displayPrice.toFixed(2) : '0.00'}
                      </span>
                      <span className={`text-[10px] font-black font-mono px-1 py-0.5 rounded ${displayReturn >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
                        {displayReturn >= 0 ? '+' : ''}{displayReturn.toFixed(2)}%
                      </span>
                    </div>
                  </div>

                  {/* Sparkline Mini Chart in the center */}
                  {s.history && s.history.length > 0 && (
                    <div className="h-8 w-full pointer-events-none opacity-85 z-10">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={s.history}>
                          <YAxis domain={['dataMin', 'dataMax']} hide />
                          <Line
                            type="monotone"
                            dataKey="close"
                            stroke={displayReturn >= 0 ? '#10b981' : '#f43f5e'}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Bottom Row: RSI stats */}
                  <div className="relative pt-1 border-t border-gray-200/50 dark:border-slate-800/80 flex items-center justify-between z-10">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500 dark:text-slate-400 text-[8px] font-bold uppercase tracking-wider">RSI (14)</span>
                      {!livePoint && (
                        <span className="text-[7px] text-gray-400 dark:text-slate-600 font-bold uppercase tracking-wider border border-gray-200/50 dark:border-slate-800/80 px-0.5 rounded">prev</span>
                      )}
                    </div>
                    <span className={`font-mono font-bold text-[10px] ${s.rsi_14 > 70 ? 'text-rose-500' : s.rsi_14 < 30 ? 'text-emerald-500' : 'text-gray-900 dark:text-slate-200'}`}>
                      {s.rsi_14?.toFixed(1) || "N/A"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row - Takes remaining height on desktop, flows naturally on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 lg:h-full lg:min-h-0 overflow-hidden">

        {/* Crypto Column (Col Span 3) */}
        <div className="lg:col-span-3 flex flex-col gap-3 h-full">
          <CryptoCards onTickerSelect={onTickerSelect} historicalData={cryptoStocks} realtimeUpdates={realtimeData} />
        </div>

        {/* Macro & Fundamentals Column (Col Span 4) */}
        <div className="lg:col-span-4 flex flex-col gap-3 h-full overflow-hidden">
          <MacroCards />
          <FundamentalsCards compact={true} />
        </div>

        {/* News Column (Col Span 5) - News More Wider */}
        <div className="lg:col-span-5 flex flex-col h-full overflow-hidden">
          <SentimentFeed />
        </div>
      </div>

      {/* Footer Note - Always visible */}
      <div className="flex items-center justify-center gap-1.5 mt-auto flex-shrink-0 pt-1">
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider font-mono">
          Data updates daily by 9:00 PM ET
        </p>
      </div>
    </div>
  );
};