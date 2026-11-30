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
        <RefreshCw className="animate-spin text-coral-500" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-gradient-to-br from-coral-50 to-cream-100 dark:from-ocean-900 dark:to-coral-950/60 border border-coral-200 dark:border-coral-800/40 rounded-3xl text-center shadow-xl">
        <AlertTriangle className="mx-auto text-coral-500 dark:text-coral-400 mb-4" size={40} />
        <h3 className="text-xl font-bold text-ocean-950 dark:text-cream-50 mb-2">Connection Error</h3>
        <p className="text-ocean-800 dark:text-coral-200 text-sm mb-6">{error}</p>
        <button onClick={loadData} className="px-6 py-3 bg-gradient-to-r from-ocean-600 to-coral-500 hover:from-ocean-700 hover:to-coral-600 text-cream-50 rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-xl">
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
      <div className="relative overflow-hidden bg-gradient-to-br from-cream-50 via-cream-100/90 to-ocean-50/60 dark:from-ocean-900/90 dark:via-ocean-900/80 dark:to-ocean-950 p-4 rounded-2xl border border-cream-300 dark:border-ocean-800/70 shadow-lg shadow-ocean-900/5 flex-shrink-0">
        <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-coral-500/10 blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-ocean-600 to-coral-500" />
              <h2 className="text-lg font-black bg-gradient-to-r from-ocean-800 via-ocean-600 to-coral-500 dark:from-cream-50 dark:via-ocean-300 dark:to-coral-400 bg-clip-text text-transparent">Tech Stocks</h2>
            </div>
            {isLive && (
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-coral-500/10 dark:bg-coral-500/15 rounded-full border border-coral-500/25">
                <Radio className="text-coral-500 animate-pulse" size={12} />
                <span className="text-[9px] font-bold text-coral-600 dark:text-coral-400 uppercase tracking-widest">Live: {Math.round(latency / 1000)}s Latency</span>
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
                  className={`bg-cream-50/95 dark:bg-ocean-900/60 border border-cream-300/90 dark:border-ocean-700/50 p-2.5 rounded-xl hover:border-coral-400 dark:hover:border-coral-400/60 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-coral-500/10 hover:-translate-y-0.5 flex flex-col justify-between h-[100px] overflow-hidden relative ${livePoint ? 'ring-1 ring-ocean-500/25 shadow-md shadow-ocean-500/5' : ''}`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {/* Top Row: Logo, Ticker, Return Badge */}
                  <div className="relative flex justify-between items-center z-10 w-full mb-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {getLogo(s.ticker) && <img src={getLogo(s.ticker) || ""} alt="" className="w-4 h-4 object-contain shrink-0" />}
                      <span className="text-ocean-950 dark:text-cream-50 text-xs font-black uppercase tracking-tight">{s.ticker}</span>
                      {livePoint && (
                        <span className="w-1.5 h-1.5 bg-coral-500 rounded-full animate-pulse shrink-0" title="LIVE" />
                      )}
                    </div>
                    <span className={`text-[9px] font-black font-mono px-1 py-0.5 rounded shrink-0 ${displayReturn >= 0 ? 'bg-ocean-500/10 text-ocean-600 dark:text-ocean-300' : 'bg-coral-500/10 text-coral-600 dark:text-coral-400'}`}>
                      {displayReturn >= 0 ? '+' : ''}{displayReturn.toFixed(1)}%
                    </span>
                  </div>

                  {/* Middle Row: Price */}
                  <div className="text-sm font-black text-ocean-950 dark:text-cream-50 font-mono z-10 text-left w-full leading-none mb-1">
                    ${typeof displayPrice === 'number' ? displayPrice.toFixed(2) : '0.00'}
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
                            stroke={displayReturn >= 0 ? '#2274CD' : '#F96144'}
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* Bottom Row: RSI stats */}
                  <div className="relative pt-1 border-t border-cream-300/80 dark:border-ocean-800/80 flex items-center justify-between z-10">
                    <div className="flex items-center gap-1">
                      <span className="text-ocean-700/70 dark:text-cream-300/70 text-[8px] font-bold uppercase tracking-wider">RSI (14)</span>
                      {!livePoint && (
                        <span className="text-[7px] text-ocean-600/60 dark:text-cream-400/50 font-bold uppercase tracking-wider border border-cream-300 dark:border-ocean-700 px-0.5 rounded bg-cream-100 dark:bg-ocean-900">prev</span>
                      )}
                    </div>
                    <span className={`font-mono font-bold text-[10px] ${s.rsi_14 > 70 ? 'text-coral-600 dark:text-coral-400' : s.rsi_14 < 30 ? 'text-ocean-600 dark:text-ocean-300' : 'text-ocean-950 dark:text-cream-100'}`}>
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
        <div className="h-1.5 w-1.5 rounded-full bg-coral-500 animate-pulse" />
        <p className="text-[10px] text-ocean-700/70 dark:text-cream-300/60 font-bold uppercase tracking-wider font-mono">
          Data updates daily by 9:00 PM ET
        </p>
      </div>
    </div>
  );
};