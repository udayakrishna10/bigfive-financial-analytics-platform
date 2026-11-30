import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { API_CONFIG } from '../config';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { TickerData, api } from '../services/api';
import { getLogo } from '../helpers/logos';
import { RealtimeMessage } from '../hooks/useRealtimeData';

interface CryptoData {
    bitcoin: {
        usd: number;
        usd_24h_change: number;
        usd_market_cap: number;
        usd_24h_vol: number;
    };
    ethereum: {
        usd: number;
        usd_24h_change: number;
        usd_market_cap: number;
        usd_24h_vol: number;
    };
}

interface CryptoCardsProps {
    onTickerSelect?: (ticker: string) => void;
    historicalData?: TickerData[];
    realtimeUpdates?: Record<string, RealtimeMessage>;
}

export function CryptoCards({ onTickerSelect, historicalData = [], realtimeUpdates = {} }: CryptoCardsProps) {
    const [crypto, setCrypto] = useState<CryptoData | null>(null);
    const [loading, setLoading] = useState(true);
    const [news, setNews] = useState<any[]>([]);

    useEffect(() => {
        const fetchCrypto = async () => {
            try {
                const response = await fetch(`${API_CONFIG.BASE_URL}/crypto`);
                const data = await response.json();
                setCrypto(data);
            } catch (error) {
                console.error('Failed to fetch crypto:', error);
            } finally {
                setLoading(false);
            }
        };

        const fetchNews = async () => {
            try {
                const data = await api.getCryptoNews();
                if (data && Array.isArray(data.articles)) {
                    setNews(data.articles);
                }
            } catch (error) {
                console.error('Failed to fetch crypto news:', error);
            }
        };

        fetchCrypto();
        fetchNews();
        const interval = setInterval(fetchCrypto, 60000); // Update every 1 min
        return () => clearInterval(interval);
    }, []);

    const getCoinNews = (symbol: string) => {
        const filtered = news.filter(article => {
            const text = `${article.title} ${article.description || ''}`.toLowerCase();
            if (symbol === 'BTC') {
                return text.includes('bitcoin') || text.includes('btc') || text.includes('crypto');
            } else if (symbol === 'ETH') {
                return text.includes('ethereum') || text.includes('eth');
            }
            return false;
        });

        if (filtered.length > 0) {
            return filtered.slice(0, 1);
        }

        // Fallback to split general articles if no keyword match
        if (symbol === 'BTC') {
            return news.slice(0, 1);
        } else {
            return news.slice(1, 2);
        }
    };

    if (loading && !crypto && historicalData.length === 0) {
        return (
            <div className="flex flex-col gap-4">
                {[1, 2].map((i) => (
                    <div key={i} className="bg-slate-900/50 rounded-xl p-6 animate-pulse h-40"></div>
                ))}
            </div>
        );
    }

    const cryptos = [
        { name: 'Bitcoin', symbol: 'BTC', cgKey: 'bitcoin' as const },
        { name: 'Ethereum', symbol: 'ETH', cgKey: 'ethereum' as const },
    ];

    return (
        <div className="flex flex-col gap-3 h-full">
            {cryptos.map(({ name, symbol, cgKey }) => {
                const bqData = historicalData.find(h => h.ticker === symbol);
                const cgData = crypto ? crypto[cgKey] : null;
                const livePoint = realtimeUpdates[symbol];

                const price = livePoint?.price ?? bqData?.close ?? cgData?.usd ?? 0;
                const change = livePoint?.daily_return ?? bqData?.daily_return ?? cgData?.usd_24h_change ?? 0;
                const mcap = cgData?.usd_market_cap ?? 0;
                const volume = cgData?.usd_24h_vol ?? 0;

                const hasData = cgData || bqData || livePoint;
                if (!hasData) return null;

                const isPositive = change >= 0;
                const history = bqData?.history || [];
                const coinNews = getCoinNews(symbol);

                return (
                    <div
                        key={symbol}
                        onClick={() => onTickerSelect?.(symbol)}
                        className={`relative overflow-hidden bg-gradient-to-br p-4 rounded-2xl border shadow-lg flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer flex-1
                            ${symbol === 'BTC' ? 
                                'from-cream-50 via-cream-100/90 to-coral-50/50 dark:from-ocean-900 dark:via-ocean-900/90 dark:to-coral-950/25 border-cream-300 dark:border-ocean-800/70 hover:border-coral-400 dark:hover:border-coral-400/50 shadow-coral-500/5' : 
                                'from-cream-50 via-cream-100/90 to-ocean-50/60 dark:from-ocean-900 dark:via-ocean-900/90 dark:to-ocean-950 border-cream-300 dark:border-ocean-800/70 hover:border-ocean-400 dark:hover:border-ocean-400/50 shadow-ocean-500/5'
                            }`}
                    >
                        {/* Grid Background Overlay */}
                        <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none"></div>

                        {/* Top Header */}
                        <div className="relative flex justify-between items-start mb-2 z-10">
                            <div>
                                <div className="flex items-center gap-1.5 mb-1">
                                    {getLogo(symbol) && <img src={getLogo(symbol) || ""} alt={symbol} className="w-5 h-5 object-contain" />}
                                    <h3 className="text-sm font-black text-ocean-950 dark:text-cream-50">{name}</h3>
                                    <span className="text-[8px] font-mono font-bold text-ocean-700 dark:text-cream-200 bg-cream-200 dark:bg-ocean-800 px-1.5 py-0.5 rounded-md border border-cream-300 dark:border-ocean-700">{symbol}</span>
                                </div>
                                <p className="text-lg font-black text-ocean-950 dark:text-cream-50 tracking-tight leading-none mt-1.5">
                                    ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                            </div>
                            <div className={`flex flex-col items-end ${isPositive ? 'text-ocean-600 dark:text-ocean-300' : 'text-coral-600 dark:text-coral-400'}`}>
                                <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md ${isPositive ? 'bg-ocean-500/10' : 'bg-coral-500/10'}`}>
                                    {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                                    <span className="font-bold text-[10px]">{Math.abs(change).toFixed(2)}%</span>
                                </div>
                                <div className="flex items-center gap-1 mt-1">
                                    {!cgData && !livePoint && <span className="text-[8px] text-ocean-600/60 dark:text-cream-400/60 font-medium">Delayed</span>}
                                    {livePoint && <span className="text-[8px] text-coral-500 font-bold animate-pulse">LIVE</span>}
                                    <span className="text-[8px] text-ocean-600/60 dark:text-cream-400/60 font-semibold uppercase tracking-wider">
                                        24H
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Sparkline and Stats */}
                        <div className="relative flex items-end justify-between z-10 mb-2.5">
                            <div className="flex flex-col leading-tight gap-0.5">
                                {mcap > 0 && (
                                    <p className="text-[9.5px] text-ocean-700/75 dark:text-cream-300/70 font-semibold flex gap-1">
                                        <span>MCap:</span> <span className="font-mono font-bold text-ocean-950 dark:text-cream-100">${(mcap / 1e9).toFixed(1)}B</span>
                                    </p>
                                )}
                                {volume > 0 && (
                                    <p className="text-[9.5px] text-ocean-700/75 dark:text-cream-300/70 font-semibold flex gap-1">
                                        <span>Vol:</span> <span className="font-mono font-bold text-ocean-950 dark:text-cream-100">${(volume / 1e9).toFixed(1)}B</span>
                                    </p>
                                )}
                            </div>

                            <div className="h-6 w-20 opacity-85">
                                {history.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={history}>
                                            <YAxis domain={['dataMin', 'dataMax']} hide />
                                            <Line
                                                type="monotone"
                                                dataKey="close"
                                                stroke={isPositive ? '#2274CD' : '#F96144'}
                                                strokeWidth={2}
                                                dot={false}
                                                isAnimationActive={false}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-[10px] text-ocean-600/60 dark:text-cream-400/60 font-medium">
                                        No History
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* News Section for this Crypto */}
                        {coinNews.length > 0 && (
                            <div className="relative mt-2.5 pt-2.5 border-t border-cream-300/80 dark:border-ocean-800/80 z-10">
                                <h4 className="text-[9px] font-black uppercase tracking-wider text-ocean-700/70 dark:text-cream-300/70 mb-1.5 flex items-center justify-between">
                                    <span>{name} Pulse</span>
                                    <span className={`text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded
                                        ${symbol === 'BTC' ? 'text-coral-600 dark:text-coral-400 bg-coral-500/10' : 'text-ocean-600 dark:text-ocean-300 bg-ocean-500/10'}`}
                                    >
                                        news
                                    </span>
                                </h4>
                                <div className="flex flex-col gap-1.5">
                                    {coinNews.map((article, idx) => (
                                        <a
                                            key={idx}
                                            href={article.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={`group flex justify-between items-start gap-1.5 p-2 bg-cream-50/80 dark:bg-ocean-950/40 border rounded-xl hover:bg-cream-50 dark:hover:bg-ocean-800/50 transition-all hover:shadow-sm
                                                ${symbol === 'BTC' ? 
                                                    'border-cream-300/80 dark:border-ocean-800 hover:border-coral-400 dark:hover:border-coral-500/40' : 
                                                    'border-cream-300/80 dark:border-ocean-800 hover:border-ocean-400 dark:hover:border-ocean-500/40'
                                                }`}
                                        >
                                            <p className={`text-[10px] font-bold leading-snug flex-1 line-clamp-2 transition-colors
                                                ${symbol === 'BTC' ? 'text-ocean-950 dark:text-cream-100 group-hover:text-coral-600 dark:group-hover:text-coral-400' : 'text-ocean-950 dark:text-cream-100 group-hover:text-ocean-600 dark:group-hover:text-ocean-300'}`}
                                            >
                                                {article.title}
                                            </p>
                                            <span className={`text-[8px] font-mono font-bold uppercase tracking-wider ml-1.5 px-1 py-0.5 rounded shrink-0
                                                ${symbol === 'BTC' ? 'text-coral-600 dark:text-coral-400 bg-coral-500/10' : 'text-ocean-600 dark:text-ocean-300 bg-ocean-500/10'}`}
                                            >
                                                {article.source}
                                            </span>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
