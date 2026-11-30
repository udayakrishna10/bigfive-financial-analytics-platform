import { useState, useEffect } from 'react';
import { api } from '../services/api';

interface SummaryStatisticsProps {
    ticker: string;
}

export function SummaryStatistics({ ticker }: SummaryStatisticsProps) {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.getFullStats(ticker)
            .then(data => {
                if (data && data.stats) {
                    setStats(data.stats);
                }
            })
            .catch(err => console.error("Error fetching stats:", err))
            .finally(() => setLoading(false));
    }, [ticker]);

    // Map the backend JSON keys to the Yahoo Finance-style display labels
    const rightColData = stats ? [
        { label: "Previous Close", value: stats.previousClose?.toFixed(2) || "--" },
        { label: "Open", value: stats.open?.toFixed(2) || "--" },
        { label: "Bid", value: stats.bid || "--" },
        { label: "Ask", value: stats.ask || "--" },
        { label: "Day's Range", value: stats.daysRange || "--" },
        { label: "52 Week Range", value: stats.fiftyTwoWeekRange || "--" },
        { label: "Volume", value: stats.volume?.toLocaleString() || "--" },
        { label: "Avg. Volume", value: stats.averageVolume?.toLocaleString() || "--" },
        { label: "Market Cap", value: stats.marketCap ? (stats.marketCap / 1e9).toFixed(3) + 'B' : "--" },
        { label: "Beta (5Y Monthly)", value: stats.beta?.toFixed(2) || "--" },
        { label: "PE Ratio (TTM)", value: stats.peRatio?.toFixed(2) || "--" },
        { label: "EPS (TTM)", value: stats.eps?.toFixed(2) || "--" },
        { label: "Earnings Date", value: stats.earningsDate && stats.earningsDate.length > 0 ? new Date(stats.earningsDate[0] * 1000).toLocaleDateString() : "--" },
        { label: "Forward Dividend & Yield", value: stats.forwardDividendYield || "--" },
        { label: "Ex-Dividend Date", value: stats.exDividendDate ? new Date(stats.exDividendDate * 1000).toLocaleDateString() : "--" },
        { label: "1y Target Est", value: stats.targetEst?.toFixed(2) || "--" }
    ] : [];

    return (
        <div className="bg-cream-50/95 dark:bg-ocean-900/50 rounded-2xl border border-cream-300 dark:border-ocean-800 shadow-sm overflow-hidden h-full">
            <div className="px-6 py-5 border-b border-cream-200 dark:border-ocean-800/60 flex justify-between items-center bg-cream-100/70 dark:bg-ocean-900/40">
                <h3 className="font-black text-ocean-950 dark:text-cream-50 tracking-tight text-lg flex items-center gap-2">
                    Statistics <span className="px-2 py-0.5 rounded-md bg-coral-500/15 text-coral-600 dark:text-coral-400 border border-coral-500/25 text-xs tracking-wider uppercase font-bold">Live</span>
                </h3>
            </div>

            <div className="p-0 flex-1 relative min-h-[400px]">
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-cream-50/60 dark:bg-ocean-900/60 backdrop-blur-sm z-10 transition-all">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-6 h-6 border-2 border-coral-500 border-t-transparent rounded-full animate-spin" />
                            <span className="text-xs font-bold text-ocean-700 dark:text-cream-300 uppercase tracking-widest">Loading Grid...</span>
                        </div>
                    </div>
                ) : (
                    <ul className="flex flex-col divide-y divide-cream-200 dark:divide-ocean-800/60">
                        {rightColData.map((item, idx) => (
                            <li key={idx} className="flex justify-between items-center py-2.5 px-6 hover:bg-cream-100/80 dark:hover:bg-ocean-800/40 transition-colors group">
                                <span className="text-xs font-semibold text-ocean-700/75 dark:text-cream-300/70 group-hover:text-ocean-950 dark:group-hover:text-cream-100 transition-colors">
                                    {item.label}
                                </span>
                                <span className="text-sm font-bold text-ocean-950 dark:text-cream-50 tracking-tight font-mono">
                                    {item.value}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
